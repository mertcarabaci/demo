package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/golang-migrate/migrate/v4"
	"github.com/golang-migrate/migrate/v4/database/postgres"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	"github.com/mertcarabaci/goaltracker/internal/cache"
	"github.com/mertcarabaci/goaltracker/internal/config"
	"github.com/mertcarabaci/goaltracker/internal/handler"
	"github.com/mertcarabaci/goaltracker/internal/router"
	"github.com/mertcarabaci/goaltracker/internal/store"
)

func main() {
	cfg := config.Load()

	// Connect to PostgreSQL
	db, err := store.NewPostgresDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	defer db.Close()
	log.Println("connected to PostgreSQL")

	// Run migrations
	driver, err := postgres.WithInstance(db.DB, &postgres.Config{})
	if err != nil {
		log.Fatalf("failed to create migration driver: %v", err)
	}
	m, err := migrate.NewWithDatabaseInstance(
		fmt.Sprintf("file://%s", cfg.MigrationsPath),
		"postgres", driver)
	if err != nil {
		log.Fatalf("failed to initialize migrations: %v", err)
	}
	if err := m.Up(); err != nil && err != migrate.ErrNoChange {
		log.Fatalf("failed to run migrations: %v", err)
	}
	log.Println("migrations completed")

	// Connect to Redis (optional - gracefully degrade if unavailable)
	var redisClient *cache.RedisClient
	redisClient, err = cache.NewRedisClient(cfg.RedisURL)
	if err != nil {
		log.Printf("warning: redis not available, running without cache: %v", err)
		redisClient = nil
	} else {
		defer redisClient.Close()
		log.Println("connected to Redis")
	}

	// Initialize stores
	wishItemStore := store.NewWishItemStore(db)
	savingStore := store.NewSavingStore(db)
	todoStore := store.NewTodoStore(db)

	// Initialize handler and router
	h := handler.New(wishItemStore, savingStore, todoStore, redisClient)
	r := router.New(h, cfg.CORSAllowedOrigins)

	// Start server with graceful shutdown
	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Printf("server starting on port %s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("shutting down...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("server shutdown error: %v", err)
	}
	log.Println("server stopped")
}
