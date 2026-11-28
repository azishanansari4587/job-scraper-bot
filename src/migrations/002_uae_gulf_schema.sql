-- Phase 2: UAE / Gulf schema additions for jobs, user_profiles, and scraper_runs

ALTER TABLE jobs ADD COLUMN country VARCHAR(100) NULL;
ALTER TABLE jobs ADD COLUMN emirate VARCHAR(100) NULL;
ALTER TABLE jobs ADD COLUMN city VARCHAR(100) NULL;
ALTER TABLE jobs ADD COLUMN category ENUM('IT', 'NON_IT', 'UNKNOWN') NOT NULL DEFAULT 'UNKNOWN';
ALTER TABLE jobs ADD COLUMN sub_category VARCHAR(100) NULL;
ALTER TABLE jobs ADD COLUMN employment_type VARCHAR(50) NULL;
ALTER TABLE jobs ADD COLUMN salary_min INT NULL;
ALTER TABLE jobs ADD COLUMN salary_max INT NULL;
ALTER TABLE jobs ADD COLUMN salary_currency VARCHAR(10) NOT NULL DEFAULT 'AED';
ALTER TABLE jobs ADD COLUMN experience_min INT NULL;
ALTER TABLE jobs ADD COLUMN experience_max INT NULL;
ALTER TABLE jobs ADD COLUMN visa_info VARCHAR(255) NULL;
ALTER TABLE jobs ADD COLUMN contact_email VARCHAR(255) NULL;
ALTER TABLE jobs ADD COLUMN apply_url VARCHAR(500) NULL;
ALTER TABLE jobs ADD COLUMN apply_method ENUM('email', 'portal', 'unknown') NOT NULL DEFAULT 'unknown';
ALTER TABLE jobs ADD COLUMN description_hash VARCHAR(64) NULL;
ALTER TABLE jobs ADD COLUMN dedupe_hash VARCHAR(64) NULL;
ALTER TABLE jobs ADD COLUMN posted_at_date DATE NULL;
ALTER TABLE jobs ADD COLUMN scam_risk ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'low';
ALTER TABLE jobs ADD COLUMN scam_reasons TEXT NULL;
ALTER TABLE jobs ADD COLUMN match_score INT NULL;
ALTER TABLE jobs ADD COLUMN match_reason TEXT NULL;
ALTER TABLE jobs ADD COLUMN analyzed_at DATETIME NULL;

CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_emirate ON jobs(emirate);
CREATE INDEX idx_jobs_dedupe_hash ON jobs(user_id, dedupe_hash);

ALTER TABLE user_profiles ADD COLUMN target_countries TEXT NULL;
ALTER TABLE user_profiles ADD COLUMN target_role_groups TEXT NULL;
ALTER TABLE user_profiles ADD COLUMN visa_status VARCHAR(100) NULL;
ALTER TABLE user_profiles ADD COLUMN notice_period VARCHAR(100) NULL;
ALTER TABLE user_profiles ADD COLUMN expected_salary INT NULL;
ALTER TABLE user_profiles ADD COLUMN linkedin_url VARCHAR(500) NULL;
ALTER TABLE user_profiles ADD COLUMN portfolio_url VARCHAR(500) NULL;

ALTER TABLE scraper_runs MODIFY COLUMN status ENUM('running', 'success', 'failed', 'degraded') NOT NULL DEFAULT 'running';
ALTER TABLE scraper_runs ADD COLUMN jobs_found INT NOT NULL DEFAULT 0;
ALTER TABLE scraper_runs ADD COLUMN jobs_new INT NOT NULL DEFAULT 0;
ALTER TABLE scraper_runs ADD COLUMN error_text TEXT NULL;
ALTER TABLE scraper_runs ADD COLUMN duration_ms INT NULL;
