const express = require('express');
const router = express.Router();
const db = require('../db');
const { authRequired, permit } = require('../middleware/auth');

// staff creates marks for a student
router.post('/', authRequired, permit('staff','hod','principal'), (req, res) => {
  const { student_id, subject, cat1, cat2, assignment, semester } = req.body;
  if (!student_id || !subject) return res.status(400).json({ message: 'student_id and subject required' });
  const internal_total = [cat1||0, cat2||0, assignment||0].reduce((a,b)=>a+b,0);
  try {
    const stmt = db.prepare('INSERT INTO marks (student_id, subject, cat1, cat2, assignment, internal_total, semester, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    const info = stmt.run(student_id, subject, cat1, cat2, assignment, internal_total, semester||1, req.user.id);
    res.json({ id: info.lastInsertRowid, internal_total });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// get marks for a student (student, staff, hod, principal, parent)
router.get('/student/:id', authRequired, (req, res) => {
  const sid = req.params.id;
  const marks = db.prepare('SELECT * FROM marks WHERE student_id = ?').all(sid);
  res.json(marks);
});

module.exports = router;
