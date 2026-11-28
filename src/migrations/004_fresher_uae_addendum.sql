-- Addendum: Fresher-focused UAE schema additions
ALTER TABLE jobs ADD COLUMN fit_level ENUM('FRESHER_FRIENDLY', 'JUNIOR', 'EXPERIENCED') NOT NULL DEFAULT 'JUNIOR';
ALTER TABLE jobs ADD COLUMN walk_in BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN walk_in_details TEXT NULL;
ALTER TABLE jobs ADD COLUMN is_agency BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN apply_today BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX idx_jobs_fit_level ON jobs(fit_level);
CREATE INDEX idx_jobs_apply_today ON jobs(apply_today);

ALTER TABLE user_profiles ADD COLUMN projects TEXT NULL;
ALTER TABLE user_profiles ADD COLUMN certifications TEXT NULL;
ALTER TABLE user_profiles ADD COLUMN languages TEXT NULL;
