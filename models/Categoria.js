const pool = require('../db');

class Categoria {
  constructor({ id = null, nome, descricao = '' } = {}) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
  }

  async cadastrar() {
    const res = await pool.query('INSERT INTO categoria (nome, descricao) VALUES ($1, $2) RETURNING *', [this.nome, this.descricao]);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async editar(changes = {}) {
    Object.assign(this, changes);
    if (!this.id) throw new Error('Categoria sem id');
    const res = await pool.query('UPDATE categoria SET nome=$1, descricao=$2 WHERE id=$3 RETURNING *', [this.nome, this.descricao, this.id]);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async listarProdutos() {
    if (!this.id) throw new Error('Categoria sem id');
    const res = await pool.query(`
      SELECT p.*
      FROM produto p
      JOIN subcategoria s ON s.id = p.subcategoria_id
      WHERE s.categoria_id = $1
    `, [this.id]);
    return res.rows;
  }
}

module.exports = Categoria;
