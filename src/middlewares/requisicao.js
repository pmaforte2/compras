import { randomUUID } from 'node:crypto';
import { contexto, criarLogger } from '../logger.js';

const log = criarLogger('server');

export function registrarRequisicao(req, res, next) {
  const id = randomUUID();
  const inicio = performance.now();
  res.set('X-Request-Id', id);
  res.once('close', () => contexto.run(id, () => {
    const concluida = res.writableFinished;
    log(concluida ? 'requisicao_concluida' : 'requisicao_interrompida', {
      metodo: req.method,
      rota: req.route?.path,
      status: concluida ? res.statusCode : undefined,
      duracaoMs: Math.round(performance.now() - inicio),
    }, concluida ? 'info' : 'warn');
  }));
  contexto.run(id, next);
}
