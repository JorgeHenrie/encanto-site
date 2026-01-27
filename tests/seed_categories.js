const pool = require('../db');

const categories = [
  'Conjuntos',
  'Conjuntos/Com bojo',
  'Conjuntos/Sem bojo',

  'Linha noite',
  'Linha noite/Camisolas',
  'Linha noite/Camisolas/Com bojo',
  'Linha noite/Camisolas/Sem bojo',
  'Linha noite/Robe',
  'Linha noite/Baby doll e pijamas',

  'Calcinhas',
  'Body',
  'Acessórios',

  'Sexshop',
  'Sexshop/Cosméticos eróticos',
  'Sexshop/Sado e fetiche',
  'Sexshop/Vibradores e masturbadores',
  'Sexshop/Anal',
  'Sexshop/Acessórios',

  'Cuidados Íntimos'
];

(async () => {
  try {
    for (const nome of categories) {
      const res = await pool.query('SELECT id FROM categoria WHERE nome = $1 LIMIT 1', [nome]);
      if (res.rows.length > 0) {
        console.log('Já existe:', nome);
        continue;
      }
      const ins = await pool.query('INSERT INTO categoria (nome, descricao) VALUES ($1, $2) RETURNING id', [nome, null]);
      console.log('Criado:', nome, 'id=', ins.rows[0].id);
    }
    console.log('Seed finalizado');
    process.exit(0);
  } catch (err) {
    console.error('Erro:', err.message);
    process.exit(1);
  }
})();
