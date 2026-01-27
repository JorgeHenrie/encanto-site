const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'imagem_url'
        ) THEN
          ALTER TABLE produto
            ADD COLUMN imagem_url TEXT;
        END IF;
      END
      $$;
    `);

    await client.query('COMMIT');
    console.log('Coluna imagem_url garantida em produto.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao adicionar imagem_url em produto:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
