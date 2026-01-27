const pool = require('../db');

class SocialLink {
  constructor({ id = null, nome, label, url, icone = null, ordem = 1, ativo = true } = {}) {
    this.id = id;
    this.nome = nome;
    this.label = label;
    this.url = url;
    this.icone = icone;
    this.ordem = ordem;
    this.ativo = ativo;
  }

  async salvar() {
    const res = await pool.query(
      'INSERT INTO social_link (nome, label, url, icone, ordem, ativo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [this.nome, this.label, this.url, this.icone, this.ordem, this.ativo]
    );
    Object.assign(this, res.rows[0]);
    return this;
  }

  async atualizar(changes = {}) {
    Object.assign(this, changes);
    if (!this.id) throw new Error('SocialLink sem id');
    const res = await pool.query(
      'UPDATE social_link SET nome=$1, label=$2, url=$3, icone=$4, ordem=$5, ativo=$6 WHERE id=$7 RETURNING *',
      [this.nome, this.label, this.url, this.icone, this.ordem, this.ativo, this.id]
    );
    Object.assign(this, res.rows[0]);
    return this;
  }

  static async listarAtivos() {
    const res = await pool.query('SELECT * FROM social_link WHERE ativo = true ORDER BY ordem, id');
    return res.rows.map(r => new SocialLink(r));
  }

  static async listarTodos() {
    const res = await pool.query('SELECT * FROM social_link ORDER BY ordem, id');
    return res.rows.map(r => new SocialLink(r));
  }

  static async findById(id) {
    const res = await pool.query('SELECT * FROM social_link WHERE id = $1', [id]);
    if (!res.rows[0]) return null;
    return new SocialLink(res.rows[0]);
  }
}

module.exports = SocialLink;
