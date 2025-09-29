const express = require('express');
const router = express.Router();
const db = require('../db');
const { authRequired, permit } = require('../middleware/auth');

// get all users (principal only)
router.get('/', authRequired, permit('principal'), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, department, created_at FROM users').all();
  res.json(users);
});

// create student record for an existing user (staff/principal/HOD)
router.post('/student', authRequired, permit('principal','hod','staff'), (req, res) => {
  const { user_id, roll, guardian_name, guardian_phone, residential_info, semester } = req.body;
  if (!user_id) return res.status(400).json({ message: 'user_id required' });
  try {
    const stmt = db.prepare('INSERT INTO students (user_id, roll, guardian_name, guardian_phone, residential_info, semester) VALUES (?, ?, ?, ?, ?, ?)');
    const info = stmt.run(user_id, roll, guardian_name, guardian_phone, residential_info, semester || 1);
    res.json({ id: info.lastInsertRowid });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// get student profile (student or staff or parent or principal)
router.get('/student/:id', authRequired, (req, res) => {
  const sid = req.params.id;
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(sid);
  if (!student) return res.status(404).json({ message: 'Not found' });
  res.json(student);
});

module.exports = router;
