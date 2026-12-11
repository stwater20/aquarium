CREATE TABLE IF NOT EXISTS social_users (
  user_id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE CHECK (length(profile_id) = 32),
  public_name TEXT,
  public_snapshot TEXT,
  CHECK ((public_name IS NULL) = (public_snapshot IS NULL))
);

CREATE TABLE IF NOT EXISTS social_sessions (
  challenge TEXT PRIMARY KEY CHECK (length(challenge) = 64),
  user_id TEXT NOT NULL REFERENCES social_users(user_id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  revoked_at INTEGER
);

CREATE TABLE IF NOT EXISTS social_deliveries (
  id TEXT PRIMARY KEY CHECK (length(id) = 32),
  sender_id TEXT NOT NULL REFERENCES social_users(user_id) ON DELETE CASCADE,
  receiver_id TEXT NOT NULL REFERENCES social_users(user_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('shell', 'feed')),
  habitat_id TEXT NOT NULL CHECK (habitat_id IN ('reef', 'grotto', 'moon', 'northeast', 'liuqiu')),
  aid_day TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  acknowledged_at INTEGER,
  claimant TEXT CHECK (claimant IS NULL OR (length(claimant) = 32 AND claimant NOT GLOB '*[^0-9a-f]*')),
  CHECK (sender_id <> receiver_id),
  UNIQUE (sender_id, receiver_id, kind, aid_day)
);

CREATE INDEX IF NOT EXISTS social_delivery_sender_day ON social_deliveries (sender_id, aid_day);
CREATE INDEX IF NOT EXISTS social_delivery_receiver_inbox ON social_deliveries (receiver_id, acknowledged_at, created_at);
CREATE INDEX IF NOT EXISTS social_delivery_visit_count ON social_deliveries (receiver_id, kind);
