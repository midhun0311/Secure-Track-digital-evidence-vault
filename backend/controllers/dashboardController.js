const db = require('../config/db');

exports.getStats = async (req, res) => {
  try {
    const [[{ total_cases }]] = await db.execute('SELECT COUNT(*) as total_cases FROM Cases');
    const [[{ total_evidence }]] = await db.execute('SELECT COUNT(*) as total_evidence FROM Evidence_Vault');
    const [[{ active_alerts }]] = await db.execute('SELECT COUNT(*) as active_alerts FROM Incident_Response WHERE is_resolved = FALSE');
    
    // Get recent cases for dashboard table
    const [recent_cases] = await db.execute(`
      SELECT case_id, case_title, priority, case_status, start_date 
      FROM Cases 
      ORDER BY created_at DESC LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        total_cases,
        total_evidence,
        active_alerts,
        recent_cases
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error fetching dashboard stats' });
  }
};
