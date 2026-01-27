const pool = require('../db');

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // criar tabela subcategoria se não existir (suporta parent_id para níveis)
    await client.query(`
      CREATE TABLE IF NOT EXISTS subcategoria (
        id SERIAL PRIMARY KEY,
        categoria_id INTEGER NOT NULL REFERENCES categoria(id) ON DELETE CASCADE,
        parent_id INTEGER REFERENCES subcategoria(id) ON DELETE CASCADE,
        nome TEXT NOT NULL,
        descricao TEXT
      );
    `);

    // buscar todas as categorias existentes
    const r = await client.query('SELECT id, nome, descricao FROM categoria ORDER BY id');
    const rows = r.rows;

    // map to keep created top categories
    const topMap = new Map();

    for (const row of rows) {
      const parts = row.nome.split('/').map(s=>s.trim()).filter(Boolean);
      if (parts.length === 0) continue;
      const top = parts[0];
      // find top category id: prefer existing exact match in categoria table
      let topRow = rows.find(x=>x.nome === top);
      if (!topRow) {
        // insert a top-level category
        const ins = await client.query('INSERT INTO categoria (nome, descricao) VALUES ($1,$2) RETURNING id, nome', [top, null]);
        topRow = ins.rows[0];
        // also add to rows list for future lookups
        rows.push({ id: topRow.id, nome: topRow.nome, descricao: null });
      }
      const categoria_id = topRow.id;

      // if there are deeper parts, create nested subcategoria entries
      if (parts.length > 1) {
        let parentId = null;
        for (let i = 1; i < parts.length; i++) {
          const name = parts[i];
          // check if subcategoria already exists for this category and parent
          const found = await client.query('SELECT id FROM subcategoria WHERE categoria_id=$1 AND nome=$2 AND (parent_id IS NOT DISTINCT FROM $3) LIMIT 1', [categoria_id, name, parentId]);
          if (found.rows.length > 0) {
            parentId = found.rows[0].id;
            continue;
          }
          const ins = await client.query('INSERT INTO subcategoria (categoria_id, parent_id, nome, descricao) VALUES ($1,$2,$3,$4) RETURNING id', [categoria_id, parentId, name, null]);
          parentId = ins.rows[0].id;
        }
      }
    }

    await client.query('COMMIT');
    console.log('Migração concluída.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro na migração:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

migrate();
