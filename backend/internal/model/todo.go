package model

import (
	"time"

	"github.com/google/uuid"
)

type Todo struct {
	ID          uuid.UUID  `db:"id" json:"id"`
	UserID      uuid.UUID  `db:"user_id" json:"userId"`
	Title       string     `db:"title" json:"title" validate:"required,max=500"`
	Description string     `db:"description" json:"description" validate:"max=2000"`
	Category    string     `db:"category" json:"category" validate:"required,oneof=work personal shopping health finance other"`
	IsCompleted bool       `db:"is_completed" json:"isCompleted"`
	DueDate     *time.Time `db:"due_date" json:"dueDate"`
	CompletedAt *time.Time `db:"completed_at" json:"completedAt"`
	CreatedAt   time.Time  `db:"created_at" json:"createdAt"`
	UpdatedAt   time.Time  `db:"updated_at" json:"updatedAt"`
}

type CreateTodoRequest struct {
	Title       string `json:"title" validate:"required,max=500"`
	Description string `json:"description" validate:"max=2000"`
	Category    string `json:"category" validate:"required,oneof=work personal shopping health finance other"`
	DueDate     string `json:"dueDate"`
}

type UpdateTodoRequest struct {
	Title       string `json:"title" validate:"required,max=500"`
	Description string `json:"description" validate:"max=2000"`
	Category    string `json:"category" validate:"required,oneof=work personal shopping health finance other"`
	DueDate     string `json:"dueDate"`
}

type TodoProgress struct {
	Total     int     `json:"total"`
	Completed int     `json:"completed"`
	Percent   float64 `json:"percent"`
}
