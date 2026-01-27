// Cria uma VIEW para listar todos os produtos da categoria com id = 14
require('dotenv').config();
const pool = require('../db');

async function main() {
  try {
    const sql = `
      CREATE OR REPLACE VIEW vw_produtos_categoria_14 AS
      SELECT
        p.id,
        p.nome,
        p.descricao,
        p.preco,
        p.estoque,
        p.ativo,
        p.tamanho,
        p.imagem_url,
        p.subcategoria_id,
        s.nome AS subcategoria_nome,
        c.id   AS categoria_id,
        c.nome AS categoria_nome
      FROM produto p
      LEFT JOIN subcategoria s ON s.id = p.subcategoria_id
      LEFT JOIN categoria    c ON c.id = s.categoria_id
      WHERE c.id = 14;
    `;

    await pool.query(sql);
    console.log('VIEW vw_produtos_categoria_14 criada/atualizada com sucesso.');
  } catch (err) {
    console.error('Erro ao criar VIEW vw_produtos_categoria_14:', err.message);
  } finally {
    await pool.end();
  }
}

main();
