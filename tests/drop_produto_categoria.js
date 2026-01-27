const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DROP TABLE IF EXISTS produto_categoria CASCADE');
    await client.query("DELETE FROM categoria WHERE nome IN ('Lançamentos','Mais Vendidos') RETURNING id, nome");
    await client.query('COMMIT');
    console.log('produto_categoria dropped (if existed) and special categories deleted if present.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro:', err.message || err);
    process.exit(1);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
