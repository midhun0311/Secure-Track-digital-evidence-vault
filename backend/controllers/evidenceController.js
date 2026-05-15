const db = require('../config/db');
const crypto = require('crypto');
const fs = require('fs');

// Helper to generate SHA-256 hash of a file
const generateFileHash = (filePath) => {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
};

exports.uploadEvidence = async (req, res) => {
  const { case_id, description, conf_class, is_encrypted } = req.body;
  const file = req.file;
  const investigator_id = req.user.id;

  if (!file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  try {
    // Generate SHA-256 hash
    const integrity_hash = await generateFileHash(file.path);

    // Insert into Evidence_Vault
    const [result] = await db.execute(
      `INSERT INTO Evidence_Vault 
       (case_id, description, conf_class, integrity_hash, file_path, file_name, file_size, mime_type, is_encrypted, uploaded_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        case_id,
        description || '',
        conf_class || 'CONFIDENTIAL',
        integrity_hash,
        file.path,
        file.originalname,
        file.size,
        file.mimetype,
        is_encrypted === 'true' || is_encrypted === true ? 1 : 0,
        investigator_id
      ]
    );

    const evidence_id = result.insertId;

    // Log action to Audit_Logs
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, evidence_id, action_type, ip_address, details) VALUES (?, ?, ?, ?, ?)',
      [investigator_id, evidence_id, 'UPLOAD', req.ip, `Uploaded evidence file: ${file.originalname}`]
    );

    res.status(201).json({
      success: true,
      data: {
        evidence_id,
        file_name: file.originalname,
        integrity_hash,
        message: 'Evidence uploaded securely and hashed.'
      }
    });
  } catch (error) {
    console.error(error);
    // Cleanup file if DB insert fails
    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
    res.status(500).json({ success: false, message: 'Server error during upload' });
  }
};

exports.getEvidence = async (req, res) => {
  try {
    const [evidence] = await db.execute(`
      SELECT e.*, i.full_name as uploaded_by_name, c.case_title
      FROM Evidence_Vault e
      LEFT JOIN Investigators i ON e.uploaded_by = i.investigator_id
      LEFT JOIN Cases c ON e.case_id = c.case_id
      WHERE e.evidence_id = ?
    `, [req.params.id]);

    if (evidence.length === 0) {
      return res.status(404).json({ success: false, message: 'Evidence not found' });
    }

    // Log action
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, evidence_id, action_type, ip_address, details) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, req.params.id, 'VIEW', req.ip, 'Viewed evidence details']
    );

    res.json({ success: true, data: evidence[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching evidence' });
  }
};

exports.verifyIntegrity = async (req, res) => {
  try {
    const [evidence] = await db.execute('SELECT file_path, integrity_hash FROM Evidence_Vault WHERE evidence_id = ?', [req.params.id]);
    
    if (evidence.length === 0) {
      return res.status(404).json({ success: false, message: 'Evidence not found' });
    }

    const { file_path, integrity_hash } = evidence[0];

    if (!fs.existsSync(file_path)) {
      return res.status(404).json({ success: false, message: 'Physical file missing from vault', match: false });
    }

    // Recompute hash
    const currentHash = await generateFileHash(file_path);
    const match = currentHash === integrity_hash;

    // Log verification action
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, evidence_id, action_type, ip_address, details) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, req.params.id, 'VIEW', req.ip, `Integrity check. Match: ${match}`]
    );

    res.json({ success: true, data: { original_hash: integrity_hash, current_hash: currentHash, match } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error verifying integrity' });
  }
};

exports.exportEvidence = async (req, res) => {
  try {
    const [evidence] = await db.execute('SELECT * FROM Evidence_Vault WHERE evidence_id = ?', [req.params.id]);
    
    if (evidence.length === 0) {
      return res.status(404).json({ success: false, message: 'Evidence not found' });
    }

    // Log export action
    const [logResult] = await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, evidence_id, action_type, ip_address, details) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, req.params.id, 'EXPORT', req.ip, `Exported evidence file: ${evidence[0].file_name}`]
    );

    // SECURITY LOGIC: Automatically create Incident_Response alert on EXPORT
    await db.execute(
      'INSERT INTO Incident_Response (log_id, alert_type, severity) VALUES (?, ?, ?)',
      [logResult.insertId, 'EVIDENCE_EXPORTED', 'HIGH']
    );

    res.download(evidence[0].file_path, evidence[0].file_name);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error exporting evidence' });
  }
};
