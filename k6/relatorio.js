import { nomeOperacao } from './api.js';

function decimal(valor) {
  return Number.isFinite(valor) ? valor.toFixed(2).replace('.', ',') : '—';
}

export function htmlResumo({ metrics, state }, operacoes, limiteMs) {
  const linhas = operacoes.map((operacao) => {
    const nome = nomeOperacao(operacao);
    const filtro = `{name:${nome},expected_response:true}`;
    const duracao = metrics[`http_req_duration${filtro}`];
    const amostras = metrics[`http_reqs${filtro}`]?.values.count ?? 0;
    const status = amostras === 0 ? 'Sem amostras' : duracao.thresholds[`p(95)<${limiteMs}`].ok ? 'Aprovado' : 'Reprovado';
    return `<tr><th scope="row">${nome}</th><td>${operacao.status}</td><td>${amostras}</td><td>${decimal(duracao?.values['p(95)'])}</td><td>${status}</td></tr>`;
  }).join('\n');

  const aprovado = Object.values(metrics).every((metrica) =>
    Object.values(metrica.thresholds || {}).every((threshold) => threshold.ok));
  const falhas = metrics.http_req_failed?.values.passes ?? 0;
  const requisicoes = metrics.http_reqs?.values.count ?? 0;
  const verificacoes = metrics.checks?.values;
  const pico = metrics.vus?.values.max ?? 0;
  const duracaoSegundos = (state.testRunDurationMs / 1000).toFixed(1).replace('.', ',');

  return `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>k6 | Performance da API de Compras</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; color: #17243a; background: #f5f7fa; margin: 2rem auto; padding: 0 1rem; max-width: 60rem; }
table { border-collapse: collapse; width: 100%; background: white; }
th, td { padding: .65rem; border-bottom: 1px solid #d8dee8; text-align: left; }
thead { background: #e5edf8; }
</style>
<h1>Performance da API de Compras</h1>
<p><strong>${aprovado ? 'Execução aprovada' : 'Execução reprovada'}</strong> · ${pico} VUs no pico · ${duracaoSegundos} s de execução</p>
<p>${requisicoes} requisições · ${falhas} com falha HTTP · ${verificacoes?.passes ?? 0} verificações aprovadas · ${verificacoes?.fails ?? 0} verificações reprovadas</p>
<p>Limite por operação de p95 &lt; ${limiteMs} ms, calculado sobre as respostas com o status esperado.</p>
<table>
<thead><tr><th>Operação</th><th>HTTP esperado</th><th>Amostras 2xx</th><th>p95 (ms)</th><th>Resultado</th></tr></thead>
<tbody>${linhas}</tbody>
</table>
</html>\n`;
}
