import { criarLogger } from '../logger.js';
import { memoriaSaudavel } from '../repositories/memoria.js';

const log = criarLogger('services');

export function consultarSaude() {
  const saudavel = memoriaSaudavel();
  log('saude_avaliada', { saudavel }, saudavel ? 'info' : 'error');
  return saudavel;
}
