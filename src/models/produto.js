import { randomUUID } from 'node:crypto';
import { criarLogger } from '../logger.js';

const log = criarLogger('models');

export class Produto {
  constructor(nome) {
    this.id = randomUUID();
    this.nome = nome;
    log('produto_criado', { produtoId: this.id });
  }
}
