// Script para inspecionar como os produtos estão ligados a subcategorias e categorias
require('dotenv').config();
const pool = require('../db');

async function main() {
  try {
    const sql = `
      SELECT
        p.id,
        p.nome,
        p.subcategoria_id,
        s.nome AS subcategoria_nome,
        c.id   AS categoria_id,
        c.nome AS categoria_nome
      FROM produto p
      LEFT JOIN subcategoria s ON s.id = p.subcategoria_id
      LEFT JOIN categoria c    ON c.id = s.categoria_id
      ORDER BY c.nome, s.nome, p.id
      LIMIT 50;
    `;
    const r = await pool.query(sql);
    console.table(r.rows);
  } catch (err) {
    console.error('Erro ao inspecionar produtos/categorias:', err.message);
  } finally {
    await pool.end();
  }
}

main();
