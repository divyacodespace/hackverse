const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'secretdevkey';

// login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email + password required' });

    // Get user with department info
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select(`
        id, name, email, password_hash, role, department_id,
        departments(name, code)
      `)
      .eq('email', email)
      .single();

    if (error || !user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ 
      id: user.id, 
      role: user.role, 
      name: user.name, 
      email: user.email 
    }, JWT_SECRET, { expiresIn: '8h' });

    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        department: user.departments?.name
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// register (Principal can create users via admin routes; this endpoint allows self-register for non-privileged roles if you want)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department_id } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ message: 'Missing fields' });

    // Check if user exists
    const { data: exists } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (exists) return res.status(400).json({ message: 'Email exists' });

    const hashed = await bcrypt.hash(password, 10);
    
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert({
        name,
        email,
        password_hash: hashed,
        role,
        department_id: department_id || null
      })
      .select()
      .single();

    if (error) {
      console.error('Registration error:', error);
      return res.status(500).json({ message: 'Registration failed' });
    }

    res.json({ id: user.id, name, email, role });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
