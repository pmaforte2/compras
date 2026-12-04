import { randomUUID } from 'node:crypto';
import { criarLogger } from '../logger.js';

const log = criarLogger('models');

export class Compra {
  constructor(usuarioId, produtos) {
    this.id = randomUUID();
    this.usuarioId = usuarioId;
    this.produtos = produtos;
    this.criadaEm = new Date().toISOString();
    log('compra_criada', { compraId: this.id, usuarioId });
  }
}
