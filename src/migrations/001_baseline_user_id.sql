-- Baseline migration: ensure scraper_runs tracks user_id for per-user stats
ALTER TABLE scraper_runs ADD COLUMN user_id VARCHAR(255) NULL AFTER id;
