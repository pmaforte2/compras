import { ErroHttp } from '../services/erro-http.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('middlewares');

function respostaDoErro(erro) {
  if (erro instanceof ErroHttp) return [erro.status, erro.message];
  if (erro.type === 'entity.parse.failed') return [400, 'JSON inválido.'];
  if (erro.type === 'entity.too.large') return [413, 'Corpo da requisição muito grande.'];
  if (erro.status === 415) return [415, 'Formato de requisição não suportado.'];
  return [500, 'Erro interno do servidor.'];
}

export function tratarErro(erro, req, res, next) {
  const [status, mensagem] = respostaDoErro(erro);
  const detalhes = { status, tipo: erro.type ?? erro.name };
  if (status >= 500) {
    detalhes.origem = erro.stack?.split('\n').filter(linha => linha.startsWith('    at ')).slice(0, 4);
  }
  log('erro_na_requisicao', detalhes, status >= 500 ? 'error' : 'warn');

  if (res.headersSent) return next(erro);
  res.status(status).json({ erro: mensagem });
}
