import { criarLogger } from '../logger.js';
import { Produto } from '../models/produto.js';
import { produtosRepo } from '../repositories/memoria.js';
import { ErroHttp } from './erro-http.js';

const log = criarLogger('services');

export function cadastrarProduto(dados) {
  log('validando_produto');
  const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';
  if (!nome) throw new ErroHttp(400, 'Informe o nome do produto.');
  return produtosRepo.salvar(new Produto(nome));
}

export function listarProdutos() {
  log('listando_produtos');
  return produtosRepo.listar();
}

export function consultarProduto(id) {
  log('consultando_produto');
  const produto = produtosRepo.buscarPorId(id);
  if (!produto) throw new ErroHttp(404, 'Produto não encontrado.');
  return produto;
}
