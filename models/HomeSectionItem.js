const pool = require('../db');

class HomeSectionItem {
  constructor({
    id = null,
    secao = '',
    titulo = '',
    subtitulo = '',
    descricao = '',
    imagem_url = '',
    link_url = '',
    ordem = 1,
    ativo = true
  } = {}) {
    this.id = id;
    this.secao = secao;
    this.titulo = titulo;
    this.subtitulo = subtitulo;
    this.descricao = descricao;
    this.imagem_url = imagem_url;
    this.link_url = link_url;
    this.ordem = ordem;
    this.ativo = ativo;
  }

  static async listarPorSecao(secao, { incluirInativos = false } = {}) {
    const params = [secao];
    let where = 'secao = $1';
    if (!incluirInativos) {
      params.push(true);
      where += ' AND ativo = $2';
    }
    const res = await pool.query(
      `SELECT * FROM home_section_item WHERE ${where} ORDER BY ordem, id`,
      params
    );
    return res.rows.map(r => new HomeSectionItem(r));
  }

  static async listarTodas({ incluirInativos = false } = {}) {
    const params = [];
    let where = '1=1';
    if (!incluirInativos) {
      params.push(true);
      where += ' AND ativo = $1';
    }
    const res = await pool.query(
      `SELECT * FROM home_section_item WHERE ${where} ORDER BY secao, ordem, id`,
      params
    );
    return res.rows.map(r => new HomeSectionItem(r));
  }

  static async findById(id) {
    const res = await pool.query('SELECT * FROM home_section_item WHERE id = $1', [id]);
    if (!res.rows[0]) return null;
    return new HomeSectionItem(res.rows[0]);
  }

  async salvar() {
    if (this.id) return this.atualizar();
    const q = `INSERT INTO home_section_item
      (secao, titulo, subtitulo, descricao, imagem_url, link_url, ordem, ativo)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *`;
    const values = [
      this.secao,
      this.titulo,
      this.subtitulo,
      this.descricao,
      this.imagem_url,
      this.link_url,
      this.ordem,
      this.ativo
    ];
    const res = await pool.query(q, values);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async atualizar(changes = {}) {
    Object.assign(this, changes);
    if (!this.id) throw new Error('Item de seção sem id');
    const q = `UPDATE home_section_item
      SET secao=$1, titulo=$2, subtitulo=$3, descricao=$4,
          imagem_url=$5, link_url=$6, ordem=$7, ativo=$8
      WHERE id=$9 RETURNING *`;
    const values = [
      this.secao,
      this.titulo,
      this.subtitulo,
      this.descricao,
      this.imagem_url,
      this.link_url,
      this.ordem,
      this.ativo,
      this.id
    ];
    const res = await pool.query(q, values);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async desativar() {
    if (!this.id) throw new Error('Item de seção sem id');
    const res = await pool.query(
      'UPDATE home_section_item SET ativo = false WHERE id = $1 RETURNING *',
      [this.id]
    );
    Object.assign(this, res.rows[0]);
    return this;
  }
}

module.exports = HomeSectionItem;
