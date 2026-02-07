package handler

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/mertcarabaci/goaltracker/internal/model"
)

func (h *Handler) ListSavingsByWishItem(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	wishItemID, err := uuid.Parse(chi.URLParam(r, "wishItemID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid wish item ID")
		return
	}

	savings, err := h.Savings.ListByWishItem(r.Context(), wishItemID, userID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "failed to list savings")
		return
	}

	respondJSON(w, http.StatusOK, savings)
}

func (h *Handler) CreateSaving(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	wishItemID, err := uuid.Parse(chi.URLParam(r, "wishItemID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid wish item ID")
		return
	}

	var req model.CreateSavingRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.Validate.Struct(req); err != nil {
		respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	savedAt := time.Now()
	if req.SavedAt != "" {
		parsed, err := time.Parse("2006-01-02", req.SavedAt)
		if err != nil {
			respondError(w, http.StatusBadRequest, "invalid savedAt format, use YYYY-MM-DD")
			return
		}
		savedAt = parsed
	}

	saving := &model.Saving{
		WishItemID: wishItemID,
		UserID:     userID,
		Amount:     req.Amount,
		Note:       req.Note,
		SavedAt:    savedAt,
	}

	if err := h.Savings.Create(r.Context(), saving); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to create saving")
		return
	}

	// Update total_saved on the wish item
	if err := h.WishItems.UpdateTotalSaved(r.Context(), wishItemID); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to update wish item total")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("wishitem:%s", wishItemID),
			fmt.Sprintf("wishitems:user:%s", userID),
			fmt.Sprintf("savings:wishitem:%s", wishItemID))
	}

	respondJSON(w, http.StatusCreated, saving)
}

func (h *Handler) DeleteSaving(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	savingID, err := uuid.Parse(chi.URLParam(r, "savingID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid saving ID")
		return
	}

	saving, err := h.Savings.Delete(r.Context(), savingID, userID)
	if err != nil {
		respondError(w, http.StatusNotFound, "saving not found")
		return
	}

	// Update total_saved on the wish item
	if err := h.WishItems.UpdateTotalSaved(r.Context(), saving.WishItemID); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to update wish item total")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("wishitem:%s", saving.WishItemID),
			fmt.Sprintf("wishitems:user:%s", userID),
			fmt.Sprintf("savings:wishitem:%s", saving.WishItemID))
	}

	respondJSON(w, http.StatusOK, map[string]string{"message": "saving deleted"})
}
