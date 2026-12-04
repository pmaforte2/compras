import { randomBytes } from 'node:crypto';
import express from 'express';
import { registrarRotasUsuarios } from './controllers/usuarios.js';
import { registrarRotasProdutos } from './controllers/produtos.js';
import { registrarRotasCompras } from './controllers/compras.js';
import { registrarRotasDocumentacao } from './controllers/documentacao.js';
import { tratarErro } from './middlewares/erros.js';
import { registrarRotasSaude } from './controllers/saude.js';
import { registrarRequisicao } from './middlewares/requisicao.js';
import { criarLogger } from './logger.js';

const log = criarLogger('server');
const app = express();
const porta = Number(process.env.PORT || 3000);
const segredo = process.env.JWT_SECRET || randomBytes(32);

app.use(registrarRequisicao);
registrarRotasSaude(app);
app.use(express.json());
registrarRotasUsuarios(app, segredo);
registrarRotasCompras(app, segredo);
registrarRotasProdutos(app, segredo);
registrarRotasDocumentacao(app);
app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(tratarErro);

const server = app.listen(porta, () => {
  log('servidor_iniciado', { porta: server.address().port });
});
