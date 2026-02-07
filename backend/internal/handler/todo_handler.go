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

func (h *Handler) ListTodos(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	category := r.URL.Query().Get("category")
	var completed *bool
	if c := r.URL.Query().Get("completed"); c != "" {
		val := c == "true"
		completed = &val
	}

	todos, err := h.Todos.List(r.Context(), userID, category, completed)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "failed to list todos")
		return
	}

	respondJSON(w, http.StatusOK, todos)
}

func (h *Handler) CreateTodo(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	var req model.CreateTodoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.Validate.Struct(req); err != nil {
		respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	todo := &model.Todo{
		UserID:      userID,
		Title:       req.Title,
		Description: req.Description,
		Category:    req.Category,
	}

	if req.DueDate != "" {
		parsed, err := time.Parse("2006-01-02", req.DueDate)
		if err != nil {
			respondError(w, http.StatusBadRequest, "invalid dueDate format, use YYYY-MM-DD")
			return
		}
		todo.DueDate = &parsed
	}

	if err := h.Todos.Create(r.Context(), todo); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to create todo")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("todos:user:%s", userID),
			fmt.Sprintf("todos:progress:%s", userID))
	}

	respondJSON(w, http.StatusCreated, todo)
}

func (h *Handler) GetTodo(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	todoID, err := uuid.Parse(chi.URLParam(r, "todoID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid todo ID")
		return
	}

	todo, err := h.Todos.GetByID(r.Context(), todoID, userID)
	if err != nil {
		respondError(w, http.StatusNotFound, "todo not found")
		return
	}

	respondJSON(w, http.StatusOK, todo)
}

func (h *Handler) UpdateTodo(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	todoID, err := uuid.Parse(chi.URLParam(r, "todoID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid todo ID")
		return
	}

	var req model.UpdateTodoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.Validate.Struct(req); err != nil {
		respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	todo, err := h.Todos.GetByID(r.Context(), todoID, userID)
	if err != nil {
		respondError(w, http.StatusNotFound, "todo not found")
		return
	}

	todo.Title = req.Title
	todo.Description = req.Description
	todo.Category = req.Category

	if req.DueDate != "" {
		parsed, err := time.Parse("2006-01-02", req.DueDate)
		if err != nil {
			respondError(w, http.StatusBadRequest, "invalid dueDate format, use YYYY-MM-DD")
			return
		}
		todo.DueDate = &parsed
	} else {
		todo.DueDate = nil
	}

	if err := h.Todos.Update(r.Context(), todo); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to update todo")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("todos:user:%s", userID),
			fmt.Sprintf("todos:progress:%s", userID))
	}

	respondJSON(w, http.StatusOK, todo)
}

func (h *Handler) ToggleTodoComplete(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	todoID, err := uuid.Parse(chi.URLParam(r, "todoID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid todo ID")
		return
	}

	todo, err := h.Todos.ToggleComplete(r.Context(), todoID, userID)
	if err != nil {
		respondError(w, http.StatusNotFound, "todo not found")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("todos:user:%s", userID),
			fmt.Sprintf("todos:progress:%s", userID))
	}

	respondJSON(w, http.StatusOK, todo)
}

func (h *Handler) DeleteTodo(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	todoID, err := uuid.Parse(chi.URLParam(r, "todoID"))
	if err != nil {
		respondError(w, http.StatusBadRequest, "invalid todo ID")
		return
	}

	if err := h.Todos.Delete(r.Context(), todoID, userID); err != nil {
		respondError(w, http.StatusInternalServerError, "failed to delete todo")
		return
	}

	// Invalidate cache
	if h.Cache != nil {
		h.Cache.Delete(r.Context(),
			fmt.Sprintf("todos:user:%s", userID),
			fmt.Sprintf("todos:progress:%s", userID))
	}

	respondJSON(w, http.StatusOK, map[string]string{"message": "todo deleted"})
}

func (h *Handler) GetTodoProgress(w http.ResponseWriter, r *http.Request) {
	userID := h.getUserID(r)
	if userID == uuid.Nil {
		respondError(w, http.StatusUnauthorized, "missing or invalid X-User-ID header")
		return
	}

	progress, err := h.Todos.GetProgress(r.Context(), userID)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "failed to get progress")
		return
	}

	respondJSON(w, http.StatusOK, progress)
}
