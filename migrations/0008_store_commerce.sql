-- Store commerce: public buyer accounts, product listings, Razorpay orders
-- and downloadable entitlements.

CREATE TABLE IF NOT EXISTS store_customers (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  full_name text NOT NULL,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  account_status text NOT NULL DEFAULT 'active',
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS store_customers_email_lower_idx
  ON store_customers (lower(email));

CREATE TABLE IF NOT EXISTS store_customer_sessions (
  id uuid PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES store_customers(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  ip text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS store_customer_sessions_customer_idx
  ON store_customer_sessions (customer_id);
CREATE INDEX IF NOT EXISTS store_customer_sessions_expires_idx
  ON store_customer_sessions (expires_at);

CREATE TABLE IF NOT EXISTS store_listings (
  product_slug text PRIMARY KEY,
  individual_price_minor integer CHECK (individual_price_minor IS NULL OR individual_price_minor > 0),
  currency text NOT NULL DEFAULT 'INR',
  preorder_enabled boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  download_storage_key text,
  download_filename text,
  download_mime text,
  updated_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO store_listings (product_slug, currency, preorder_enabled, is_active)
VALUES ('miracle-lamp', 'INR', true, true)
ON CONFLICT (product_slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS store_orders (
  id uuid PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES store_customers(id) ON DELETE RESTRICT,
  product_slug text NOT NULL,
  product_name text NOT NULL,
  tier text NOT NULL DEFAULT 'individual',
  amount_minor integer NOT NULL CHECK (amount_minor > 0),
  currency text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  is_preorder boolean NOT NULL DEFAULT false,
  razorpay_order_id text UNIQUE,
  razorpay_payment_id text,
  failure_reason text,
  notes jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

CREATE INDEX IF NOT EXISTS store_orders_customer_idx
  ON store_orders (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS store_orders_status_idx
  ON store_orders (status);
CREATE INDEX IF NOT EXISTS store_orders_razorpay_order_idx
  ON store_orders (razorpay_order_id);

CREATE TABLE IF NOT EXISTS store_entitlements (
  id uuid PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES store_customers(id) ON DELETE CASCADE,
  product_slug text NOT NULL,
  tier text NOT NULL DEFAULT 'individual',
  order_id uuid NOT NULL UNIQUE REFERENCES store_orders(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS store_entitlements_active_unique_idx
  ON store_entitlements (customer_id, product_slug, tier)
  WHERE status = 'active';
CREATE INDEX IF NOT EXISTS store_entitlements_customer_idx
  ON store_entitlements (customer_id, created_at DESC);
