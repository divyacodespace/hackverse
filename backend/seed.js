// seeds a principal user (only run once or when starting fresh)
const bcrypt = require('bcrypt');
const db = require('./db');
const init = require('./init-db');
require('dotenv').config();

async function seed() {
  init();

  const email = process.env.SEED_PRINCIPAL_EMAIL || 'principal@example.com';
  const password = process.env.SEED_PRINCIPAL_PASSWORD || 'password123';
  const name = process.env.SEED_PRINCIPAL_NAME || 'Principal';

  const hashed = await bcrypt.hash(password, 10);

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) {
    console.log('Principal already exists:', email);
    return;
  }

  const stmt = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
  const info = stmt.run(name, email, hashed, 'principal');
  console.log('Seeded principal:', email, 'password:', password);
}

seed().catch(console.error);
