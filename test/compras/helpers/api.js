import { expect } from 'chai';

const timeoutMs = 5000;

export function ambiente() {
  const url = process.env.TEST_API_BASE_URL;
  const email = process.env.TEST_API_EMAIL;
  const senha = process.env.TEST_API_PASSWORD;
  const senhaIncorreta = process.env.TEST_API_WRONG_PASSWORD;
  if (!url || !email || !senha || !senhaIncorreta) {
    throw new Error('Configure TEST_API_BASE_URL, TEST_API_EMAIL, TEST_API_PASSWORD e TEST_API_WRONG_PASSWORD no .env.');
  }
  return { url: url.replace(/\/$/, ''), email, senha, senhaIncorreta };
}

export function clienteApi({ url, email, senha }) {
  let token;
  const ids = new Map();

  async function requisitar(method, path, { body, contentType = 'application/json', jwt } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = contentType;
    if (jwt) headers.Authorization = 'Bearer ' + jwt;
    const response = await fetch(url + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
    });
    return { status: response.status, text: await response.text() };
  }

  function json(text) {
    try {
      return JSON.parse(text);
    } catch {
      expect.fail('A resposta não contém JSON válido.');
    }
  }

  async function login() {
    if (token) return token;
    const response = await requisitar('POST', '/usuários/login', { body: { email, senha } });
    expect(response.status, 'HTTP do login usado na preparação').to.equal(200);
    const body = json(response.text);
    expect(typeof body?.token, 'tipo do token de preparação').to.equal('string');
    expect(Boolean(body.token), 'token de preparação preenchido').to.be.true;
    token = body.token;
    return token;
  }

  function guardarToken(body) {
    if (typeof body?.token === 'string' && body.token) token ??= body.token;
  }

  function guardarId(path, body) {
    if (typeof body?.[0]?.id === 'string') ids.set(path, body[0].id);
  }

  async function obterId(path, jwt) {
    if (!ids.has(path)) {
      const response = await requisitar('GET', path, { jwt });
      expect(response.status, 'HTTP da listagem usada na preparação').to.equal(200);
      guardarId(path, json(response.text));
    }
    expect(ids.has(path), 'a listagem deve fornecer um ID para a consulta').to.be.true;
    return ids.get(path);
  }

  return { requisitar, json, login, guardarToken, guardarId, obterId };
}
