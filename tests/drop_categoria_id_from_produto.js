const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // só remove a coluna se ela existir e se não houver subcategoria_id nulo
    const nullCheck = await client.query('SELECT COUNT(*) AS cnt FROM produto WHERE subcategoria_id IS NULL');
    const nullCount = Number(nullCheck.rows[0].cnt || 0);
    if (nullCount > 0) {
      throw new Error(`Ainda existem ${nullCount} produtos com subcategoria_id NULL. Faça o backfill antes de remover categoria_id.`);
    }

    await client.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1
          FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'categoria_id'
        ) THEN
          ALTER TABLE produto
            DROP COLUMN categoria_id;
        END IF;
      END
      $$;
    `);

    await client.query('COMMIT');
    console.log('Coluna categoria_id removida de produto (se existia).');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao remover categoria_id de produto:', err.message || err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
