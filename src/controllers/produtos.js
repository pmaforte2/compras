import { criarLogger } from '../logger.js';
import { autenticar } from '../middlewares/autenticacao.js';
import { cadastrarProduto, consultarProduto, listarProdutos } from '../services/produtos.js';

const log = criarLogger('controllers');

export function registrarRotasProdutos(app, segredo) {
  app.get('/produtos', (req, res) => {
    log('lista_de_produtos_solicitada');
    res.json(listarProdutos());
  });

  app.get('/produtos/:id', (req, res) => {
    log('produto_solicitado');
    res.json(consultarProduto(req.params.id));
  });

  app.post('/produtos', autenticar(segredo), (req, res) => {
    log('cadastro_de_produto_recebido');
    res.status(201).json(cadastrarProduto(req.body));
  });
}
