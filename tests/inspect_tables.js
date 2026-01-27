const pool = require('../db');

async function inspect(table) {
  const res = await pool.query(`SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position`, [table]);
  console.log(`\nTable: ${table}`);
  if (res.rows.length === 0) {
    console.log('  (não encontrada)');
    return;
  }
  for (const r of res.rows) {
    console.log(`  - ${r.column_name} | ${r.data_type} | nullable=${r.is_nullable}`);
  }
}

async function run() {
  const tables = ['usuario','produto','categoria','carrinho','item_carrinho','pedido','item_pedido','pagamento'];
  for (const t of tables) {
    try {
      await inspect(t);
    } catch (err) {
      console.error('Erro inspecionando', t, err.message);
    }
  }
  process.exit(0);
}

run();
