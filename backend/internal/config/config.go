package config

import (
	"os"
	"strings"
)

type Config struct {
	Port               string
	DatabaseURL        string
	RedisURL           string
	MigrationsPath     string
	Environment        string
	CORSAllowedOrigins []string
}

func Load() *Config {
	return &Config{
		Port:               getEnv("SERVER_PORT", "8080"),
		DatabaseURL:        getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/goaltracker?sslmode=disable"),
		RedisURL:           getEnv("UPSTASH_REDIS_URL", "redis://localhost:6379"),
		MigrationsPath:     getEnv("MIGRATIONS_PATH", "database/migrations"),
		Environment:        getEnv("ENV", "development"),
		CORSAllowedOrigins: strings.Split(getEnv("CORS_ALLOWED_ORIGINS", "*"), ","),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
