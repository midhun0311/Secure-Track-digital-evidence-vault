const db = require('../config/db');

exports.getAlerts = async (req, res) => {
  try {
    const [alerts] = await db.execute(`
      SELECT ir.*, al.action_type, al.timestamp as log_timestamp, i.full_name as investigator_name, e.file_name
      FROM Incident_Response ir
      LEFT JOIN Audit_Logs al ON ir.log_id = al.log_id
      LEFT JOIN Investigators i ON al.investigator_id = i.investigator_id
      LEFT JOIN Evidence_Vault e ON al.evidence_id = e.evidence_id
      ORDER BY ir.created_at DESC
    `);
    res.json({ success: true, data: alerts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching alerts' });
  }
};

exports.resolveAlert = async (req, res) => {
  try {
    const alertId = req.params.id;
    const resolvedBy = req.user.id;

    const [result] = await db.execute(
      'UPDATE Incident_Response SET is_resolved = TRUE, resolved_by = ?, resolved_at = NOW() WHERE alert_id = ?',
      [resolvedBy, alertId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }

    // Log action
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, action_type, ip_address, details) VALUES (?, ?, ?, ?)',
      [resolvedBy, 'RESOLVE', req.ip, `Resolved alert ID: ${alertId}`]
    );

    res.json({ success: true, message: 'Alert resolved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error resolving alert' });
  }
};
