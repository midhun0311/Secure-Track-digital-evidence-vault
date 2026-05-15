USE securetrack;

INSERT IGNORE INTO Cases (case_id, case_title, description, priority, case_status, start_date, created_by) VALUES
  (6, 'Operation Ghost Protocol', 'Tracking advanced persistent threats targeting defense contractors.', 'CRITICAL', 'OPEN', '2024-04-10', 1),
  (7, 'Crypto Heist Investigation', 'Tracing stolen cryptocurrency from a major exchange hack.', 'HIGH', 'IN_PROGRESS', '2024-05-01', 1),
  (8, 'Social Engineering — EduNet', 'Investigation of spear-phishing attacks on university staff.', 'MEDIUM', 'CLOSED', '2023-11-15', 1),
  (9, 'Malware Analysis — TrojanX', 'Reverse engineering a new trojan variant found in corporate networks.', 'HIGH', 'IN_PROGRESS', '2024-02-28', 1),
  (10, 'Data Leak — CloudSafe', 'Unauthorized access and leak of customer data from cloud storage.', 'CRITICAL', 'OPEN', '2024-04-20', 1);

INSERT IGNORE INTO Evidence_Vault (evidence_id, case_id, description, conf_class, integrity_hash, file_path, file_name, file_size, mime_type, is_encrypted, uploaded_by) VALUES
  (4, 6, 'Network traffic capture from compromised server', 'TOP_SECRET', 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z', '/uploads/evidence_4.pcap', 'traffic.pcap', 15485760, 'application/vnd.tcpdump.pcap', TRUE, 1),
  (5, 7, 'Blockchain transaction ledger extract', 'SECRET', 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z1a', '/uploads/evidence_5.csv', 'ledger_extract.csv', 504820, 'text/csv', FALSE, 1),
  (6, 8, 'Spear-phishing email sample with malicious attachment', 'CONFIDENTIAL', 'c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z1a2b', '/uploads/evidence_6.eml', 'phishing_sample.eml', 102400, 'message/rfc822', FALSE, 1),
  (7, 9, 'Memory dump of infected workstation', 'TOP_SECRET', 'd4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z1a2b3c', '/uploads/evidence_7.raw', 'workstation_mem.raw', 8589934592, 'application/octet-stream', TRUE, 1),
  (8, 10, 'Cloud access logs for compromised bucket', 'SECRET', 'e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z1a2b3c4d', '/uploads/evidence_8.json', 'cloud_logs.json', 3450000, 'application/json', FALSE, 1);

INSERT IGNORE INTO Audit_Logs (log_id, investigator_id, evidence_id, action_type, ip_address, details) VALUES
  (5, 1, 4, 'UPLOAD', '192.168.1.15', 'Uploaded network traffic capture for Operation Ghost Protocol'),
  (6, 1, 5, 'UPLOAD', '10.0.0.50', 'Uploaded blockchain ledger extract'),
  (7, 1, 7, 'UPLOAD', '172.16.0.22', 'Uploaded large memory dump for TrojanX analysis'),
  (8, 1, 5, 'EXPORT', '10.0.0.50', 'Exported ledger data for external forensic analysis'),
  (9, 1, NULL, 'VIEW', '192.168.1.15', 'Viewed case details for Operation Ghost Protocol');

INSERT IGNORE INTO Incident_Response (alert_id, log_id, alert_type, severity, is_resolved) VALUES
  (2, 7, 'LARGE_FILE_UPLOAD', 'LOW', TRUE),
  (3, 8, 'DATA_EXFILTRATION_WARNING', 'MEDIUM', FALSE);
