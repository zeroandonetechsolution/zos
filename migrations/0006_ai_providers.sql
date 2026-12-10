-- Phase 2: AI orchestration provider registry (additive, non-destructive)
-- Tracks configured AI providers and their credential status.

CREATE TABLE IF NOT EXISTS zos_ai_providers (
  key text PRIMARY KEY,
  name text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  api_key_configured boolean NOT NULL DEFAULT false,
  default_model text,
  capabilities jsonb DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO zos_ai_providers (key, name, enabled, api_key_configured, default_model, capabilities, updated_at)
VALUES
  ('anthropic', 'Anthropic Claude', true, false, 'claude-3-5-sonnet-20241022', '["analysis","recommendation","structured_output","tool_use"]'::jsonb, now()),
  ('openai', 'OpenAI', true, false, 'gpt-4o', '["analysis","recommendation","structured_output","tool_use"]'::jsonb, now()),
  ('local', 'Local (fallback)', true, false, 'local-stub', '["analysis","recommendation"]'::jsonb, now())
ON CONFLICT (key) DO UPDATE SET
  name = EXCLUDED.name,
  enabled = EXCLUDED.enabled,
  default_model = EXCLUDED.default_model,
  capabilities = EXCLUDED.capabilities,
  updated_at = now();

COMMENT ON TABLE zos_ai_providers IS 'Registry of AI providers available to the ZOS orchestration layer';
COMMENT ON COLUMN zos_ai_providers.api_key_configured IS 'True when the owner has supplied valid credentials for this provider';
