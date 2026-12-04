import { randomUUID } from 'node:crypto';
import { expect } from 'chai';
import swagger from '../../swagger.json' with { type: 'json' };
import casos from './dados/casos.json' with { type: 'json' };
import requisicoes from './dados/requisicoes.json' with { type: 'json' };
import { ambiente, clienteApi } from './helpers/api.js';
import { contratosJson, validarSchema } from './helpers/schema.js';

const contratos = contratosJson(swagger);

function preencher(valor, dados) {
  if (typeof valor === 'string') {
    return valor.replace(/\{\{(\w+)\}\}/g, (_, chave) => {
      if (!Object.hasOwn(dados, chave)) throw new Error('Variável de teste desconhecida: ' + chave);
      return dados[chave];
    });
  }
  if (Array.isArray(valor)) return valor.map(item => preencher(item, dados));
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, preencher(v, dados)]));
  }
  return valor;
}

describe('API de Compras | JSON Schema', function () {
  let api;
  let env;

  before(function () {
    expect(Object.keys(casos)).to.have.members([...contratos.keys()]);
    for (const [operation, statuses] of contratos) {
      expect(Object.keys(casos[operation]), operation).to.have.members([...statuses.keys()]);
    }
    env = ambiente();
    api = clienteApi(env);
  });

  for (const [operation, statuses] of Object.entries(casos)) {
    const [method, path] = operation.split(' ');
    describe(operation, function () {
      for (const [status, variant] of Object.entries(statuses)) {
        const fixture = requisicoes[variant];
        if (!fixture) throw new Error('Variante sem dados: ' + variant);
        if (fixture.skip) {
          it.skip('HTTP ' + status + ' | ' + fixture.skip);
          continue;
        }

        it('HTTP ' + status + ' | corpo conforme ao Swagger', async function () {
          const input = preencher(fixture, { ...env, uuid: randomUUID() });
          const jwt = input.auth ? await api.login() : undefined;
          const id = input.idFrom ? await api.obterId(input.idFrom, jwt) : input.id;
          const route = id ? path.replace('{id}', encodeURIComponent(id)) : path;
          const body = input.padding ? { padding: 'x'.repeat(input.padding) } : input.body;

          const response = await api.requisitar(method, route, { body, contentType: input.contentType, jwt });
          expect(response.status, 'status que seleciona o contrato').to.equal(Number(status));
          const data = api.json(response.text);
          validarSchema(contratos.get(operation).get(status), data);

          if (variant === 'login') api.guardarToken(data);
          if (method === 'GET' && status === '200') api.guardarId(path, data);
        });
      }
    });
  }
});
