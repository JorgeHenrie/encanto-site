const pool = require('../db');

async function main(){
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`
      CREATE TABLE IF NOT EXISTS social_link (
        id SERIAL PRIMARY KEY,
        nome TEXT NOT NULL,
        label TEXT NOT NULL,
        url TEXT NOT NULL,
        icone TEXT,
        ordem INTEGER NOT NULL DEFAULT 1,
        ativo BOOLEAN NOT NULL DEFAULT TRUE
      );
    `);

    // verifica se já existe instagram
    const existing = await client.query("SELECT id FROM social_link WHERE nome = 'instagram' LIMIT 1");
    if (existing.rows.length === 0) {
      await client.query(
        'INSERT INTO social_link (nome, label, url, icone, ordem, ativo) VALUES ($1,$2,$3,$4,$5,$6)',
        [
          'instagram',
          '@lojaencantomodaintima1',
          'https://www.instagram.com/lojaencanto.modaintima1?igsh=cXhibW0zdTJpOXQw',
          'instagram',
          1,
          true
        ]
      );
    }

    await client.query('COMMIT');
    console.log('Tabela social_link criada/atualizada e seed aplicada.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao criar tabela social_link:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

main();
