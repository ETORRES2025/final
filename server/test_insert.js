const db = require('./db');

setTimeout(() => {
  console.log("Running insert test...");
  db.run(`INSERT INTO reservations (name, tableName, zone, consumption) VALUES (?, ?, ?, ?)`,
    ['Direct Insert', 'Table Direct', 'Zone Direct', 'Consumption Direct'],
    function (err) {
      if (err) {
        console.error("Insert error:", err);
      } else {
        console.log("Inserted ID:", this.lastID);
      }
    });
}, 1000); // Wait for DB init
