const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'restaurant.db');
const db = new sqlite3.Database(dbPath);

db.all("PRAGMA table_info(reservations)", [], (err, rows) => {
  if (err) {
    throw err;
  }
  console.log(rows);
});
