const pool = require('../db');

(async ()=>{
  try{
    // criar tabela de ligação produto_categoria
    await pool.query(`CREATE TABLE IF NOT EXISTS produto_categoria (
      produto_id bigint REFERENCES produto(id) ON DELETE CASCADE,
      categoria_id bigint REFERENCES categoria(id) ON DELETE CASCADE,
      PRIMARY KEY (produto_id, categoria_id)
    )`);
    console.log('produto_categoria ok');

    // inserir Lançamentos e Mais Vendidos se não existirem
    const specials = ['Lançamentos','Mais Vendidos'];
    for(const nome of specials){
      const r = await pool.query('SELECT id FROM categoria WHERE nome=$1 LIMIT 1',[nome]);
      if(r.rows.length===0){
        const ins = await pool.query('INSERT INTO categoria (nome, descricao) VALUES ($1,$2) RETURNING id',[nome,null]);
        console.log('Criado special:', nome, 'id=', ins.rows[0].id);
      } else {
        console.log('Já existe special:', nome, 'id=', r.rows[0].id);
      }
    }
    console.log('ok');
    process.exit(0);
  }catch(err){
    console.error(err);
    process.exit(1);
  }
})();
