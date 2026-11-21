-- OPTIONAL: raw SQL version of the schema (same as prisma/schema.prisma).
-- You do NOT need this if you run `npx prisma db push` (recommended).
-- Use it only if you'd rather create the tables by hand in TablePlus/Neon.

CREATE TABLE IF NOT EXISTS advertisers (
  id            SERIAL PRIMARY KEY,
  business_name TEXT        NOT NULL,
  email         TEXT        NOT NULL UNIQUE,
  password_hash TEXT        NOT NULL,
  category      TEXT        NOT NULL,
  website       TEXT,
  phone         TEXT,
  is_active     BOOLEAN     NOT NULL DEFAULT TRUE,
  created_by    TEXT,
  created_at    TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL PRIMARY KEY,
  username      TEXT        NOT NULL UNIQUE,
  password_hash TEXT        NOT NULL,
  created_at    TIMESTAMP   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coupons (
  id              SERIAL PRIMARY KEY,
  advertiser_id   INTEGER NOT NULL REFERENCES advertisers(id) ON DELETE CASCADE,
  category        TEXT    NOT NULL,
  title           TEXT,
  image_url       TEXT    NOT NULL,
  image_public_id TEXT    NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coupons_category      ON coupons(category);
CREATE INDEX IF NOT EXISTS idx_coupons_advertiser_id ON coupons(advertiser_id);

-- Seed first admin (username: admin / password: admin123 — CHANGE IT).
-- Hash below is sha256('admin123').
INSERT INTO admins (username, password_hash)
VALUES ('admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9')
ON CONFLICT (username) DO NOTHING;
