import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { criarLogger } from '../logger.js';

const log = criarLogger('models');

export class Usuario {
  constructor(nome, email, senha) {
    this.id = randomUUID();
    this.nome = nome;
    this.email = email;
    this.salt = randomBytes(16).toString('hex');
    this.hash = scryptSync(senha, this.salt, 64);
    log('usuario_criado', { usuarioId: this.id });
  }

  verificaSenha(senha) {
    return timingSafeEqual(this.hash, scryptSync(senha, this.salt, 64));
  }

  dadosPublicos() {
    const { id, nome, email } = this;
    return { id, nome, email };
  }
}
