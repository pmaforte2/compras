import { cadastrar, entrar } from '../services/usuarios.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('controllers');

function cadastrarUsuario(req, res) {
  log('cadastro_recebido');
  res.status(201).json(cadastrar(req.body));
}

function login(segredo) {
  return (req, res) => {
    log('login_recebido');
    res.json(entrar(req.body, segredo));
  };
}

export function registrarRotasUsuarios(app, segredo) {
  const autenticarUsuario = login(segredo);
  app.post(encodeURI('/usuários/registrar'), cadastrarUsuario);
  app.post(encodeURI('/usuários/login'), autenticarUsuario);
}
