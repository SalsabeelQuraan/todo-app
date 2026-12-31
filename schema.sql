-- ToDo-App - schema.sql
CREATE TABLE IF NOT EXISTS tasks (
    id         SERIAL PRIMARY KEY,
    title      VARCHAR(150) NOT NULL CHECK (length(btrim(title)) > 0),
    done       BOOLEAN      NOT NULL DEFAULT FALSE,
    category   VARCHAR(20)  NOT NULL DEFAULT '' CHECK (category IN ('', 'work', 'study', 'personal')),
    priority   VARCHAR(10)  NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    due_date   DATE,
    position   INTEGER      NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_position ON tasks (position, id DESC);

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION set_completed_at() RETURNS trigger AS $$
BEGIN
    IF NOT NEW.done THEN NEW.completed_at := NULL;
    ELSIF NEW.completed_at IS NULL THEN NEW.completed_at := NOW();
    END IF;
    RETURN NEW;
END $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_completed_at ON tasks;
CREATE TRIGGER trg_completed_at BEFORE INSERT OR UPDATE OF done ON tasks
    FOR EACH ROW EXECUTE FUNCTION set_completed_at();