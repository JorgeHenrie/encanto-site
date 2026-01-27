const pool = require('../db');
const bcrypt = require('bcryptjs');

class Usuario {
  constructor({ id = null, nome = null, email, senha, tipo = 'CLIENTE', criado_em = new Date(), ativo = true } = {}) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.senha = senha; // hashed
    this.tipo = tipo;
    this.criadoEm = criado_em;
    this.ativo = ativo;
  }

  async cadastrar() {
    // garantir que a coluna nome exista (não faz mal se já existir)
    await pool.query('ALTER TABLE usuario ADD COLUMN IF NOT EXISTS nome TEXT');
    // hash password before saving
    const hashed = await bcrypt.hash(this.senha, 10);
    const query = `INSERT INTO usuario (nome, email, senha, tipo, ativo, criado_em)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;
    const values = [this.nome, this.email, hashed, this.tipo, true, this.criadoEm];
    const result = await pool.query(query, values);
    const row = result.rows[0];
    this.id = row.id;
    this.senha = row.senha; // store hashed
    this.criadoEm = row.criado_em || this.criadoEm;
    return this;
  }

  async autenticar(password) {
    if (!this.senha) return false;
    return await bcrypt.compare(password, this.senha);
  }

  async alterarSenha(novaSenha) {
    if (!this.id) throw new Error('Usuario sem id');
    const hashed = await bcrypt.hash(novaSenha, 10);
    this.senha = hashed;
    await pool.query('UPDATE usuario SET senha = $1 WHERE id = $2', [this.senha, this.id]);
    return true;
  }

  async listarPedidos() {
    if (!this.id) throw new Error('Usuario sem id');
    const res = await pool.query('SELECT * FROM pedido WHERE usuario_id = $1 ORDER BY criado_em DESC', [this.id]);
    return res.rows;
  }

  static async findByEmail(email) {
    const res = await pool.query('SELECT * FROM usuario WHERE email = $1', [email]);
    if (!res.rows[0]) return null;
    return new Usuario(res.rows[0]);
  }
}

module.exports = Usuario;
