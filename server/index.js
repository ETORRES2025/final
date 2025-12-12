const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Get all menu items
app.get('/api/menu', (req, res) => {
  db.all("SELECT * FROM menu_items", [], (err, rows) => {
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

// Create Menu Item
app.post('/api/menu', (req, res) => {
  const { name, description, price, category, image, available } = req.body;
  db.run(`INSERT INTO menu_items (name, description, price, category, image, available) VALUES (?, ?, ?, ?, ?, ?)`,
    [name, description, price, category, image, available ? 1 : 0],
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": { id: this.lastID, ...req.body }
      });
    });
});

// Update Menu Item
app.put('/api/menu/:id', (req, res) => {
  const { name, description, price, category, image, available } = req.body;
  const updates = [];
  const params = [];

  if (name) { updates.push('name = ?'); params.push(name); }
  if (description) { updates.push('description = ?'); params.push(description); }
  if (price) { updates.push('price = ?'); params.push(price); }
  if (category) { updates.push('category = ?'); params.push(category); }
  if (image !== undefined) { updates.push('image = ?'); params.push(image); }
  if (available !== undefined) { updates.push('available = ?'); params.push(available ? 1 : 0); }

  if (updates.length === 0) {
    res.json({ message: "no changes" });
    return;
  }

  params.push(req.params.id);

  db.run(
    `UPDATE menu_items SET ${updates.join(', ')} WHERE id = ?`,
    params,
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": req.body
      });
    }
  );
});

// Delete Menu Item
app.delete('/api/menu/:id', (req, res) => {
  db.run(
    'DELETE FROM menu_items WHERE id = ?',
    req.params.id,
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({ "message": "deleted", "success": true });
    }
  );
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, row) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    if (row) {
      res.json({
        "message": "success",
        "data": { user: row.username, role: row.role }
      });
    } else {
      res.status(401).json({ "message": "Invalid credentials" });
    }
  });
});

// Create Order
app.post('/api/orders', (req, res) => {
  const { id, estado, canal, items, createdAt } = req.body;
  const itemsStr = JSON.stringify(items);
  db.run(`INSERT INTO orders (id, estado, canal, items, createdAt) VALUES (?, ?, ?, ?, ?)`,
    [id, estado, canal, itemsStr, createdAt],
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": req.body,
        "id": this.lastID
      });
    });
});

// Get Orders
app.get('/api/orders', (req, res) => {
  db.all("SELECT * FROM orders ORDER BY createdAt DESC", [], (err, rows) => {
    if (err) {
      res.status(400).json({ "error": err.message });
      return;
    }
    // Parse items JSON
    const orders = rows.map(order => ({
      ...order,
      items: order.items ? JSON.parse(order.items) : []
    }));
    res.json({
      "message": "success",
      "data": orders
    });
  });
});

// Update Order
app.put('/api/orders/:id', (req, res) => {
  const { estado, horneadoCompleto, prepCompleta } = req.body;
  db.run(
    `UPDATE orders SET estado = COALESCE(?, estado), horneadoCompleto = COALESCE(?, horneadoCompleto), prepCompleta = COALESCE(?, prepCompleta) WHERE id = ?`,
    [estado, horneadoCompleto, prepCompleta, req.params.id],
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": req.body
      });
    }
  );
});

// Delete Order
app.delete('/api/orders/:id', (req, res) => {
  db.run(
    'DELETE FROM orders WHERE id = ?',
    req.params.id,
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({ "message": "deleted", changes: this.changes });
    }
  );
});

// Update Reservation (Admin)
app.put('/api/reservations/:id', (req, res) => {
  const { date, time, guests, tableId, tableNumber, consumptionType, status, attended } = req.body;
  
  const updates = [];
  const params = [];
  
  if (date) { updates.push('date = ?'); params.push(date); }
  if (time) { updates.push('time = ?'); params.push(time); }
  if (guests) { updates.push('guests = ?'); params.push(guests); }
  if (tableId) { updates.push('tableName = ?'); params.push(tableNumber || tableId); }
  if (consumptionType) { updates.push('consumption = ?'); params.push(consumptionType); }
  if (status) { updates.push('status = ?'); params.push(status); }
  
  // Handle 'attended' logic if needed, or just ignore for now as schema might not have it.
  // But let's assume we might want to store it if we add the column. 
  // For now, let's just update the main fields.
  
  if (updates.length === 0) {
    res.json({ message: "no changes" });
    return;
  }
  
  params.push(req.params.id);
  
  db.run(
    `UPDATE reservations SET ${updates.join(', ')} WHERE id = ?`,
    params,
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": req.body
      });
    }
  );
});

// Reactivate Reservation
app.patch('/api/reservations/:id/reactivate', (req, res) => {
  db.run(
    `UPDATE reservations SET status = 'confirmed', occasion = NULL WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": { id: req.params.id, status: 'confirmed' }
      });
    }
  );
});

// Cancel Reservation
app.patch('/api/reservations/:id/cancel', (req, res) => {
  const { reason, cancelledBy } = req.body;
  db.run(
    "UPDATE reservations SET status = 'cancelled' WHERE id = ?",
    [req.params.id],
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": { id: req.params.id, status: 'cancelled' }
      });
    }
  );
});

// Delete Reservation
app.delete('/api/reservations/:id', (req, res) => {
  db.run(
    'DELETE FROM reservations WHERE id = ?',
    req.params.id,
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({ "message": "deleted", changes: this.changes });
    }
  );
});

// Create Reservation
const fs = require('fs');
app.post('/api/reservations', (req, res) => {
  const { date, time, guests, name, email, phone, occasion, tableName, zone, consumption } = req.body;
  fs.appendFileSync('debug.log', JSON.stringify(req.body) + '\n');
  db.run(`INSERT INTO reservations (date, time, guests, name, email, phone, occasion, tableName, zone, consumption) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [date, time, guests, name, email, phone, occasion, tableName, zone, consumption],
    function (err) {
      if (err) {
        res.status(400).json({ "error": err.message });
        return;
      }
      res.json({
        "message": "success",
        "data": req.body,
        "id": this.lastID
      });
    });
});

// Get Reservations
app.get('/api/reservations', (req, res) => {
  db.all("SELECT * FROM reservations ORDER BY date, time", [], (err, rows) => {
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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
