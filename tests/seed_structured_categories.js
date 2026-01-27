const pool = require('../db');

const categories = [
  { name: 'Conjuntos', subs: ['Com bojo', 'Sem bojo'] },
  { name: 'Linha noite', subs: [
    { name: 'Camisolas', subs: ['Com bojo', 'Sem bojo'] },
    'Robe',
    'Baby doll e pijamas'
  ]},
  { name: 'Calcinhas' },
  { name: 'Body' },
  { name: 'Acessórios' },
  { name: 'Sexshop', subs: ['Cosméticos eróticos', 'Sado e fetiche', 'Vibradores e masturbadores', 'Anal', 'Acessórios'] },
  { name: 'Cuidados Íntimos' }
];

async function ensureCategory(client, name, descricao=null) {
  const r = await client.query('SELECT id FROM categoria WHERE nome = $1 LIMIT 1', [name]);
  if (r.rows.length) return r.rows[0].id;
  const ins = await client.query('INSERT INTO categoria (nome, descricao) VALUES ($1,$2) RETURNING id', [name, descricao]);
  return ins.rows[0].id;
}

async function ensureSubcategoria(client, categoria_id, name, parent_id=null, descricao=null) {
  const r = await client.query('SELECT id FROM subcategoria WHERE categoria_id=$1 AND nome=$2 AND (parent_id IS NOT DISTINCT FROM $3) LIMIT 1', [categoria_id, name, parent_id]);
  if (r.rows.length) return r.rows[0].id;
  const ins = await client.query('INSERT INTO subcategoria (categoria_id, parent_id, nome, descricao) VALUES ($1,$2,$3,$4) RETURNING id', [categoria_id, parent_id, name, descricao]);
  return ins.rows[0].id;
}

async function run() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const c of categories) {
      const catId = await ensureCategory(client, c.name);
      if (c.subs) {
        for (const s of c.subs) {
          if (typeof s === 'string') {
            await ensureSubcategoria(client, catId, s, null);
          } else if (typeof s === 'object') {
            // parent subcategoria with children
            const parentId = await ensureSubcategoria(client, catId, s.name, null);
            if (s.subs) {
              for (const ch of s.subs) {
                await ensureSubcategoria(client, catId, ch, parentId);
              }
            }
          }
        }
      }
    }
    await client.query('COMMIT');
    console.log('Categorias estruturadas garantidas com sucesso.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erro ao garantir categorias:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
