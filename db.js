const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'oralvis.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('Technician','Dentist')) NOT NULL
  )`);

  // Scans table
  db.run(`CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientName TEXT NOT NULL,
    patientId TEXT NOT NULL,
    scanType TEXT NOT NULL,
    region TEXT CHECK(region IN ('Frontal','Upper Arch','Lower Arch')) NOT NULL,
    imageUrl TEXT NOT NULL,
    uploadDate TEXT NOT NULL
  )`);

  // Default users
  const defaults = [
    { email: 'tech@oralvis.com', password: 'Tech@123', role: 'Technician' },
    { email: 'dentist@oralvis.com', password: 'Dentist@123', role: 'Dentist' }
  ];

  defaults.forEach(u => {
    const hash = bcrypt.hashSync(u.password, 10);
    db.run(
      `INSERT OR IGNORE INTO users (email, password, role) VALUES (?, ?, ?)`,
      [u.email, hash, u.role]
    );
  });
});

module.exports = db;
