const fs = require("fs");
const readline = require("readline");
const mysql = require("mysql2/promise");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question(
  "Paste your Railway MYSQL_PUBLIC_URL, then press Enter:\n",
  async (publicUrl) => {
    let connection;

    try {
      const parsedUrl = new URL(publicUrl.trim());

      connection = await mysql.createConnection({
        host: parsedUrl.hostname,
        port: Number(parsedUrl.port || 3306),
        user: decodeURIComponent(parsedUrl.username),
        password: decodeURIComponent(parsedUrl.password),
        database: parsedUrl.pathname.replace(/^\//, ""),
        multipleStatements: true,
      });

      const sqlFilePath = "C:\\finalproject\\reallebse_db.sql";
      const sql = fs.readFileSync(sqlFilePath, "utf8");

      await connection.query(sql);

      console.log("\nDatabase imported successfully.");
      console.log("You can now test /api/db-test again.");
    } catch (error) {
      console.error("\nDatabase import failed.");
      console.error(error.message);
    } finally {
      if (connection) {
        await connection.end();
      }

      rl.close();
    }
  }
);