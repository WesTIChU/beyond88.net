ALTER TABLE guestbook ADD COLUMN status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending','approved','rejected'));

CREATE INDEX IF NOT EXISTS guestbook_status_id_idx ON guestbook (status, id);
