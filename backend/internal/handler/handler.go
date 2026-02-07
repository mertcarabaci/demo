package handler

import (
	"github.com/go-playground/validator/v10"
	"github.com/mertcarabaci/goaltracker/internal/cache"
	"github.com/mertcarabaci/goaltracker/internal/store"
)

type Handler struct {
	WishItems *store.WishItemStore
	Savings   *store.SavingStore
	Todos     *store.TodoStore
	Cache     *cache.RedisClient
	Validate  *validator.Validate
}

func New(wishItems *store.WishItemStore, savings *store.SavingStore, todos *store.TodoStore, c *cache.RedisClient) *Handler {
	return &Handler{
		WishItems: wishItems,
		Savings:   savings,
		Todos:     todos,
		Cache:     c,
		Validate:  validator.New(),
	}
}
