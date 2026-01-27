const ItemPedido = require('./ItemPedido');

class Pedido {
  constructor({ id = null, usuarioId = null, total = 0, frete = 0, status = 'PAGO', criadoEm = new Date(), itens = [] } = {}) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.total = total;
    this.frete = frete;
    this.status = status;
    this.criadoEm = criadoEm;
    this.itens = itens.map(i => (i instanceof ItemPedido ? i : new ItemPedido(i)));
  }

  calcularTotal() {
    const itensTotal = this.itens.reduce((s, it) => s + it.calcularSubtotal(), 0);
    this.total = itensTotal + (this.frete || 0);
    return this.total;
  }

  atualizarStatus(novoStatus) {
    this.status = novoStatus;
    return this;
  }

  listarItens() {
    return this.itens;
  }
}

module.exports = Pedido;
