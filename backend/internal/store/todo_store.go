package store

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"github.com/mertcarabaci/goaltracker/internal/model"
)

type TodoStore struct {
	db *sqlx.DB
}

func NewTodoStore(db *sqlx.DB) *TodoStore {
	return &TodoStore{db: db}
}

func (s *TodoStore) Create(ctx context.Context, todo *model.Todo) error {
	todo.ID = uuid.New()
	todo.CreatedAt = time.Now()
	todo.UpdatedAt = time.Now()

	query := `INSERT INTO todos (id, user_id, title, description, category, is_completed, due_date, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`

	_, err := s.db.ExecContext(ctx, query,
		todo.ID, todo.UserID, todo.Title, todo.Description, todo.Category,
		todo.IsCompleted, todo.DueDate, todo.CreatedAt, todo.UpdatedAt)
	return err
}

func (s *TodoStore) GetByID(ctx context.Context, id, userID uuid.UUID) (*model.Todo, error) {
	var todo model.Todo
	query := `SELECT id, user_id, title, description, category, is_completed, due_date, completed_at, created_at, updated_at
		FROM todos WHERE id = $1 AND user_id = $2`
	err := s.db.GetContext(ctx, &todo, query, id, userID)
	if err != nil {
		return nil, err
	}
	return &todo, nil
}

func (s *TodoStore) List(ctx context.Context, userID uuid.UUID, category string, completed *bool) ([]model.Todo, error) {
	var todos []model.Todo
	query := `SELECT id, user_id, title, description, category, is_completed, due_date, completed_at, created_at, updated_at
		FROM todos WHERE user_id = $1`
	args := []interface{}{userID}
	argIdx := 2

	if category != "" {
		query += ` AND category = $` + itoa(argIdx)
		args = append(args, category)
		argIdx++
	}
	if completed != nil {
		query += ` AND is_completed = $` + itoa(argIdx)
		args = append(args, *completed)
		argIdx++
	}

	query += ` ORDER BY is_completed ASC, due_date ASC NULLS LAST, created_at DESC`

	err := s.db.SelectContext(ctx, &todos, query, args...)
	return todos, err
}

func (s *TodoStore) Update(ctx context.Context, todo *model.Todo) error {
	todo.UpdatedAt = time.Now()
	query := `UPDATE todos SET title = $1, description = $2, category = $3, due_date = $4, updated_at = $5
		WHERE id = $6 AND user_id = $7`
	_, err := s.db.ExecContext(ctx, query,
		todo.Title, todo.Description, todo.Category, todo.DueDate, todo.UpdatedAt,
		todo.ID, todo.UserID)
	return err
}

func (s *TodoStore) ToggleComplete(ctx context.Context, id, userID uuid.UUID) (*model.Todo, error) {
	var todo model.Todo
	query := `UPDATE todos SET
		is_completed = NOT is_completed,
		completed_at = CASE WHEN NOT is_completed THEN NOW() ELSE NULL END,
		updated_at = NOW()
		WHERE id = $1 AND user_id = $2
		RETURNING id, user_id, title, description, category, is_completed, due_date, completed_at, created_at, updated_at`
	err := s.db.GetContext(ctx, &todo, query, id, userID)
	if err != nil {
		return nil, err
	}
	return &todo, nil
}

func (s *TodoStore) Delete(ctx context.Context, id, userID uuid.UUID) error {
	query := `DELETE FROM todos WHERE id = $1 AND user_id = $2`
	_, err := s.db.ExecContext(ctx, query, id, userID)
	return err
}

func (s *TodoStore) GetProgress(ctx context.Context, userID uuid.UUID) (*model.TodoProgress, error) {
	var progress model.TodoProgress
	query := `SELECT
		COUNT(*) as total,
		COUNT(*) FILTER (WHERE is_completed) as completed
		FROM todos WHERE user_id = $1`
	err := s.db.GetContext(ctx, &progress, query, userID)
	if err != nil {
		return nil, err
	}
	if progress.Total > 0 {
		progress.Percent = float64(progress.Completed) / float64(progress.Total) * 100
	}
	return &progress, nil
}

func itoa(i int) string {
	return fmt.Sprintf("%d", i)
}
