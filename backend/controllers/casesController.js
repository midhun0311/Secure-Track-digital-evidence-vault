const db = require('../config/db');

exports.getCases = async (req, res) => {
  try {
    const [cases] = await db.execute(`
      SELECT c.*, i.full_name as created_by_name,
             (SELECT COUNT(*) FROM Evidence_Vault e WHERE e.case_id = c.case_id) as evidence_count
      FROM Cases c 
      LEFT JOIN Investigators i ON c.created_by = i.investigator_id
      ORDER BY c.created_at DESC
    `);
    res.json({ success: true, data: cases });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching cases' });
  }
};

exports.getCaseById = async (req, res) => {
  try {
    const [cases] = await db.execute(`
      SELECT c.*, i.full_name as created_by_name 
      FROM Cases c 
      LEFT JOIN Investigators i ON c.created_by = i.investigator_id
      WHERE c.case_id = ?
    `, [req.params.id]);

    if (cases.length === 0) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    // Get evidence for this case
    const [evidence] = await db.execute(
      'SELECT evidence_id, description, conf_class, file_name, file_size, uploaded_at FROM Evidence_Vault WHERE case_id = ?',
      [req.params.id]
    );

    res.json({ success: true, data: { ...cases[0], evidence } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching case' });
  }
};

exports.createCase = async (req, res) => {
  const { case_title, description, priority, case_status, start_date } = req.body;
  const investigator_id = req.user.id;

  try {
    const [result] = await db.execute(
      `INSERT INTO Cases (case_title, description, priority, case_status, start_date, created_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [case_title, description, priority || 'MEDIUM', case_status || 'OPEN', start_date || new Date(), investigator_id]
    );

    // Log action
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, action_type, ip_address, details) VALUES (?, ?, ?, ?)',
      [investigator_id, 'MODIFY', req.ip, `Created case ID: ${result.insertId}`]
    );

    res.status(201).json({ success: true, data: { case_id: result.insertId, case_title } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error creating case' });
  }
};
