// __tests__/pratosDB.test.js
const pool = require("../db.js");

afterAll(async () => {
  await pool.end();
});

test("busca todos os pratos", async () => {
  const [rows] = await pool.query("SELECT * FROM pratos");
  expect(rows.length).toBeGreaterThan(0);
});

test("verifica se existe Feijoada Completa", async () => {
  const [rows] = await pool.query("SELECT * FROM pratos WHERE name = ?", ["Feijoada Completa"]);
  expect(rows[0].price).toBe(42.9);
});

test("retorna null para prato inexistente", async () => {
  const [rows] = await pool.query("SELECT * FROM pratos WHERE name = ?", ["Prato Inexistente"]);
  expect(rows.length).toBe(0);
});

test("quantidade de Baião de Dois deve ser 100", async () => {
  const [rows] = await pool.query("SELECT quantity FROM pratos WHERE name = ?", ["Baião de Dois"]);
  expect(rows[0].quantity).toBe(100);
});

test("cuscuz deve ter descrição preenchida", async () => {
  const [rows] = await pool.query("SELECT description FROM pratos WHERE name = ?", ["Cuscuz"]);
  expect(rows[0].description).toMatch(/Cuscuz/);
});
