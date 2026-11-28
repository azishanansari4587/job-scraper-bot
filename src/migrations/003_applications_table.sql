-- Phase 4 & 5: Applications queue and generated CV/cover-letter tracking
CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    job_id INT NOT NULL,
    to_email VARCHAR(255) NULL,
    subject VARCHAR(500) NULL,
    body TEXT NULL,
    attachment_path VARCHAR(500) NULL,
    status ENUM('draft', 'approved', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'draft',
    approved_at DATETIME NULL,
    sent_at DATETIME NULL,
    message_id VARCHAR(255) NULL,
    error TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_applications_user_status (user_id, status),
    INDEX idx_applications_job (user_id, job_id)
);
