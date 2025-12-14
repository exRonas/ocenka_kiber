const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// Middleware to get IP
const getIp = (req) => {
  return req.headers['x-forwarded-for'] || req.socket.remoteAddress;
};

// --- Public API ---

// Get all groups
app.get('/api/groups', (req, res) => {
  db.all("SELECT * FROM groups", [], (err, rows) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json({
      "message": "success",
      "data": rows
    });
  });
});

// Get review by fingerprint
app.get('/api/review/:fingerprintId', (req, res) => {
  const fingerprintId = req.params.fingerprintId;
  const sql = "SELECT * FROM reviews WHERE fingerprint_id = ?";
  db.get(sql, [fingerprintId], (err, row) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    res.json({
      "message": "success",
      "data": row
    });
  });
});

// Create review
app.post('/api/review', (req, res) => {
  const { fingerprint_id, group_name, age, interest_rating, likes, dislikes, suggestions, name } = req.body;
  const ip_address = getIp(req);

  if (!fingerprint_id || !group_name || !age || !interest_rating) {
    res.status(400).json({ "error": "Missing required fields" });
    return;
  }

  const sql = `INSERT INTO reviews (fingerprint_id, ip_address, group_name, age, interest_rating, likes, dislikes, suggestions, name) VALUES (?,?,?,?,?,?,?,?,?)`;
  const params = [fingerprint_id, ip_address, group_name, age, interest_rating, likes, dislikes, suggestions, name];

  db.run(sql, params, function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
         res.status(409).json({ "error": "Review already exists for this device." });
      } else {
         res.status(400).json({ "error": err.message });
      }
      return;
    }
    res.json({
      "message": "success",
      "data": { id: this.lastID, ...req.body },
      "id": this.lastID
    });
  });
});

// Update review
app.put('/api/review/:id', (req, res) => {
  const { group_name, age, interest_rating, likes, dislikes, suggestions, fingerprint_id, name } = req.body;
  const id = req.params.id;

  // Security check: ensure the fingerprint matches the review owner
  // In a real app, we'd verify this more strictly, but here we trust the client sends the correct fingerprint for the ID lookup
  // Better: Check if the review with this ID has this fingerprint
  
  db.get("SELECT fingerprint_id FROM reviews WHERE id = ?", [id], (err, row) => {
      if (err || !row) {
          res.status(404).json({"error": "Review not found"});
          return;
      }
      if (row.fingerprint_id !== fingerprint_id) {
          res.status(403).json({"error": "Unauthorized"});
          return;
      }

      const sql = `UPDATE reviews SET group_name = ?, age = ?, interest_rating = ?, likes = ?, dislikes = ?, suggestions = ?, name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      const params = [group_name, age, interest_rating, likes, dislikes, suggestions, name, id];

      db.run(sql, params, function(err) {
        if (err) {
          res.status(400).json({ "error": err.message });
          return;
        }
        res.json({
          "message": "success",
          "data": req.body,
          "changes": this.changes
        });
      });
  });
});

// Delete review
app.delete('/api/review/:id', (req, res) => {
    const id = req.params.id;
    const fingerprint_id = req.query.fingerprint_id; // Pass fingerprint in query for verification

    db.get("SELECT fingerprint_id FROM reviews WHERE id = ?", [id], (err, row) => {
        if (err || !row) {
            res.status(404).json({"error": "Review not found"});
            return;
        }
        if (row.fingerprint_id !== fingerprint_id) {
            res.status(403).json({"error": "Unauthorized"});
            return;
        }

        db.run("DELETE FROM reviews WHERE id = ?", id, function (err) {
            if (err) {
                res.status(400).json({ "error": err.message });
                return;
            }
            res.json({ "message": "deleted", changes: this.changes });
        });
    });
});

// --- Admin API ---

// Admin Login (Simple hardcoded check)
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    // TODO: Move to env variable
    if (password === 'admin123') { 
        res.json({ "message": "success", "token": "admin-token-secret" });
    } else {
        res.status(401).json({ "error": "Invalid password" });
    }
});

// Get all reviews (Protected)
app.get('/api/admin/reviews', (req, res) => {
    const authHeader = req.headers['authorization'];
    if (authHeader !== 'Bearer admin-token-secret') {
        res.status(401).json({ "error": "Unauthorized" });
        return;
    }

    const { group, minAge, maxAge } = req.query;
    let sql = "SELECT * FROM reviews WHERE 1=1";
    let params = [];

    if (group) {
        sql += " AND group_name = ?";
        params.push(group);
    }
    if (minAge) {
        sql += " AND age >= ?";
        params.push(minAge);
    }
    if (maxAge) {
        sql += " AND age <= ?";
        params.push(maxAge);
    }

    sql += " ORDER BY created_at DESC";

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// Delete review (Admin)
app.delete('/api/admin/review/:id', (req, res) => {
    const authHeader = req.headers['authorization'];
    if (authHeader !== 'Bearer admin-token-secret') {
        res.status(401).json({ "error": "Unauthorized" });
        return;
    }
    const id = req.params.id;
    db.run("DELETE FROM reviews WHERE id = ?", id, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({ "message": "deleted", changes: this.changes });
    });
});

// --- Static Files (Production) ---

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
