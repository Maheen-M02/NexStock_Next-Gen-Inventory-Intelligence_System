-- ═══════════════════════════════════════════════════════════
-- NexStock — Database Schema
-- ═══════════════════════════════════════════════════════════

-- 0) auth_users — authentication & role-based access
CREATE TABLE IF NOT EXISTS auth_users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(50)  NOT NULL DEFAULT 'worker' 
                  CHECK (role IN ('admin', 'manager', 'worker')),
    is_active     BOOLEAN      NOT NULL DEFAULT true,
    last_login    TIMESTAMP,
    created_at    TIMESTAMP    DEFAULT NOW(),
    updated_at    TIMESTAMP    DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_users_email ON auth_users(email);
CREATE INDEX IF NOT EXISTS idx_auth_users_role  ON auth_users(role);

-- 1) materials — stores every inventory item
CREATE TABLE IF NOT EXISTS materials (
    id          SERIAL PRIMARY KEY,              -- auto-incrementing ID
    name        VARCHAR(255) NOT NULL,            -- e.g. "Cement Bags"
    category    VARCHAR(100),                     -- e.g. "Construction"
    quantity    INTEGER      NOT NULL DEFAULT 0,  -- current stock count
    unit        VARCHAR(50)  NOT NULL DEFAULT 'pcs', -- pcs, kg, liters …
    min_stock   INTEGER      NOT NULL DEFAULT 10, -- reorder threshold
    created_at  TIMESTAMP    DEFAULT NOW(),
    updated_at  TIMESTAMP    DEFAULT NOW()
);

-- 2) usage_logs — records every add / remove / update event
CREATE TABLE IF NOT EXISTS usage_logs (
    id            SERIAL PRIMARY KEY,
    material_id   INTEGER NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
    action        VARCHAR(50)  NOT NULL,           -- 'added', 'removed', 'updated'
    quantity_change INTEGER   NOT NULL DEFAULT 0,  -- +50 or -20
    performed_by  VARCHAR(100),                    -- who did it (future: user auth)
    note          TEXT,                             -- optional comment
    created_at    TIMESTAMP DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_materials_category   ON materials(category);
CREATE INDEX IF NOT EXISTS idx_usage_logs_material  ON usage_logs(material_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_action    ON usage_logs(action);
