package store

import (
	"context"
	"time"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"github.com/mertcarabaci/goaltracker/internal/model"
)

type WishItemStore struct {
	db *sqlx.DB
}

func NewWishItemStore(db *sqlx.DB) *WishItemStore {
	return &WishItemStore{db: db}
}

func (s *WishItemStore) Create(ctx context.Context, item *model.WishItem) error {
	item.ID = uuid.New()
	item.CreatedAt = time.Now()
	item.UpdatedAt = time.Now()

	query := `INSERT INTO wish_items (id, user_id, name, price, image_url, priority, total_saved, is_achieved, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`

	_, err := s.db.ExecContext(ctx, query,
		item.ID, item.UserID, item.Name, item.Price, item.ImageURL,
		item.Priority, item.TotalSaved, item.IsAchieved, item.CreatedAt, item.UpdatedAt)
	return err
}

func (s *WishItemStore) GetByID(ctx context.Context, id, userID uuid.UUID) (*model.WishItem, error) {
	var item model.WishItem
	query := `SELECT id, user_id, name, price, image_url, priority, total_saved, is_achieved, created_at, updated_at
		FROM wish_items WHERE id = $1 AND user_id = $2`
	err := s.db.GetContext(ctx, &item, query, id, userID)
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (s *WishItemStore) List(ctx context.Context, userID uuid.UUID) ([]model.WishItem, error) {
	var items []model.WishItem
	query := `SELECT id, user_id, name, price, image_url, priority, total_saved, is_achieved, created_at, updated_at
		FROM wish_items WHERE user_id = $1 ORDER BY created_at DESC`
	err := s.db.SelectContext(ctx, &items, query, userID)
	return items, err
}

func (s *WishItemStore) Update(ctx context.Context, item *model.WishItem) error {
	item.UpdatedAt = time.Now()
	query := `UPDATE wish_items SET name = $1, price = $2, image_url = $3, priority = $4, updated_at = $5
		WHERE id = $6 AND user_id = $7`
	_, err := s.db.ExecContext(ctx, query,
		item.Name, item.Price, item.ImageURL, item.Priority, item.UpdatedAt,
		item.ID, item.UserID)
	return err
}

func (s *WishItemStore) Delete(ctx context.Context, id, userID uuid.UUID) error {
	query := `DELETE FROM wish_items WHERE id = $1 AND user_id = $2`
	_, err := s.db.ExecContext(ctx, query, id, userID)
	return err
}

func (s *WishItemStore) UpdateTotalSaved(ctx context.Context, wishItemID uuid.UUID) error {
	query := `UPDATE wish_items SET
		total_saved = COALESCE((SELECT SUM(amount) FROM savings WHERE wish_item_id = $1), 0),
		is_achieved = (COALESCE((SELECT SUM(amount) FROM savings WHERE wish_item_id = $1), 0) >= price),
		updated_at = NOW()
		WHERE id = $1`
	_, err := s.db.ExecContext(ctx, query, wishItemID)
	return err
}
