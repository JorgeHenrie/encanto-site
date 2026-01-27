const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // adiciona coluna subcategoria_id, se ainda não existir
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'subcategoria_id'
        ) THEN
          ALTER TABLE produto
            ADD COLUMN subcategoria_id INTEGER REFERENCES subcategoria(id);
        END IF;
      END
      $$;
    `);

    await client.query('COMMIT');
    console.log('Coluna subcategoria_id garantida em produto.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao adicionar subcategoria_id em produto:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
