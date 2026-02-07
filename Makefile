.PHONY: dev-up dev-down dev-backend mobile-start docker-build docker-up test-backend

# Development
dev-up:
	docker-compose up -d db redis

dev-down:
	docker-compose down

dev-backend:
	cd backend && go run ./cmd/server

mobile-start:
	cd mobile && npx expo start

# Docker
docker-build:
	docker-compose build

docker-up:
	docker-compose up

# Test
test-backend:
	cd backend && go test ./...
