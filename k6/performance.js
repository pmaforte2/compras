import { check, sleep } from 'k6';
import exec from 'k6/execution';
import { autenticar, cadastrarUsuario, campoResposta, dadosCompra, nomeOperacao, operacoes, requisitar } from './api.js';
import { htmlResumo } from './relatorio.js';

export const limiteMs = 200;
const quantidadeOperacoes = Object.keys(operacoes).length;
const thresholds = {
  checks: ['rate==1'],
  http_req_failed: ['rate==0'],
  'checks{fluxo:principal}': ['rate==1'],
};

for (const operacao of Object.values(operacoes)) {
  const nome = nomeOperacao(operacao);
  thresholds[`http_req_duration{name:${nome},expected_response:true}`] = [`p(95)<${limiteMs}`];
  thresholds[`http_reqs{name:${nome},expected_response:true}`] = ['count>0'];
}

export const options = {
  scenarios: {
    principal: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '5s', target: 10 },
        { duration: __ENV.K6_PATAMAR || '30s', target: 10 },
      ],
      gracefulStop: '30s',
      gracefulRampDown: '30s',
    },
  },
  thresholds,
};

export function setup() {
  return { idExecucao: crypto.randomUUID(), senha: crypto.randomUUID() };
}

function executarFluxo({ idExecucao, senha }) {
  const id = `${idExecucao}-${exec.scenario.iterationInTest}`;
  const saude = requisitar(operacoes.saude);
  const credenciais = cadastrarUsuario(id, senha);
  const token = credenciais && autenticar(credenciais);
  if (!token) return false;

  const produto = requisitar(operacoes.criarProduto, { token, dados: { nome: `Produto k6 ${id}` } });
  const produtos = requisitar(operacoes.listarProdutos);
  const idProduto = campoResposta(produto, 'id');
  const consultaProduto = idProduto && requisitar(operacoes.consultarProduto, { id: idProduto });

  const compra = requisitar(operacoes.criarCompra, { token, dados: dadosCompra });
  const compras = requisitar(operacoes.listarCompras, { token });
  const idCompra = campoResposta(compra, 'id');
  const consultaCompra = idCompra && requisitar(operacoes.consultarCompra, { token, id: idCompra });

  return Boolean(saude && produtos && consultaProduto && compras && consultaCompra);
}

export default function (dados) {
  check(executarFluxo(dados), { [`Fluxo concluiu as ${quantidadeOperacoes} operações`]: (completo) => completo }, {
    fluxo: 'principal',
  });
  sleep(1);
}

export function handleSummary(resumo) {
  const arquivo = __ENV.K6_RELATORIO || 'k6/relatorio.html';
  return {
    [arquivo]: htmlResumo(resumo, Object.values(operacoes), limiteMs),
    stdout: Object.entries(resumo.metrics)
      .flatMap(([nome, metrica]) => Object.entries(metrica.thresholds || {})
        .map(([limite, resultado]) => `${resultado.ok ? 'OK' : 'FALHOU'} ${nome} ${limite}`))
      .join('\n') + `\nRelatório HTML em ${arquivo}\n`,
  };
}
