const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // adicionar colunas relacionadas à planilha, se ainda não existirem
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'tamanho'
        ) THEN
          ALTER TABLE produto ADD COLUMN tamanho TEXT;
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'preco_atacado'
        ) THEN
          ALTER TABLE produto ADD COLUMN preco_atacado NUMERIC(10,2);
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'custo_adicional'
        ) THEN
          ALTER TABLE produto ADD COLUMN custo_adicional NUMERIC(10,2);
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'juros'
        ) THEN
          ALTER TABLE produto ADD COLUMN juros NUMERIC(10,2);
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'custo_fixo'
        ) THEN
          ALTER TABLE produto ADD COLUMN custo_fixo NUMERIC(10,2);
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'custo_total'
        ) THEN
          ALTER TABLE produto ADD COLUMN custo_total NUMERIC(10,2);
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'produto' AND column_name = 'margem'
        ) THEN
          ALTER TABLE produto ADD COLUMN margem NUMERIC(5,2);
        END IF;
      END
      $$;
    `);

    await client.query('COMMIT');
    console.log('Colunas financeiras garantidas em produto.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao adicionar colunas financeiras em produto:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
