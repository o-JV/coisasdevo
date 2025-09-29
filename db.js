// db.js
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root", // ajuste para seu usuário
  password: "", // ajuste se tiver senha
  database: "coisas_de_vo",
});

module.exports = pool;
