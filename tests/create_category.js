const pool = require('../db');

async function run() {
  try {
    const res = await pool.query("INSERT INTO categoria (nome, descricao, ativa) VALUES ($1,$2,$3) RETURNING id", ['auto-cat', 'desc', true]);
    console.log('created categoria id=', res.rows[0].id);
  } catch (err) {
    console.error('err creating categoria:', err.message);
  } finally {
    process.exit(0);
  }
}

run();
