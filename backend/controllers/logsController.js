const db = require('../config/db');

exports.getLogs = async (req, res) => {
  try {
    const { investigator_id, case_id, action_type, limit = 100 } = req.query;

    let query = `
      SELECT a.*, i.full_name as investigator_name, e.file_name as evidence_name, c.case_id, c.case_title
      FROM Audit_Logs a
      LEFT JOIN Investigators i ON a.investigator_id = i.investigator_id
      LEFT JOIN Evidence_Vault e ON a.evidence_id = e.evidence_id
      LEFT JOIN Cases c ON e.case_id = c.case_id
      WHERE 1=1
    `;
    const params = [];

    if (investigator_id) {
      query += ` AND a.investigator_id = ?`;
      params.push(investigator_id);
    }
    if (case_id) {
      query += ` AND e.case_id = ?`;
      params.push(case_id);
    }
    if (action_type) {
      query += ` AND a.action_type = ?`;
      params.push(action_type);
    }

    const limitVal = parseInt(limit, 10) || 100;
    query += ` ORDER BY a.log_id DESC LIMIT ${limitVal}`;

    const [logs] = await db.execute(query, params);

    res.setHeader('Cache-Control', 'no-cache');
    res.json({ success: true, data: logs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching logs' });
  }
};
