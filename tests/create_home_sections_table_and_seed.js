const pool = require('../db');

async function run(){
  try{
    await pool.query(`CREATE TABLE IF NOT EXISTS home_section_item (
      id SERIAL PRIMARY KEY,
      secao TEXT NOT NULL,
      titulo TEXT,
      subtitulo TEXT,
      descricao TEXT,
      imagem_url TEXT,
      link_url TEXT,
      ordem INTEGER DEFAULT 1,
      ativo BOOLEAN DEFAULT TRUE
    )`);

    const res = await pool.query('SELECT COUNT(*)::int AS total FROM home_section_item');
    if (res.rows[0].total === 0){
      const instagramLink = 'https://www.instagram.com/lojaencanto.modaintima1?igsh=cXhibW0zdTJpOXQw';
      await pool.query(`
        INSERT INTO home_section_item (secao, titulo, imagem_url, link_url, ordem) VALUES
        ('instagram', NULL, '/assets/images/mirella/insta1.jpg', $1, 1),
        ('instagram', NULL, '/assets/images/mirella/insta2.jpg', $1, 2),
        ('instagram', NULL, '/assets/images/mirella/insta3.jpg', $1, 3),
        ('instagram', NULL, '/assets/images/mirella/insta4.jpg', $1, 4),
        ('instagram', NULL, '/assets/images/mirella/insta5.jpg', $1, 5),
        ('instagram', NULL, '/assets/images/mirella/insta6.jpg', $1, 6),
        ('instagram', NULL, '/assets/images/mirella/insta7.jpg', $1, 7);
      `, [instagramLink]);

      await pool.query(`
        INSERT INTO home_section_item (secao, titulo, imagem_url, ordem) VALUES
        ('novidades', NULL, '/assets/images/novidade1.jpg', 1),
        ('novidades', NULL, '/assets/images/novidade2.jpg', 2),
        ('novidades', NULL, '/assets/images/novidade3.jpg', 3),
        ('novidades', NULL, '/assets/images/novidade4.jpg', 4),
        ('novidades', NULL, '/assets/images/novidade5.jpg', 5),
        ('novidades', NULL, '/assets/images/novidade6.jpg', 6),
        ('novidades', NULL, '/assets/images/novidade7.jpg', 7),
        ('novidades', NULL, '/assets/images/novidade8.jpg', 8);
      `);

      await pool.query(`
        INSERT INTO home_section_item (secao, titulo, imagem_url, ordem) VALUES
        ('colecoes', 'Mais Vendidos', '/assets/images/colecao1.jpg', 1),
        ('colecoes', 'Linha Noite', '/assets/images/colecao2.jpg', 2),
        ('colecoes', 'Sexyshop', '/assets/images/colecao3.jpg', 3),
        ('colecoes', 'Vibradores', '/assets/images/colecao4.jpg', 4);
      `);

      await pool.query(`
        INSERT INTO home_section_item (secao, titulo, descricao, imagem_url, ordem) VALUES
        ('encantos', 'Conjunto Rendado', 'R$ 129,90', '/assets/images/lingerie1.jpg', 1),
        ('encantos', 'Encanto Luxo', 'R$ 149,90', '/assets/images/lingerie2.jpg', 2),
        ('encantos', 'Noite Especial', 'R$ 139,90', '/assets/images/lingerie3.jpg', 3),
        ('encantos', 'Delicata Day', 'R$ 119,90', '/assets/images/lingerie4.jpg', 4);
      `);
    }

    console.log('Tabela home_section_item criada/seedada com sucesso.');
  }catch(err){
    console.error('Erro ao criar/seedar home_section_item:', err);
  }finally{
    await pool.end();
  }
}

run();
