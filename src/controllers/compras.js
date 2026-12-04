import { consultarCompra, listarCompras, realizarCompra } from '../services/compras.js';
import { autenticar } from '../middlewares/autenticacao.js';
import { criarLogger } from '../logger.js';

const log = criarLogger('controllers');

function criarCompra(req, res) {
  log('compra_recebida');
  res.status(201).json(realizarCompra(req.usuarioId, req.body));
}

export function registrarRotasCompras(app, segredo) {
  const exigirAutenticacao = autenticar(segredo);
  app.post('/compras', exigirAutenticacao, criarCompra);

  app.get('/compras', exigirAutenticacao, (req, res) => {
    log('lista_de_compras_solicitada');
    res.json(listarCompras(req.usuarioId));
  });

  app.get('/compras/:id', exigirAutenticacao, (req, res) => {
    log('compra_solicitada');
    res.json(consultarCompra(req.usuarioId, req.params.id));
  });
}
