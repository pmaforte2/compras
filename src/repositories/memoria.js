import { Usuario } from '../models/usuario.js';
import { Produto } from '../models/produto.js';
import { Compra } from '../models/compra.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('repositories');

const usuarios = new Map();
const usuariosPorId = new Map();
const compras = new Map();
const produtos = new Map();

export const usuariosRepo = {
  buscarPorEmail(email) {
    const usuario = usuarios.get(email);
    log('usuario_consultado', { encontrado: Boolean(usuario) });
    return usuario;
  },
  existePorId(id) {
    return usuariosPorId.has(id);
  },
  salvar(usuario) {
    usuarios.set(usuario.email, usuario);
    usuariosPorId.set(usuario.id, usuario);
    log('usuario_salvo', { usuarioId: usuario.id });
    return usuario;
  },
};

export const produtosRepo = {
  listar() {
    log('produtos_listados', { total: produtos.size });
    return [...produtos.values()];
  },
  buscarPorId(id) {
    const produto = produtos.get(id);
    log('produto_consultado', { encontrado: Boolean(produto) });
    return produto;
  },
  salvar(produto) {
    produtos.set(produto.id, produto);
    log('produto_salvo', { produtoId: produto.id });
    return produto;
  },
};

export const comprasRepo = {
  listarPorUsuario(usuarioId) {
    const resultado = [...compras.values()].filter(compra => compra.usuarioId === usuarioId);
    log('compras_listadas', { usuarioId, total: resultado.length });
    return resultado;
  },
  buscarPorUsuarioEId(usuarioId, id) {
    const compra = compras.get(id);
    const encontrada = compra !== undefined && compra.usuarioId === usuarioId;
    log('compra_consultada', { usuarioId, encontrada });
    return encontrada ? compra : undefined;
  },
  salvar(compra) {
    compras.set(compra.id, compra);
    log('compra_salva', { compraId: compra.id });
    return compra;
  },
};

export function memoriaSaudavel() {
  const saudavel = usuarios.size >= 2 && usuarios.size === usuariosPorId.size && compras.size >= 2 && produtos.size >= 3;
  log('memoria_verificada', { saudavel }, saudavel ? 'info' : 'error');
  return saudavel;
}

for (const nome of ['Arroz', 'Feijão', 'Café']) {
  produtosRepo.salvar(new Produto(nome));
}

for (const [nome, email, itens] of [
  ['Ana', 'ana@example.com', [{ nome: 'Arroz', quantidade: 2 }, { nome: 'Feijão', quantidade: 1 }]],
  ['Bruno', 'bruno@example.com', [{ nome: 'Café', quantidade: 3 }]],
]) {
  const usuario = usuariosRepo.salvar(new Usuario(nome, email, 'Compras123!'));
  comprasRepo.salvar(new Compra(usuario.id, itens));
}
