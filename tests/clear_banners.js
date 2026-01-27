const pool = require('../db');

async function main() {
  try {
    const res = await pool.query('DELETE FROM banner');
    console.log(`Registros apagados da tabela banner: ${res.rowCount}`);
  } catch (err) {
    console.error('Erro ao apagar banners:', err.message);
  } finally {
    await pool.end();
  }
}

main();
