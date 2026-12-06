-- ZERO & ONE Platform — PostgreSQL Initialization
-- Creates extension and sets basic configuration

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Set timezone
SET timezone = 'UTC';

-- Application schema is managed by the platform runtime/migrations.
-- This file only pre-configures PostgreSQL extensions.
