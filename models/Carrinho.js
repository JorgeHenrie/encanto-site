const ItemCarrinho = require('./ItemCarrinho');

class Carrinho {
  constructor({ id = null, usuarioId = null, status = 'ABERTO', itens = [] } = {}) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.status = status;
    this.itens = itens.map(i => (i instanceof ItemCarrinho ? i : new ItemCarrinho(i)));
  }

  adicionarItem(itemData) {
    const existente = this.itens.find(i => i.produtoId === itemData.produtoId);
    if (existente) {
      existente.atualizarQuantidade(existente.quantidade + (itemData.quantidade || 1));
    } else {
      this.itens.push(new ItemCarrinho(itemData));
    }
    return this;
  }

  removerItem(produtoId) {
    this.itens = this.itens.filter(i => i.produtoId !== produtoId);
    return this;
  }

  calcularTotal() {
    return this.itens.reduce((sum, it) => sum + it.calcularSubtotal(), 0);
  }

  finalizar() {
    this.status = 'FINALIZADO';
    return this;
  }
}

module.exports = Carrinho;
