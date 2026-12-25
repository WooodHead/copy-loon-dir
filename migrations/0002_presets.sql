CREATE TABLE IF NOT EXISTS cl_presets (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  label TEXT NOT NULL,
  endpoints INTEGER NOT NULL DEFAULT 25,
  tb INTEGER NOT NULL DEFAULT 5,
  seats INTEGER NOT NULL DEFAULT 50,
  cycle TEXT NOT NULL DEFAULT 'annual' CHECK (cycle IN ('annual', 'monthly')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cl_presets_owner_created ON cl_presets (owner_user_id, created_at DESC);
