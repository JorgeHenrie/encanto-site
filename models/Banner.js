const pool = require('../db');

class Banner {
  constructor({ id = null, titulo_pequeno = '', titulo_grande = '', texto_botao = '', link_botao = '#', imagem_url = '', ordem = 1, ativo = true } = {}) {
    this.id = id;
    this.titulo_pequeno = titulo_pequeno;
    this.titulo_grande = titulo_grande;
    this.texto_botao = texto_botao;
    this.link_botao = link_botao;
    this.imagem_url = imagem_url;
    this.ordem = ordem;
    this.ativo = ativo;
  }

  static async listarAtivos() {
    const res = await pool.query('SELECT * FROM banner WHERE ativo = true ORDER BY ordem, id');
    return res.rows.map(r => new Banner(r));
  }

  static async listarTodos() {
    const res = await pool.query('SELECT * FROM banner ORDER BY ordem, id');
    return res.rows.map(r => new Banner(r));
  }

  static async findById(id) {
    const res = await pool.query('SELECT * FROM banner WHERE id = $1', [id]);
    if (!res.rows[0]) return null;
    return new Banner(res.rows[0]);
  }

  async salvar() {
    if (this.id) return this.atualizar();
    const q = `INSERT INTO banner (titulo_pequeno, titulo_grande, texto_botao, link_botao, imagem_url, ordem, ativo)
               VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`;
    const values = [
      this.titulo_pequeno,
      this.titulo_grande,
      this.texto_botao,
      this.link_botao,
      this.imagem_url,
      this.ordem,
      this.ativo,
    ];
    const res = await pool.query(q, values);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async atualizar(changes = {}) {
    Object.assign(this, changes);
    if (!this.id) throw new Error('Banner sem id');
    const q = `UPDATE banner SET titulo_pequeno=$1, titulo_grande=$2, texto_botao=$3, link_botao=$4, imagem_url=$5, ordem=$6, ativo=$7
               WHERE id=$8 RETURNING *`;
    const values = [
      this.titulo_pequeno,
      this.titulo_grande,
      this.texto_botao,
      this.link_botao,
      this.imagem_url,
      this.ordem,
      this.ativo,
      this.id,
    ];
    const res = await pool.query(q, values);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async desativar() {
    if (!this.id) throw new Error('Banner sem id');
    const res = await pool.query('UPDATE banner SET ativo = false WHERE id = $1 RETURNING *', [this.id]);
    Object.assign(this, res.rows[0]);
    return this;
  }
}

module.exports = Banner;
