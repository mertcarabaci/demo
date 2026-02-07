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

func (h *Handler) getUserID(r *http.Request) uuid.UUID {
	// For now, use a header-based user ID. In production, extract from JWT.
	userIDStr := r.Header.Get("X-User-ID")
	id, err := uuid.Parse(userIDStr)
	if err != nil {
		return uuid.Nil
	}
	return id
}

func (h *Handler) ListWishItems(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	// Try cache
	cacheKey := fmt.Sprintf("wishitems:user:%s", userID)
	if h.Cache != nil {
		if cached, err := h.Cache.Get(r.Context(), cacheKey); err == nil {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)
			w.Write([]byte(cached))
			return
		}
	}

	items, err := h.WishItems.List(r.Context(), userID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "failed to list wish items")
		return
	}

	responses := make([]model.WishItemResponse, len(items))
	for i, item := range items {
		responses[i] = item.ToResponse()
	}

	if h.Cache != nil {
		h.Cache.SetJSON(r.Context(), cacheKey, APIResponse{Success: true, Data: responses}, 5*time.Minute)
	}

	respondJSON(w, http.StatusOK, responses)
}

func (h *Handler) CreateWishItem(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	var req model.CreateWishItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.Validate.Struct(req); err != nil {
		respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	item := &model.WishItem{
		UserID:   userID,
		Name:     req.Name,
		Price:    req.Price,
		ImageURL: req.ImageURL,
		Priority: req.Priority,
	}

	if err := h.WishItems.Create(r.Context(), item); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to create wish item")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(), fmt.Sprintf("wishitems:user:%s", userID))
	}

	respondJSON(w, http.StatusCreated, item.ToResponse())
}

func (h *Handler) GetWishItem(w http.ResponseWriter, r *http.Request) {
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

	// Try cache
	cacheKey := fmt.Sprintf("wishitem:%s", wishItemID)
	if h.Cache != nil {
		if cached, err := h.Cache.Get(r.Context(), cacheKey); err == nil {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)
			w.Write([]byte(cached))
			return
		}
	}

	item, err := h.WishItems.GetByID(r.Context(), wishItemID, userID)
	if err != nil {
		respondError(w, http.StatusNotFound, "wish item not found")
		return
	}

	resp := item.ToResponse()
	if h.Cache != nil {
		h.Cache.SetJSON(r.Context(), cacheKey, APIResponse{Success: true, Data: resp}, 5*time.Minute)
	}

	respondJSON(w, http.StatusOK, resp)
}

func (h *Handler) UpdateWishItem(w http.ResponseWriter, r *http.Request) {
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

	var req model.UpdateWishItemRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.Validate.Struct(req); err != nil {
		respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	item, err := h.WishItems.GetByID(r.Context(), wishItemID, userID)
	if err != nil {
		respondError(w, http.StatusNotFound, "wish item not found")
		return
	}

	item.Name = req.Name
	item.Price = req.Price
	item.ImageURL = req.ImageURL
	item.Priority = req.Priority

	if err := h.WishItems.Update(r.Context(), item); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to update wish item")
		return
	}

	// Re-check achievement status after price update
	if err := h.WishItems.UpdateTotalSaved(r.Context(), wishItemID); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to recalculate savings")
		return
	}

	updated, _ := h.WishItems.GetByID(r.Context(), wishItemID, userID)

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("wishitem:%s", wishItemID),
			fmt.Sprintf("wishitems:user:%s", userID))
	}

	respondJSON(w, http.StatusOK, updated.ToResponse())
}

func (h *Handler) DeleteWishItem(w http.ResponseWriter, r *http.Request) {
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

	if err := h.WishItems.Delete(r.Context(), wishItemID, userID); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to delete wish item")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("wishitem:%s", wishItemID),
			fmt.Sprintf("wishitems:user:%s", userID))
	}

	respondJSON(w, http.StatusOK, map[string]string{"message": "wish item deleted"})
}
