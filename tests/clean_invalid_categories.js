const pool = require('../db');

// Apenas estas categorias devem permanecer na tabela
const CATEGORIAS_VALIDAS = [
  'Conjuntos',
  'Linha noite',
  'Calcinhas',
  'Body',
  'Acessórios',
  'Sexshop',
  'Cuidados Íntimos'
];

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cats = await client.query('SELECT id, nome FROM categoria ORDER BY id');

    for (const cat of cats.rows) {
      if (CATEGORIAS_VALIDAS.includes(cat.nome)) {
        console.log(`Mantendo categoria válida: [${cat.id}] ${cat.nome}`);
        continue;
      }

      // Verificar se existem produtos ligados a subcategorias dessa categoria
      const prodCountRes = await client.query(
        `SELECT COUNT(*) AS cnt
         FROM produto p
         JOIN subcategoria s ON s.id = p.subcategoria_id
         WHERE s.categoria_id = $1`,
        [cat.id]
      );
      const prodCount = Number(prodCountRes.rows[0].cnt || 0);

      if (prodCount > 0) {
        console.log(`NAO removida categoria [${cat.id}] ${cat.nome}: possui ${prodCount} produto(s) ligado(s). Ajuste esses produtos manualmente antes de limpar.`);
        continue;
      }

      console.log(`Removendo categoria invalida [${cat.id}] ${cat.nome} (sem produtos ligados).`);
      // Ao remover a categoria, subcategorias associadas sao removidas por ON DELETE CASCADE
      await client.query('DELETE FROM categoria WHERE id = $1', [cat.id]);
    }

    await client.query('COMMIT');
    console.log('Limpesa de categorias concluida.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao limpar categorias:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
