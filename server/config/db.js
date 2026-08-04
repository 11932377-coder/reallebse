require("dotenv").config();

const mysql = require("mysql2/promise");

const db = mysql.createPool({
  // Railway values when hosted, localhost values when running on your laptop
  host: process.env.MYSQLHOST || "localhost",
  port: Number(process.env.MYSQLPORT) || 3306,
  user: process.env.MYSQLUSER || "root",
  password: process.env.MYSQLPASSWORD || "",
  database: process.env.MYSQLDATABASE || "reallebse_db",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = db;