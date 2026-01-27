class ItemCarrinho {
  constructor({ id = null, carrinhoId = null, produtoId, quantidade = 1, precoUnitario = 0 } = {}) {
    this.id = id;
    this.carrinhoId = carrinhoId;
    this.produtoId = produtoId;
    this.quantidade = quantidade;
    this.precoUnitario = precoUnitario;
  }

  atualizarQuantidade(novaQuantidade) {
    this.quantidade = Math.max(0, novaQuantidade);
    return this.quantidade;
  }

  calcularSubtotal() {
    return this.quantidade * this.precoUnitario;
  }
}

module.exports = ItemCarrinho;
