-- ZOS baseline migration (foundation)
-- Safe/idempotent baseline for existing local ZOS tables.
-- Does NOT drop legacy tables. Preserves existing products/releases/milestones data.

CREATE TABLE IF NOT EXISTS zos_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS zos_sessions (
  id text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  ip text,
  user_agent text,
  mfa_verified boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS zos_sessions_user_idx ON zos_sessions(user_id);
CREATE INDEX IF NOT EXISTS zos_sessions_expires_idx ON zos_sessions(expires_at);

CREATE TABLE IF NOT EXISTS zos_audit_log (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  actor_id integer REFERENCES users(id) ON DELETE SET NULL,
  actor_email text,
  actor_role text,
  action text NOT NULL,
  resource_type text,
  resource_id text,
  summary text,
  request_id text,
  ip text,
  metadata jsonb
);
CREATE INDEX IF NOT EXISTS zos_audit_created_idx ON zos_audit_log(created_at DESC);

CREATE TABLE IF NOT EXISTS zos_company_documents (
  id bigserial PRIMARY KEY,
  title text NOT NULL,
  category text,
  classification text NOT NULL DEFAULT 'internal',
  owner_department text,
  summary text,
  body_markdown text,
  status text NOT NULL DEFAULT 'draft',
  effective_date date,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_company_docs_status_idx ON zos_company_documents(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS zos_company_announcements (
  id bigserial PRIMARY KEY,
  title text NOT NULL,
  body_markdown text,
  audience text NOT NULL DEFAULT 'all',
  status text NOT NULL DEFAULT 'draft',
  publish_at timestamptz,
  published_at timestamptz,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_company_ann_status_idx ON zos_company_announcements(status, publish_at DESC);

CREATE TABLE IF NOT EXISTS zos_departments (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  code text,
  description text,
  parent_id bigint REFERENCES zos_departments(id) ON DELETE SET NULL,
  lead_user_id integer REFERENCES users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active',
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS zos_departments_name_uq ON zos_departments(LOWER(name));
CREATE INDEX IF NOT EXISTS zos_departments_status_idx ON zos_departments(status, name);

CREATE TABLE IF NOT EXISTS zos_org_assignments (
  id bigserial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id bigint REFERENCES zos_departments(id) ON DELETE SET NULL,
  title text,
  role_scope text,
  is_primary boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active',
  notes text,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_org_assignments_user_idx ON zos_org_assignments(user_id, status);
CREATE INDEX IF NOT EXISTS zos_org_assignments_dept_idx ON zos_org_assignments(department_id, status);

CREATE TABLE IF NOT EXISTS zos_product_releases (
  id bigserial PRIMARY KEY,
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  version text NOT NULL,
  name text,
  status text NOT NULL DEFAULT 'planned',
  release_date date,
  notes text,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_product_releases_product_idx ON zos_product_releases(product_id, release_date DESC);

CREATE TABLE IF NOT EXISTS zos_product_milestones (
  id bigserial PRIMARY KEY,
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'planned',
  due_date date,
  notes text,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_product_milestones_product_idx ON zos_product_milestones(product_id, due_date ASC);

CREATE TABLE IF NOT EXISTS zos_product_meta (
  product_id integer PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  category text,
  owner_user_id integer REFERENCES users(id) ON DELETE SET NULL,
  manager_user_id integer REFERENCES users(id) ON DELETE SET NULL,
  lifecycle_stage text NOT NULL DEFAULT 'development',
  internal_notes text,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS zos_product_incidents (
  id bigserial PRIMARY KEY,
  product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  title text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'open',
  summary text,
  owner_user_id integer REFERENCES users(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS zos_product_incidents_product_idx ON zos_product_incidents(product_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS zos_automations (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  task text NOT NULL,
  interval_minutes integer NOT NULL DEFAULT 60,
  enabled boolean NOT NULL DEFAULT true,
  last_run_at timestamptz,
  last_status text,
  last_output text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS zos_automation_runs (
  id bigserial PRIMARY KEY,
  automation_id bigint,
  task text NOT NULL,
  status text NOT NULL,
  output text,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  actor_id integer
);
CREATE INDEX IF NOT EXISTS zos_automation_runs_automation_idx ON zos_automation_runs(automation_id, started_at DESC);
