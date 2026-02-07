package store

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"github.com/mertcarabaci/goaltracker/internal/model"
)

type SavingStore struct {
	db *sqlx.DB
}

func NewSavingStore(db *sqlx.DB) *SavingStore {
	return &SavingStore{db: db}
}

func (s *SavingStore) Create(ctx context.Context, saving *model.Saving) error {
	saving.ID = uuid.New()
	saving.CreatedAt = time.Now()

	query := `INSERT INTO savings (id, wish_item_id, user_id, amount, note, saved_at, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7)`

	_, err := s.db.ExecContext(ctx, query,
		saving.ID, saving.WishItemID, saving.UserID, saving.Amount,
		saving.Note, saving.SavedAt, saving.CreatedAt)
	return err
}

func (s *SavingStore) ListByWishItem(ctx context.Context, wishItemID, userID uuid.UUID) ([]model.Saving, error) {
	var savings []model.Saving
	query := `SELECT id, wish_item_id, user_id, amount, note, saved_at, created_at
		FROM savings WHERE wish_item_id = $1 AND user_id = $2 ORDER BY saved_at DESC`
	err := s.db.SelectContext(ctx, &savings, query, wishItemID, userID)
	return savings, err
}

func (s *SavingStore) Delete(ctx context.Context, id, userID uuid.UUID) (*model.Saving, error) {
	var saving model.Saving
	query := `DELETE FROM savings WHERE id = $1 AND user_id = $2
		RETURNING id, wish_item_id, user_id, amount, note, saved_at, created_at`
	err := s.db.GetContext(ctx, &saving, query, id, userID)
	if err != nil {
		return nil, err
	}
	return &saving, nil
}
