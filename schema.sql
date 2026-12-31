-- ToDo-App - schema.sql

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
    token_hash CHAR(64)    PRIMARY KEY,
    user_id    INTEGER     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
    id           SERIAL PRIMARY KEY,
    title        VARCHAR(150) NOT NULL CHECK (length(btrim(title)) > 0),
    done         BOOLEAN      NOT NULL DEFAULT FALSE,
    category     VARCHAR(20)  NOT NULL DEFAULT '' CHECK (category IN ('', 'work', 'study', 'personal')),
    priority     VARCHAR(10)  NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    due_date     DATE,
    position     INTEGER      NOT NULL DEFAULT 0 CHECK (position >= 0),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    deleted_at   TIMESTAMPTZ,
    user_id      INTEGER      REFERENCES users(id) ON DELETE CASCADE
);

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS deleted_at   TIMESTAMPTZ;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS user_id      INTEGER REFERENCES users(id) ON DELETE CASCADE;

DROP INDEX IF EXISTS idx_tasks_position;

CREATE INDEX IF NOT EXISTS idx_tasks_user_active
    ON tasks (user_id, position, id DESC)
    WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_tasks_user_completed_history
    ON tasks (user_id, completed_at)
    WHERE completed_at IS NOT NULL;

CREATE OR REPLACE FUNCTION set_completed_at() RETURNS trigger AS $$
BEGIN
    IF NOT NEW.done THEN
        NEW.completed_at := NULL;
    ELSIF NEW.completed_at IS NULL THEN
        NEW.completed_at := NOW();
    END IF;
    RETURN NEW;
END $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_completed_at ON tasks;
CREATE TRIGGER trg_completed_at
    BEFORE INSERT OR UPDATE OF done ON tasks
    FOR EACH ROW EXECUTE FUNCTION set_completed_at();