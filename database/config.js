const sqlite3 = require("sqlite3").verbose()
const path = require("path")

const dbPath = path.join(__dirname, "..", "bookingmap.db")

async function getConnection() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error("❌ Error conectando a la base de datos SQLite:", err)
        reject(err)
      } else {
        console.log("✅ Conectado a la base de datos SQLite")
        resolve(db)
      }
    })
  })
}

module.exports = { getConnection }
