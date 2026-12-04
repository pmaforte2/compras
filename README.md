# API de Compras

API REST em JavaScript com Express para cadastrar usuários, fazer login com JWT, manter um catálogo de produtos e registrar e consultar compras. Cada compra contém os produtos e suas quantidades e fica vinculada ao usuário autenticado.

## Como instalar e executar

Com Node.js 22 ou superior, execute na raiz do projeto:

```sh
npm ci
npm start
```

O servidor usa a porta 3000 por padrão. Para personalizar a configuração, crie um arquivo `.env` na raiz e defina `PORT` e, se necessário, `JWT_SECRET`. Sem `JWT_SECRET`, o servidor gera uma chave aleatória a cada inicialização. Se configurar uma chave, use um valor aleatório longo e mantenha-o fora do repositório.

## Endpoints

| Método e rota | JWT | Corpo JSON | Resposta de sucesso |
| --- | --- | --- | --- |
| `POST /usuários/registrar` | Público | `nome`, `email` e `senha` | `201` com `id`, `nome` e `email` |
| `POST /usuários/login` | Público | `email` e `senha` | `200` com `token`, válido por uma hora |
| `GET /produtos` | Público | — | `200` com a lista de produtos |
| `GET /produtos/:id` | Público | — | `200` com o produto solicitado |
| `POST /produtos` | Obrigatório | `nome` | `201` com `id` e `nome` |
| `GET /compras` | Obrigatório | — | `200` com a lista de compras do usuário autenticado, que pode estar vazia |
| `GET /compras/:id` | Obrigatório | — | `200` com a compra solicitada |
| `POST /compras` | Obrigatório | `produtos`, uma lista de objetos com `nome` e `quantidade` | `201` com `id`, `usuarioId`, `produtos` e `criadaEm` |
| `GET /health` | Público | — | `200` com `{"status":"ok"}` |

Em clientes que exigem URLs codificadas, use `/usu%C3%A1rios/registrar` e `/usu%C3%A1rios/login`.

Envie corpos JSON com `Content-Type: application/json`. Use uma senha de 8 a 128 caracteres no cadastro. Um e-mail duplicado retorna `409` e dados inválidos retornam `400`. Para rotas protegidas, envie `Authorization: Bearer <token>`. Um token ausente, inválido ou expirado retorna `401`.

O catálogo retorna produtos com `id` e `nome`. Substitua `:id` pelo UUID retornado na listagem ou no cadastro. Um produto ou uma compra inexistente retorna `404`. A consulta de uma compra de outro usuário também retorna `404`.

O endpoint de saúde retorna `503` com `{"status":"indisponivel"}` se a verificação do armazenamento em memória falhar.

Para registrar uma compra, envie pelo menos um item com nome e quantidade inteira positiva. O formato existente permite informar o nome diretamente no item da compra.

```json
{
  "produtos": [
    { "nome": "Arroz", "quantidade": 2 },
    { "nome": "Feijão", "quantidade": 1 }
  ]
}
```

## Dados de teste

| Usuário | E-mail | Senha | Compra pré-carregada |
| --- | --- | --- | --- |
| Ana | `ana@example.com` | `Compras123!` | 2 Arroz e 1 Feijão |
| Bruno | `bruno@example.com` | `Compras123!` | 3 Café |

O catálogo vem com Arroz, Feijão e Café. Consulte `GET /produtos` para obter seus IDs.

No Swagger UI, execute `POST /usuários/login` com uma conta de teste, clique em **Authorize** e cole o token. Execute `GET /compras` para consultar as compras da conta ou `POST /compras` para registrar outra.

## URLs importantes

- [API local](http://localhost:3000)
- [Swagger UI](http://localhost:3000/docs/)
- [Especificação OpenAPI](http://localhost:3000/swagger.json)
- [Verificação de saúde](http://localhost:3000/health)

## Logs

A API emite uma linha JSON por evento nas seis camadas. Eventos de uma requisição compartilham o campo `requisicaoId`, devolvido no cabeçalho `X-Request-Id`. O registro de encerramento inclui o status HTTP e a duração em milissegundos quando a resposta é concluída.

Logs informativos vão para a saída padrão. Avisos e erros vão para a saída de erro. Para guardar o histórico, redirecione essas saídas ou configure a coleta no ambiente de execução. Os logs omitem senhas, tokens, e-mails e corpos das requisições.

## Notas finais

- O armazenamento usa mapas em memória. Cada reinício restaura os dados de teste e descarta os registros criados durante a execução.
- A API registra a compra. O processamento de pagamentos está fora do escopo.
- `src/server.js` configura o servidor e chama o registro dos controllers. Controllers registram os caminhos e métodos HTTP e recebem as requisições, middlewares tratam autenticação e erros, services aplicam as regras, models representam os dados e repositories mantêm os registros em memória.

## Testes automatizados de JSON Schema

Com Node.js 22 ou superior, execute `npm ci`. Se ainda não houver um `.env` na raiz, copie `.env.example` para `.env`. Configure `TEST_API_BASE_URL` com a instância de teste, `TEST_API_EMAIL` e `TEST_API_PASSWORD` com uma das contas de teste acima e `TEST_API_WRONG_PASSWORD` com uma senha diferente. Preserve as demais variáveis do `.env`, se houver.

Inicie a API com `npm start` em um terminal. Em outro terminal, execute `npm test`. O Mochawesome gera o relatório em `relatorios/mochawesome/relatorio-compras.html`.

A suíte lê os schemas esperados de `swagger.json` e os casos e requisições de `test/compras/dados`. Os três casos HTTP 500 e o caso HTTP 503 aparecem como pendentes, pois dependem de falhas internas sem um acionamento externo documentado. Os casos de sucesso criam usuários, um produto e uma compra na instância configurada.
