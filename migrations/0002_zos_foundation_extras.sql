-- Additional foundation objects observed in existing local DB / required for compatibility.
CREATE TABLE IF NOT EXISTS zos_content_revisions (
  id bigserial PRIMARY KEY,
  collection text NOT NULL,
  item_id integer NOT NULL,
  action text NOT NULL,
  snapshot jsonb NOT NULL,
  actor_id integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_content_revisions_item_idx ON zos_content_revisions(collection, item_id, created_at DESC);

-- Foundation governance placeholders (no autonomous runtime). Safe metadata tables only.
CREATE TABLE IF NOT EXISTS zos_ai_action_log (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  actor_id integer REFERENCES users(id) ON DELETE SET NULL,
  actor_type text NOT NULL DEFAULT 'human',
  autonomy_level text NOT NULL DEFAULT 'L0',
  action text NOT NULL,
  resource_type text,
  resource_id text,
  approved_by integer REFERENCES users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  status text NOT NULL DEFAULT 'recorded',
  summary text,
  metadata jsonb
);
CREATE INDEX IF NOT EXISTS zos_ai_action_log_created_idx ON zos_ai_action_log(created_at DESC);
