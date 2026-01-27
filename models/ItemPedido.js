class ItemPedido {
  constructor({ id = null, pedidoId = null, produtoId, quantidade = 1, precoUnitario = 0 } = {}) {
    this.id = id;
    this.pedidoId = pedidoId;
    this.produtoId = produtoId;
    this.quantidade = quantidade;
    this.precoUnitario = precoUnitario;
  }

  calcularSubtotal() {
    return this.quantidade * this.precoUnitario;
  }
}

module.exports = ItemPedido;
