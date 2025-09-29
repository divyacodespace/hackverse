const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const { initializeSupabase } = require('./database/init-supabase');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const marksRoutes = require('./routes/marks');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, '../frontend/build')));

// initialize Supabase DB (safe to call multiple times)
initializeSupabase().catch(console.error);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/marks', marksRoutes);

// API routes
app.get('/api', (req, res) => res.json({ message: 'Institute Report Backend is running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server started on', PORT));
