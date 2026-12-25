CREATE TABLE IF NOT EXISTS pm_presets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  members INTEGER NOT NULL,
  locations INTEGER NOT NULL,
  cycle TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pm_presets_owner_time ON pm_presets(owner_user_id, created_at DESC);
