class Pagamento {
  constructor({ id = null, pedidoId = null, metodo = 'PIX', status = 'PENDENTE', valor = 0, transacaoId = null, criadoEm = new Date() } = {}) {
    this.id = id;
    this.pedidoId = pedidoId;
    this.metodo = metodo;
    this.status = status;
    this.valor = valor;
    this.transacaoId = transacaoId;
    this.criadoEm = criadoEm;
  }

  async processar() {
    throw new Error('Implementar integração com gateway de pagamento');
  }

  confirmar(transacaoId = null) {
    this.status = 'APROVADO';
    if (transacaoId) this.transacaoId = transacaoId;
    return this;
  }

  cancelar() {
    this.status = 'RECUSADO';
    return this;
  }
}

module.exports = Pagamento;
