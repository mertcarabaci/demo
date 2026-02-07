package model

import (
	"time"

	"github.com/google/uuid"
)

type Saving struct {
	ID         uuid.UUID `db:"id" json:"id"`
	WishItemID uuid.UUID `db:"wish_item_id" json:"wishItemId"`
	UserID     uuid.UUID `db:"user_id" json:"userId"`
	Amount     float64   `db:"amount" json:"amount" validate:"required,gt=0"`
	Note       string    `db:"note" json:"note" validate:"max=500"`
	SavedAt    time.Time `db:"saved_at" json:"savedAt"`
	CreatedAt  time.Time `db:"created_at" json:"createdAt"`
}

type CreateSavingRequest struct {
	Amount  float64 `json:"amount" validate:"required,gt=0"`
	Note    string  `json:"note" validate:"max=500"`
	SavedAt string  `json:"savedAt"`
}
