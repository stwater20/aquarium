CREATE TABLE social_local_progress_guard (
  stored_saves INTEGER NOT NULL CHECK (stored_saves = 0)
);
--> statement-breakpoint
INSERT INTO social_local_progress_guard (stored_saves)
SELECT count(*) FROM social_users WHERE save_blob IS NOT NULL;
--> statement-breakpoint
DROP TABLE social_local_progress_guard;
--> statement-breakpoint
ALTER TABLE social_users DROP COLUMN save_blob;
--> statement-breakpoint
ALTER TABLE social_users DROP COLUMN revision;
--> statement-breakpoint
ALTER TABLE social_users DROP COLUMN last_write_id;
--> statement-breakpoint
ALTER TABLE social_deliveries ADD COLUMN claimant TEXT
  CHECK (claimant IS NULL OR length(claimant) = 32);
