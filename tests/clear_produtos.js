const pool = require('../db');

async function main() {
  try {
    const res = await pool.query('DELETE FROM produto');
    console.log(`Registros apagados da tabela produto: ${res.rowCount}`);
  } catch (err) {
    console.error('Erro ao apagar produtos:', err.message);
  } finally {
    await pool.end();
  }
}

main();
