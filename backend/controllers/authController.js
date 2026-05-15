const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { full_name, email, password, specialization } = req.body;
  
  // Force default clearance level (1 = Trainee Analyst) for self-registered users
  const defaultClearanceLevel = 1;

  try {
    // Check if user exists
    const [existing] = await db.execute('SELECT email FROM Investigators WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const [result] = await db.execute(
      `INSERT INTO Investigators (full_name, email, password_hash, clearance_level, specialization) 
       VALUES (?, ?, ?, ?, ?)`,
      [full_name, email, hashedPassword, defaultClearanceLevel, specialization]
    );

    // Generate token
    const token = jwt.sign(
      { id: result.insertId, email, clearance_level: defaultClearanceLevel },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Log action
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, action_type, ip_address, details) VALUES (?, ?, ?, ?)',
      [result.insertId, 'REGISTER', req.ip, `Registered new investigator: ${email}`]
    );

    res.status(201).json({ success: true, token, user: { id: result.insertId, full_name, email, clearance_level: defaultClearanceLevel } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [users] = await db.execute('SELECT * FROM Investigators WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const user = users[0];

    // Check account status
    if (user.account_status !== 'active') {
      return res.status(403).json({ success: false, message: `Account is ${user.account_status}.` });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.investigator_id, email: user.email, clearance_level: user.clearance_level },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Log login
    await db.execute(
      'INSERT INTO Audit_Logs (investigator_id, action_type, ip_address, details) VALUES (?, ?, ?, ?)',
      [user.investigator_id, 'LOGIN', req.ip, 'Successful login']
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.investigator_id,
        full_name: user.full_name,
        email: user.email,
        clearance_level: user.clearance_level,
        specialization: user.specialization
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};
