import { criarLogger } from '../logger.js';
import { consultarSaude } from '../services/saude.js';

const log = criarLogger('controllers');

function verificarSaude(req, res) {
  log('saude_consultada');
  const saudavel = consultarSaude();
  res.set('Cache-Control', 'no-store');
  res.status(saudavel ? 200 : 503).json({ status: saudavel ? 'ok' : 'indisponivel' });
}

export function registrarRotasSaude(app) {
  app.get('/health', verificarSaude);
}
