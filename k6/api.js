import { check } from 'k6';
import http from 'k6/http';

const baseUrl = (__ENV.TEST_API_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const requisicoes = JSON.parse(open('../test/compras/dados/requisicoes.json'));

export const dadosCompra = requisicoes.compra.body;

export const operacoes = {
  saude: { metodo: 'GET', rota: '/health', status: 200 },
  cadastro: { metodo: 'POST', rota: '/usuários/registrar', status: 201 },
  login: { metodo: 'POST', rota: '/usuários/login', status: 200 },
  criarProduto: { metodo: 'POST', rota: '/produtos', status: 201 },
  listarProdutos: { metodo: 'GET', rota: '/produtos', status: 200 },
  consultarProduto: { metodo: 'GET', rota: '/produtos/{id}', status: 200 },
  criarCompra: { metodo: 'POST', rota: '/compras', status: 201 },
  listarCompras: { metodo: 'GET', rota: '/compras', status: 200 },
  consultarCompra: { metodo: 'GET', rota: '/compras/{id}', status: 200 },
};

export function nomeOperacao({ metodo, rota }) {
  return `${metodo} ${rota}`;
}

export function requisitar(operacao, { dados, token, id } = {}) {
  const { metodo, rota, status } = operacao;
  const nome = nomeOperacao(operacao);
  const caminho = id === undefined ? rota : rota.replace('{id}', encodeURIComponent(id));
  const headers = { Accept: 'application/json' };
  if (dados !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const resposta = http.request(metodo, baseUrl + caminho, dados === undefined ? null : JSON.stringify(dados), {
    headers,
    redirects: 0,
    tags: { name: nome },
    responseCallback: http.expectedStatuses(status),
  });
  return check(resposta, { [`${nome} retorna HTTP ${status}`]: (r) => r.status === status })
    ? resposta
    : null;
}

export function cadastrarUsuario(identificador, senha) {
  const email = `k6-${identificador}@example.com`;
  const dados = { nome: requisicoes.cadastro.body.nome, email, senha };
  return requisitar(operacoes.cadastro, { dados }) ? { email, senha } : null;
}

export function autenticar(credenciais) {
  const resposta = requisitar(operacoes.login, { dados: credenciais });
  return campoResposta(resposta, 'token');
}

export function campoResposta(resposta, campo) {
  if (!resposta) return null;
  try {
    const valor = resposta.json(campo);
    return typeof valor === 'string' && valor.length > 0 ? valor : null;
  } catch {
    return null;
  }
}
