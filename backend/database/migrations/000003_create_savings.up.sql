CREATE TABLE savings (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wish_item_id UUID NOT NULL REFERENCES wish_items(id) ON DELETE CASCADE,
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount       NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    note         TEXT NOT NULL DEFAULT '',
    saved_at     DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_savings_wish_item_id ON savings(wish_item_id);
CREATE INDEX idx_savings_user_id ON savings(user_id);
CREATE INDEX idx_savings_saved_at ON savings(wish_item_id, saved_at);
