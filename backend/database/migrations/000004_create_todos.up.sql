CREATE TYPE todo_category AS ENUM ('work', 'personal', 'shopping', 'health', 'finance', 'other');

CREATE TABLE todos (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title        VARCHAR(500) NOT NULL,
    description  TEXT NOT NULL DEFAULT '',
    category     todo_category NOT NULL DEFAULT 'other',
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    due_date     DATE,
    completed_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_category ON todos(user_id, category);
CREATE INDEX idx_todos_due_date ON todos(user_id, due_date) WHERE NOT is_completed;
CREATE INDEX idx_todos_completed ON todos(user_id, is_completed);
