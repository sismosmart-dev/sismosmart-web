-- Apply only to the verified research schema after permission/recovery review.
-- Do not run automatically during an application release.
CREATE TABLE IF NOT EXISTS research_response (
  row_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  payload_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  survey_version VARCHAR(64) NOT NULL,
  notice_version VARCHAR(64) NOT NULL,
  locale VARCHAR(8) NOT NULL,
  country CHAR(2) NOT NULL,
  channel VARCHAR(32) NOT NULL,
  answers_json LONGTEXT NOT NULL,
  received_at DATETIME(3) NOT NULL,
  PRIMARY KEY (row_id),
  UNIQUE KEY research_submission_id (submission_id),
  KEY research_cohort (survey_version, country, row_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
