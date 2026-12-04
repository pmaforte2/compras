import jwt from 'jsonwebtoken';
import { usuariosRepo } from '../repositories/memoria.js';
import { ErroHttp } from '../services/erro-http.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('middlewares');

export function autenticar(segredo) {
  return (req, res, next) => {
    log('validando_token');
    const token = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) return next(new ErroHttp(401, 'Informe o token Bearer.'));
    try {
      req.usuarioId = jwt.verify(token, segredo, { algorithms: ['HS256'] }).sub;
      if (!usuariosRepo.existePorId(req.usuarioId)) {
        throw new Error('Usuário do token não encontrado.');
      }
    } catch {
      return next(new ErroHttp(401, 'Token inválido ou expirado.'));
    }
    log('token_validado', { usuarioId: req.usuarioId });
    next();
  };
}
