-- Build or Buy — Neon Postgres Schema
-- Run this in the Neon SQL Editor to set up your database.

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Rubrics ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS rubrics (
  id           TEXT PRIMARY KEY,
  org          TEXT,
  title        TEXT NOT NULL,
  description  TEXT,
  author_name  TEXT NOT NULL,
  author_key   TEXT NOT NULL,
  dimensions   JSONB NOT NULL DEFAULT '[]',
  scale        JSONB NOT NULL DEFAULT '{}',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  password_hash  TEXT,
  user_id        UUID REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_rubrics_author ON rubrics (LOWER(author_key));
CREATE INDEX IF NOT EXISTS idx_rubrics_user ON rubrics (user_id);

-- ── Responses ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS responses (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rubric_id       TEXT NOT NULL REFERENCES rubrics(id) ON DELETE CASCADE,
  evaluator_name  TEXT NOT NULL,
  role            TEXT,
  scores          JSONB NOT NULL DEFAULT '{}',
  comment         TEXT,
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_responses_rubric ON responses (rubric_id);

-- ── Custom Dimensions (per author) ──────────────────────────────
CREATE TABLE IF NOT EXISTS custom_dimensions (
  id          TEXT PRIMARY KEY,
  author_key  TEXT NOT NULL,
  name        TEXT NOT NULL,
  "desc"      TEXT,
  saved_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_custom_dims_author ON custom_dimensions (author_key);

-- ── Admin: Bans ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_bans (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ban_type    TEXT NOT NULL CHECK (ban_type IN ('email', 'ip')),
  ban_value   TEXT NOT NULL,
  reason      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_bans_unique ON admin_bans (ban_type, ban_value);

-- ── Admin: Audit Log ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action      TEXT NOT NULL,
  target_type TEXT,
  target_id   TEXT,
  details     JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_created ON admin_audit_log (created_at DESC);

-- ── Users ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email          TEXT NOT NULL,
  name           TEXT NOT NULL,
  password_hash  TEXT NOT NULL,
  email_verified BOOLEAN NOT NULL DEFAULT false,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (LOWER(email));

-- ── Password Reset Tokens ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash   TEXT NOT NULL,
  expires_at   TIMESTAMPTZ NOT NULL,
  used_at      TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reset_tokens_user ON password_reset_tokens (user_id);
