-- =============================================================
-- SecureTrack: Seed Data
-- NOTE: Investigator passwords must be inserted via the /api/auth/register
--       endpoint (bcrypt hashing) or via the auto-seed in server.js startup.
--       Default admin credentials: admin@securetrack.gov / Admin@123
-- =============================================================
USE securetrack;

-- -----------------------------------------------------------
-- Security Policies (role definitions)
-- -----------------------------------------------------------
INSERT IGNORE INTO Security_Policies (role_name, max_access_level, can_modify, can_export) VALUES
  ('Trainee Analyst',       1, FALSE, FALSE),
  ('Analyst',               2, FALSE, FALSE),
  ('Investigator',          3, TRUE,  FALSE),
  ('Senior Investigator',   4, TRUE,  TRUE),
  ('Lead / Administrator',  5, TRUE,  TRUE);

-- -----------------------------------------------------------
-- Sample Cases (inserted after admin user is created by server seed)
-- -----------------------------------------------------------
INSERT IGNORE INTO Cases (case_id, case_title, description, priority, case_status, start_date, created_by) VALUES
  (1, 'Operation Dark Web Takedown',    'Investigation into darknet marketplace operations and illegal transactions.',    'CRITICAL', 'IN_PROGRESS', '2024-01-15', 1),
  (2, 'Corporate Espionage — TechCorp', 'Internal data breach with suspected insider threat actor.',                     'HIGH',     'OPEN',        '2024-02-20', 1),
  (3, 'Ransomware — MedCenter',         'Healthcare facility targeted by LockBit variant ransomware.',                   'CRITICAL', 'IN_PROGRESS', '2024-03-05', 1),
  (4, 'Phishing Campaign Cluster',      'Coordinated phishing campaign targeting financial sector employees.',           'MEDIUM',   'OPEN',        '2024-03-18', 1),
  (5, 'Insider Threat — FinBank',       'Suspicious data exfiltration detected by privileged insider account.',          'HIGH',     'CLOSED',      '2024-01-30', 1);

-- -----------------------------------------------------------
-- Sample Evidence
-- -----------------------------------------------------------
INSERT IGNORE INTO Evidence_Vault (evidence_id, case_id, description, conf_class, integrity_hash, file_path, file_name, file_size, mime_type, is_encrypted, uploaded_by) VALUES
  (1, 1, 'Server logs from seized node', 'CONFIDENTIAL', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', '/uploads/evidence_1.log', 'server.log', 1024, 'text/plain', FALSE, 1),
  (2, 2, 'Decrypted email archive', 'SECRET', '8b1a9953c4611296a827abf8c47804d7e6c49c6b', '/uploads/evidence_2.zip', 'emails.zip', 2048, 'application/zip', TRUE, 1),
  (3, 3, 'Ransomware executable sample', 'TOP_SECRET', 'd41d8cd98f00b204e9800998ecf8427e', '/uploads/evidence_3.exe', 'malware.exe', 4096, 'application/x-msdownload', TRUE, 1);

-- -----------------------------------------------------------
-- Sample Audit Logs
-- -----------------------------------------------------------
INSERT IGNORE INTO Audit_Logs (log_id, investigator_id, evidence_id, action_type, ip_address, details) VALUES
  (1, 1, NULL, 'LOGIN', '192.168.1.10', 'Admin login successful'),
  (2, 1, 1, 'UPLOAD', '192.168.1.10', 'Uploaded server.log'),
  (3, 1, 2, 'UPLOAD', '192.168.1.10', 'Uploaded emails.zip'),
  (4, 1, 2, 'EXPORT', '192.168.1.10', 'Exported emails.zip for analysis');

-- -----------------------------------------------------------
-- Sample Incident Responses
-- -----------------------------------------------------------
INSERT IGNORE INTO Incident_Response (alert_id, log_id, alert_type, severity, is_resolved) VALUES
  (1, 4, 'UNAUTHORIZED_EXPORT_ATTEMPT', 'HIGH', FALSE);
