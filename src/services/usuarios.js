import jwt from 'jsonwebtoken';
import { Usuario } from '../models/usuario.js';
import { usuariosRepo } from '../repositories/memoria.js';
import { ErroHttp } from './erro-http.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('services');

function credenciais({ email, senha } = {}) {
  const emailNormalizado = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado) ||
      typeof senha !== 'string' || senha.length < 8 || senha.length > 128) {
    throw new ErroHttp(400, 'Informe um e-mail válido e uma senha de 8 a 128 caracteres.');
  }
  return { email: emailNormalizado, senha };
}

export function cadastrar(dados) {
  log('validando_cadastro');
  const { email, senha } = credenciais(dados ?? {});
  const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';
  if (!nome) throw new ErroHttp(400, 'Informe o nome do usuário.');
  if (usuariosRepo.buscarPorEmail(email)) throw new ErroHttp(409, 'E-mail já cadastrado.');
  return usuariosRepo.salvar(new Usuario(nome, email, senha)).dadosPublicos();
}

export function entrar(dados, segredo) {
  log('validando_login');
  const { email, senha } = credenciais(dados ?? {});
  const usuario = usuariosRepo.buscarPorEmail(email);
  if (!usuario?.verificaSenha(senha)) throw new ErroHttp(401, 'E-mail ou senha inválidos.');
  return {
    token: jwt.sign({}, segredo, { subject: usuario.id, algorithm: 'HS256', expiresIn: '1h' }),
  };
}
