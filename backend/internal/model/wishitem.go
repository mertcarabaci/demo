package model

import (
	"time"

	"github.com/google/uuid"
)

type WishItem struct {
	ID         uuid.UUID `db:"id" json:"id"`
	UserID     uuid.UUID `db:"user_id" json:"userId"`
	Name       string    `db:"name" json:"name" validate:"required,max=255"`
	Price      float64   `db:"price" json:"price" validate:"required,gte=0"`
	ImageURL   string    `db:"image_url" json:"imageUrl"`
	Priority   string    `db:"priority" json:"priority" validate:"required,oneof=low medium high critical"`
	TotalSaved float64   `db:"total_saved" json:"totalSaved"`
	IsAchieved bool      `db:"is_achieved" json:"isAchieved"`
	CreatedAt  time.Time `db:"created_at" json:"createdAt"`
	UpdatedAt  time.Time `db:"updated_at" json:"updatedAt"`
}

type WishItemResponse struct {
	WishItem
	ProgressPercent float64 `json:"progressPercent"`
}

func (w *WishItem) ToResponse() WishItemResponse {
	var progress float64
	if w.Price > 0 {
		progress = (w.TotalSaved / w.Price) * 100
		if progress > 100 {
			progress = 100
		}
	}
	return WishItemResponse{
		WishItem:        *w,
		ProgressPercent: progress,
	}
}

type CreateWishItemRequest struct {
	Name     string  `json:"name" validate:"required,max=255"`
	Price    float64 `json:"price" validate:"required,gte=0"`
	ImageURL string  `json:"imageUrl"`
	Priority string  `json:"priority" validate:"required,oneof=low medium high critical"`
}

type UpdateWishItemRequest struct {
	Name     string  `json:"name" validate:"required,max=255"`
	Price    float64 `json:"price" validate:"required,gte=0"`
	ImageURL string  `json:"imageUrl"`
	Priority string  `json:"priority" validate:"required,oneof=low medium high critical"`
}
