package handler

import "net/http"

func (h *Handler) HealthCheck(w http.ResponseWriter, r *http.Request) {
	status := map[string]string{
		"status": "ok",
	}

	if h.Cache != nil {
		if err := h.Cache.Ping(r.Context()); err != nil {
			status["cache"] = "disconnected"
		} else {
			status["cache"] = "connected"
		}
	}

	respondJSON(w, http.StatusOK, status)
}
