-- =============================================================
-- SecureTrack: Digital Evidence Vault — Database Schema
-- =============================================================

CREATE DATABASE IF NOT EXISTS securetrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE securetrack;

-- -----------------------------------------------------------
-- 1. Investigators
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Investigators (
  investigator_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name       VARCHAR(255) NOT NULL,
  email           VARCHAR(255) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  clearance_level TINYINT NOT NULL DEFAULT 1,
  specialization  VARCHAR(255),
  account_status  ENUM('active', 'suspended', 'inactive') DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_clearance CHECK (clearance_level BETWEEN 1 AND 5)
);

-- -----------------------------------------------------------
-- 2. Cases
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Cases (
  case_id     INT AUTO_INCREMENT PRIMARY KEY,
  case_title  VARCHAR(255) NOT NULL,
  description TEXT,
  priority    ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
  case_status ENUM('OPEN', 'IN_PROGRESS', 'CLOSED', 'ARCHIVED') DEFAULT 'OPEN',
  start_date  DATE NOT NULL,
  created_by  INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES Investigators(investigator_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------
-- 3. Evidence_Vault
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Evidence_Vault (
  evidence_id    INT AUTO_INCREMENT PRIMARY KEY,
  case_id        INT NOT NULL,
  description    TEXT,
  conf_class     ENUM('UNCLASSIFIED','CONFIDENTIAL','SECRET','TOP_SECRET') DEFAULT 'CONFIDENTIAL',
  integrity_hash VARCHAR(64) NOT NULL COMMENT 'SHA-256 hex digest of the file',
  file_path      VARCHAR(500) NOT NULL,
  file_name      VARCHAR(255),
  file_size      BIGINT UNSIGNED DEFAULT 0,
  mime_type      VARCHAR(100),
  is_encrypted   BOOLEAN DEFAULT FALSE,
  uploaded_by    INT,
  uploaded_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id)     REFERENCES Cases(case_id)         ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES Investigators(investigator_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------
-- 4. Security_Policies
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Security_Policies (
  policy_id        INT AUTO_INCREMENT PRIMARY KEY,
  role_name        VARCHAR(100) NOT NULL UNIQUE,
  max_access_level TINYINT NOT NULL,
  can_modify       BOOLEAN DEFAULT FALSE,
  can_export       BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------
-- 5. Audit_Logs
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Audit_Logs (
  log_id           INT AUTO_INCREMENT PRIMARY KEY,
  investigator_id  INT,
  evidence_id      INT,
  action_type      ENUM('VIEW','UPLOAD','MODIFY','EXPORT','DELETE','LOGIN','LOGOUT','REGISTER','RESOLVE') NOT NULL,
  timestamp        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address       VARCHAR(45),
  details          TEXT,
  FOREIGN KEY (investigator_id) REFERENCES Investigators(investigator_id) ON DELETE SET NULL,
  FOREIGN KEY (evidence_id)     REFERENCES Evidence_Vault(evidence_id)    ON DELETE SET NULL
);

-- -----------------------------------------------------------
-- 6. Incident_Response
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Incident_Response (
  alert_id    INT AUTO_INCREMENT PRIMARY KEY,
  log_id      INT,
  alert_type  VARCHAR(100) NOT NULL,
  severity    ENUM('LOW','MEDIUM','HIGH','CRITICAL') DEFAULT 'HIGH',
  is_resolved BOOLEAN DEFAULT FALSE,
  resolved_by INT,
  resolved_at TIMESTAMP NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (log_id)      REFERENCES Audit_Logs(log_id)             ON DELETE SET NULL,
  FOREIGN KEY (resolved_by) REFERENCES Investigators(investigator_id) ON DELETE SET NULL
);

-- -----------------------------------------------------------
-- Indexes for performance
-- -----------------------------------------------------------
CREATE INDEX idx_audit_investigator ON Audit_Logs(investigator_id);
CREATE INDEX idx_audit_evidence     ON Audit_Logs(evidence_id);
CREATE INDEX idx_audit_action       ON Audit_Logs(action_type);
CREATE INDEX idx_evidence_case      ON Evidence_Vault(case_id);
CREATE INDEX idx_incident_resolved  ON Incident_Response(is_resolved);
