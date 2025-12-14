const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'ocenka.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database ' + dbPath + ': ' + err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

db.serialize(() => {
  // Reviews table
  db.run(`CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fingerprint_id TEXT NOT NULL,
    ip_address TEXT,
    group_name TEXT NOT NULL,
    age INTEGER,
    interest_rating INTEGER,
    likes TEXT,
    dislikes TEXT,
    suggestions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    name TEXT,
    UNIQUE(fingerprint_id)
  )`);

  // Add name column if it doesn't exist (for existing DBs)
  db.run("ALTER TABLE reviews ADD COLUMN name TEXT", (err) => {
    // Ignore error if column already exists
  });

  // Groups table
  db.run(`CREATE TABLE IF NOT EXISTS groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  )`);

  // Seed groups (Force update to new requirements)
  db.get("SELECT count(*) as count FROM groups", (err, row) => {
      // Always clear and re-seed to ensure we have the correct groups
      db.run("DELETE FROM groups", [], (err) => {
        if (!err) {
          const stmt = db.prepare("INSERT INTO groups (name) VALUES (?)");
          const defaultGroups = ['Младшая группа', 'Средняя группа', 'Старшая группа'];
          defaultGroups.forEach(group => stmt.run(group));
          stmt.finalize();
          console.log("Seeded groups: Младшая, Средняя, Старшая.");
        }
      });
  });
});

module.exports = db;
