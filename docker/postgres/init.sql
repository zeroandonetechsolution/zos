-- ZERO & ONE Platform — PostgreSQL Initialization
-- Creates extension and sets basic configuration

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Set timezone
SET timezone = 'UTC';

-- Payload CMS will create all schema via its migration system.
-- This file only pre-configures PostgreSQL extensions.
