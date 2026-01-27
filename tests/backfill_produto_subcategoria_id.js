const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // para cada categoria, garantir uma subcategoria "Geral" e atribuir aos produtos sem subcategoria
    const cats = await client.query('SELECT id, nome FROM categoria ORDER BY id');

    for (const cat of cats.rows) {
      // garantir uma subcategoria padrão para esta categoria
      const subRes = await client.query(
        'SELECT id FROM subcategoria WHERE categoria_id = $1 ORDER BY id LIMIT 1',
        [cat.id]
      );
      let subId;
      if (subRes.rows.length > 0) {
        subId = subRes.rows[0].id;
      } else {
        const ins = await client.query(
          'INSERT INTO subcategoria (categoria_id, parent_id, nome, descricao) VALUES ($1,$2,$3,$4) RETURNING id',
          [cat.id, null, 'Geral', `Subcategoria padrão para categoria ${cat.nome}`]
        );
        subId = ins.rows[0].id;
      }

      // atualizar produtos desta categoria que ainda não têm subcategoria_id
      await client.query(
        'UPDATE produto SET subcategoria_id = $1 WHERE categoria_id = $2 AND (subcategoria_id IS NULL)',
        [subId, cat.id]
      );
    }

    await client.query('COMMIT');
    console.log('backfill_produto_subcategoria_id concluído.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao popular subcategoria_id em produto:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
