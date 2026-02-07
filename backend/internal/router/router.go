package router

import (
	"time"

	"github.com/go-chi/chi/v5"
	chimiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/mertcarabaci/goaltracker/internal/handler"
	"github.com/mertcarabaci/goaltracker/internal/middleware"
)

func New(h *handler.Handler, corsOrigins []string) *chi.Mux {
	r := chi.NewRouter()

	// Global middleware
	r.Use(chimiddleware.RequestID)
	r.Use(chimiddleware.RealIP)
	r.Use(middleware.LoggingMiddleware)
	r.Use(chimiddleware.Recoverer)
	r.Use(chimiddleware.Timeout(30 * time.Second))
	r.Use(middleware.CORSMiddleware(corsOrigins))

	// Health check
	r.Get("/health", h.HealthCheck)

	// API v1
	r.Route("/api/v1", func(r chi.Router) {
		// Wish Items
		r.Route("/wish-items", func(r chi.Router) {
			r.Get("/", h.ListWishItems)
			r.Post("/", h.CreateWishItem)
			r.Route("/{wishItemID}", func(r chi.Router) {
				r.Get("/", h.GetWishItem)
				r.Put("/", h.UpdateWishItem)
				r.Delete("/", h.DeleteWishItem)
				// Nested savings
				r.Route("/savings", func(r chi.Router) {
					r.Get("/", h.ListSavingsByWishItem)
					r.Post("/", h.CreateSaving)
				})
			})
		})

		// Savings (top-level delete)
		r.Delete("/savings/{savingID}", h.DeleteSaving)

		// Todos
		r.Route("/todos", func(r chi.Router) {
			r.Get("/", h.ListTodos)
			r.Post("/", h.CreateTodo)
			r.Get("/progress", h.GetTodoProgress)
			r.Route("/{todoID}", func(r chi.Router) {
				r.Get("/", h.GetTodo)
				r.Put("/", h.UpdateTodo)
				r.Patch("/toggle", h.ToggleTodoComplete)
				r.Delete("/", h.DeleteTodo)
			})
		})
	})

	return r
}
