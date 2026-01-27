const pool = require('../db');

class Produto {
  constructor({ id = null, nome, descricao = '', preco = 0, estoque = 0, ativo = true, subcategoria_id = null, subcategoriaId = null, imagem_url = null, imagemUrl = null, tamanho = null, preco_atacado = null, custo_adicional = null, juros = null, custo_fixo = null, custo_total = null, margem = null, criado_em = new Date() } = {}) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.estoque = estoque;
    this.ativo = ativo;
    this.subcategoriaId = subcategoria_id || subcategoriaId;
    this.imagemUrl = imagem_url || imagemUrl;
    this.tamanho = tamanho;
    this.precoAtacado = preco_atacado;
    this.custoAdicional = custo_adicional;
    this.juros = juros;
    this.custoFixo = custo_fixo;
    this.custoTotal = custo_total;
    this.margem = margem;
    this.criadoEm = criado_em;
  }

  async cadastrar() {
    const query = `INSERT INTO produto (nome, descricao, preco, estoque, ativo, subcategoria_id, imagem_url, tamanho, preco_atacado, custo_adicional, juros, custo_fixo, custo_total, margem, criado_em)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`;
    const values = [
      this.nome,
      this.descricao,
      this.preco,
      this.estoque,
      this.ativo,
      this.subcategoriaId,
      this.imagemUrl,
      this.tamanho,
      this.precoAtacado,
      this.custoAdicional,
      this.juros,
      this.custoFixo,
      this.custoTotal,
      this.margem,
      this.criadoEm
    ];
    console.log('Produto.cadastrar values:', values);
    const res = await pool.query(query, values);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async editar(changes = {}) {
    Object.assign(this, changes);
    if (!this.id) throw new Error('Produto sem id');
    const query = `UPDATE produto SET nome=$1, descricao=$2, preco=$3, estoque=$4, ativo=$5, subcategoria_id=$6, imagem_url=$7, tamanho=$8, preco_atacado=$9, custo_adicional=$10, juros=$11, custo_fixo=$12, custo_total=$13, margem=$14 WHERE id=$15 RETURNING *`;
    const values = [
      this.nome,
      this.descricao,
      this.preco,
      this.estoque,
      this.ativo,
      this.subcategoriaId,
      this.imagemUrl,
      this.tamanho,
      this.precoAtacado,
      this.custoAdicional,
      this.juros,
      this.custoFixo,
      this.custoTotal,
      this.margem,
      this.id
    ];
    const res = await pool.query(query, values);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async desativar() {
    if (!this.id) throw new Error('Produto sem id');
    const res = await pool.query('UPDATE produto SET ativo = false WHERE id = $1 RETURNING *', [this.id]);
    Object.assign(this, res.rows[0]);
    return this;
  }

  async atualizarEstoque(delta) {
    if (!this.id) throw new Error('Produto sem id');
    const res = await pool.query('UPDATE produto SET estoque = GREATEST(0, estoque + $1) WHERE id = $2 RETURNING estoque', [delta, this.id]);
    this.estoque = res.rows[0].estoque;
    return this.estoque;
  }

  static async findById(id) {
    const res = await pool.query('SELECT * FROM produto WHERE id = $1', [id]);
    if (!res.rows[0]) return null;
    return new Produto(res.rows[0]);
  }
}

module.exports = Produto;
