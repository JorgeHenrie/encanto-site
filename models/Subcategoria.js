const pool = require('../db');

class Subcategoria {
  constructor({ id = null, categoria_id, parent_id = null, nome, descricao = null } = {}) {
    this.id = id;
    this.categoriaId = categoria_id;
    this.parentId = parent_id;
    this.nome = nome;
    this.descricao = descricao;
  }

  async cadastrar() {
    const res = await pool.query(
      'INSERT INTO subcategoria (categoria_id, parent_id, nome, descricao) VALUES ($1,$2,$3,$4) RETURNING *',
      [this.categoriaId, this.parentId, this.nome, this.descricao]
    );
    Object.assign(this, res.rows[0]);
    return this;
  }

  async editar(changes = {}) {
    Object.assign(this, changes);
    if (!this.id) throw new Error('Subcategoria sem id');
    const res = await pool.query(
      'UPDATE subcategoria SET categoria_id=$1, parent_id=$2, nome=$3, descricao=$4 WHERE id=$5 RETURNING *',
      [this.categoriaId, this.parentId, this.nome, this.descricao, this.id]
    );
    Object.assign(this, res.rows[0]);
    return this;
  }

  static async findById(id) {
    const res = await pool.query('SELECT * FROM subcategoria WHERE id = $1', [id]);
    if (!res.rows[0]) return null;
    return new Subcategoria(res.rows[0]);
  }

  static async listarPorCategoria(categoriaId) {
    const res = await pool.query('SELECT * FROM subcategoria WHERE categoria_id = $1 ORDER BY id', [categoriaId]);
    return res.rows.map(row => new Subcategoria(row));
  }

  static async listarFilhas(parentId) {
    const res = await pool.query('SELECT * FROM subcategoria WHERE parent_id = $1 ORDER BY id', [parentId]);
    return res.rows.map(row => new Subcategoria(row));
  }
}

module.exports = Subcategoria;
