CREATE TABLE IF NOT EXISTS items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
        CHECK (LENGTH(TRIM(name)) > 0),
    description TEXT NOT NULL DEFAULT '',
    photo_filename TEXT UNIQUE,
    photo_mime TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
