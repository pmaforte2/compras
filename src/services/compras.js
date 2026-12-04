import { Compra } from '../models/compra.js';
import { comprasRepo } from '../repositories/memoria.js';
import { ErroHttp } from './erro-http.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('services');

export function listarCompras(usuarioId) {
  log('listando_compras', { usuarioId });
  return comprasRepo.listarPorUsuario(usuarioId);
}

export function consultarCompra(usuarioId, id) {
  log('consultando_compra', { usuarioId });
  const compra = comprasRepo.buscarPorUsuarioEId(usuarioId, id);
  if (!compra) throw new ErroHttp(404, 'Compra não encontrada.');
  return compra;
}

export function realizarCompra(usuarioId, dados) {
  log('validando_compra', { usuarioId });
  if (!Array.isArray(dados?.produtos) || dados.produtos.length === 0) {
    throw new ErroHttp(400, 'Informe pelo menos um produto.');
  }

  const produtos = dados.produtos.map(produto => {
    const nome = typeof produto?.nome === 'string' ? produto.nome.trim() : '';
    const quantidade = produto?.quantidade;
    if (!nome || !Number.isSafeInteger(quantidade) || quantidade <= 0) {
      throw new ErroHttp(400, 'Cada produto deve ter nome e quantidade inteira positiva.');
    }
    return { nome, quantidade };
  });

  return comprasRepo.salvar(new Compra(usuarioId, produtos));
}
