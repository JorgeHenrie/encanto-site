// Cria tabela banner e insere banners iniciais iguais aos da home
require('dotenv').config();
const pool = require('../db');

async function main() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS banner (
        id SERIAL PRIMARY KEY,
        titulo_pequeno TEXT NOT NULL,
        titulo_grande TEXT NOT NULL,
        texto_botao TEXT NOT NULL,
        link_botao TEXT NOT NULL DEFAULT '#',
        imagem_url TEXT NOT NULL,
        ordem INTEGER NOT NULL DEFAULT 1,
        ativo BOOLEAN NOT NULL DEFAULT true
      );
    `);

    const check = await pool.query('SELECT COUNT(*) AS total FROM banner');
    const total = Number(check.rows[0].total || 0);
    if (total === 0) {
      await pool.query(`
        INSERT INTO banner (titulo_pequeno, titulo_grande, texto_botao, link_botao, imagem_url, ordem, ativo)
        VALUES
          ('Valentine''s', 'In Bali', 'CONFIRA', '#', '/assets/images/banner1.jpg', 1, true),
          ('Nova', 'Coleção', 'VER AGORA', '#', '/assets/images/banner2.jpg', 2, true),
          ('Promoções', 'Imperdíveis', 'APROVEITE', '#', '/assets/images/banner3.jpg', 3, true);
      `);
      console.log('Tabela banner criada e registros iniciais inseridos.');
    } else {
      console.log('Tabela banner já possui registros, nenhum seed necessário.');
    }
  } catch (err) {
    console.error('Erro ao criar/seed tabela banner:', err.message);
  } finally {
    await pool.end();
  }
}

main();
