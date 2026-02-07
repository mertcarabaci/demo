CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high', 'critical');

CREATE TABLE wish_items (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(255) NOT NULL,
    price       NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    image_url   TEXT NOT NULL DEFAULT '',
    priority    priority_level NOT NULL DEFAULT 'medium',
    total_saved NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    is_achieved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_wish_items_user_id ON wish_items(user_id);
CREATE INDEX idx_wish_items_priority ON wish_items(user_id, priority);
