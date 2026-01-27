const pool = require('../db');

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const catRes = await client.query("SELECT id FROM categoria WHERE nome = 'auto-cat' LIMIT 1");
    if (catRes.rows.length === 0) {
      console.log("Categoria 'auto-cat' não encontrada. Nada a fazer.");
      await client.query('COMMIT');
      return;
    }

    const catId = catRes.rows[0].id;

    // Contar produtos ligados a essa categoria via subcategoria
    const prodCountRes = await client.query(
      `SELECT COUNT(*) AS cnt
       FROM produto p
       JOIN subcategoria s ON s.id = p.subcategoria_id
       WHERE s.categoria_id = $1`,
      [catId]
    );
    const prodCount = Number(prodCountRes.rows[0].cnt || 0);
    console.log(`Encontrados ${prodCount} produto(s) ligados à categoria auto-cat (id=${catId}).`);

    // Apagar itens de pedido que referenciam produtos dessa categoria
    await client.query(
      `DELETE FROM item_pedido
       WHERE produto_id IN (
         SELECT p.id
         FROM produto p
         JOIN subcategoria s ON s.id = p.subcategoria_id
         WHERE s.categoria_id = $1
       )`,
      [catId]
    );

    // Remover pagamentos ligados a pedidos que ficaram sem itens
    await client.query(
      `DELETE FROM pagamento
       WHERE pedido_id IN (
         SELECT p.id
         FROM pedido p
         LEFT JOIN item_pedido ip ON ip.pedido_id = p.id
         WHERE ip.id IS NULL
       )`
    );

    // Remover pedidos que ficaram sem itens
    await client.query(
      `DELETE FROM pedido
       WHERE id IN (
         SELECT p.id
         FROM pedido p
         LEFT JOIN item_pedido ip ON ip.pedido_id = p.id
         WHERE ip.id IS NULL
       )`
    );

    // Apagar produtos ligados a essa categoria (não fazem parte do projeto)
    await client.query(
      `DELETE FROM produto
       WHERE id IN (
         SELECT p.id
         FROM produto p
         JOIN subcategoria s ON s.id = p.subcategoria_id
         WHERE s.categoria_id = $1
       )`,
      [catId]
    );

    // Apagar a categoria; subcategorias devem ser removidas por ON DELETE CASCADE
    await client.query('DELETE FROM categoria WHERE id = $1', [catId]);

    await client.query('COMMIT');
    console.log("Categoria 'auto-cat' e produtos ligados removidos com sucesso.");
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao remover categoria auto-cat:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
