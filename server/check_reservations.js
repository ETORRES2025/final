const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'restaurant_v2.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
    return;
  }
});

db.all("SELECT * FROM reservations ORDER BY id DESC", [], (err, rows) => {
  if (err) {
    throw err;
  }
  console.log("Reservations found:", rows.length);
  rows.forEach((row) => {
    console.log(`ID: ${row.id} | Name: ${row.name} | Date: ${row.date} | Time: ${row.time} | Guests: ${row.guests} | Table: ${row.tableName} | Zone: ${row.zone} | Consumption: ${row.consumption}`);
  });
});
