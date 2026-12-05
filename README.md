# API de Compras

## Descrição

API REST em JavaScript (Node.js + Express) para controle de compras. Uma **compra** é uma lista de produtos e suas quantidades que o usuário paga para levar para casa.

Principais características:

- Autenticação com **tokens JWT** (`Authorization: Bearer <token>`).
- **Banco de dados em memória** — nada para instalar; os dados de teste são recarregados a cada inicialização.
- Arquitetura em camadas: **Server → Middlewares → Controllers → Services → Models → Repositories**.
- Rotas e verbos HTTP registrados **diretamente nos controllers**.
- Documentação **Swagger (OpenAPI 3)** renderizada em `/api-docs`.
- **Logs por camada** no console e em arquivo (`logs/app.log`, formato JSON por linha).
- Endpoint **`/health`** para verificar se a API está de pé e saudável.

### Estrutura

```
src/
├── server.js                 # [Server] ponto de entrada: seed, listen, shutdown
├── app.js                    # [Server] monta o Express e pluga os controllers
├── config/index.js           # configurações (porta, JWT, logs)
├── controllers/              # [Controllers] definem rotas + verbos e chamam os services
│   ├── healthController.js
│   ├── authController.js
│   ├── productController.js
│   ├── purchaseController.js
│   └── docsController.js
├── middlewares/              # [Middlewares] log de requisição, autenticação JWT, erros
├── services/                 # [Services] regras de negócio
├── models/                   # [Models] entidades e validações
├── repositories/             # [Repositories] acesso aos dados
├── database/                 # banco em memória + dados de teste (seed)
├── docs/swagger.json         # especificação OpenAPI
└── utils/                    # logger, AppError, helpers
```

## Como instalar

Pré-requisito: **Node.js 18+**.

```powershell
npm install
```

```powershell
npm start
```

Para desenvolvimento com recarga automática:

```powershell
npm run dev
```

A API sobe em `http://localhost:3000`.

### Variáveis de ambiente (opcionais)

| Variável         | Padrão                                    | Descrição                                   |
|------------------|-------------------------------------------|---------------------------------------------|
| `PORT`           | `3000`                                    | Porta HTTP                                  |
| `JWT_SECRET`     | `compras-dev-secret-troque-em-producao`   | Segredo de assinatura do JWT                |
| `JWT_EXPIRES_IN` | `1h`                                      | Validade do token                           |
| `LOG_LEVEL`      | `debug`                                   | `debug`, `info`, `warn` ou `error`          |
| `LOG_TO_FILE`    | `true`                                    | Grava logs em arquivo (`false` desativa)    |
| `LOG_DIR`        | `logs`                                    | Pasta dos arquivos de log                   |

## Endpoints

🔒 = exige header `Authorization: Bearer <token>`

| Método | Rota                       | Auth | Descrição                                            |
|--------|----------------------------|------|------------------------------------------------------|
| GET    | `/health`                  |      | Saúde da API (status, uptime, banco, memória)        |
| GET    | `/api-docs`                |      | Swagger UI                                           |
| GET    | `/api-docs.json`           |      | Especificação OpenAPI em JSON                        |
| POST   | `/auth/register`           |      | Cadastro de usuário                                  |
| POST   | `/auth/login`              |      | Login; retorna o token JWT                           |
| GET    | `/auth/me`                 | 🔒   | Dados do usuário autenticado                         |
| GET    | `/products`                |      | Lista produtos (filtro opcional `?name=`)            |
| GET    | `/products/:id`            |      | Detalha um produto                                   |
| POST   | `/products`                | 🔒   | Cadastra produto                                     |
| PUT    | `/products/:id`            | 🔒   | Atualiza produto (parcial)                           |
| DELETE | `/products/:id`            | 🔒   | Remove produto                                       |
| POST   | `/purchases`               | 🔒   | Realiza uma compra                                   |
| GET    | `/purchases`               | 🔒   | Lista as compras do usuário autenticado              |
| GET    | `/purchases/:id`           | 🔒   | Detalha uma compra do usuário autenticado            |
| PATCH  | `/purchases/:id/cancel`    | 🔒   | Cancela a compra e devolve os itens ao estoque       |

### Exemplos

**Login**

```http
POST /auth/login
Content-Type: application/json

{ "email": "ana@compras.com", "password": "senha123" }
```

**Realizar compra**

```http
POST /purchases
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ],
  "paymentMethod": "PIX"
}
```

Métodos de pagamento aceitos: `PIX`, `CREDIT_CARD`, `DEBIT_CARD`, `BOLETO`.

### Regras de negócio da compra

- A lista de itens não pode ser vazia nem repetir o mesmo `productId`; quantidades são inteiros > 0.
- Todos os produtos e estoques são verificados **antes** de alterar qualquer coisa (tudo ou nada).
- Produto inexistente → `404`; estoque insuficiente → `422` (com `details` listando cada problema).
- Preço unitário e nome do produto ficam gravados no item, então alterações posteriores no produto não mudam compras antigas.
- O usuário só enxerga as próprias compras; compra de outro usuário retorna `404`.
- Cancelar devolve as quantidades ao estoque; cancelar duas vezes → `409`.

### Formato de erro

```json
{
  "error": "Dados de compra inválidos",
  "details": ["items[0].quantity deve ser um inteiro maior que zero"],
  "requestId": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
}
```

O `requestId` também volta no header `X-Request-Id` e aparece em todos os logs daquela requisição.

## Dados de teste

Carregados automaticamente a cada inicialização.

### Usuários (senha de todos: `senha123`)

| ID | Nome         | Email               |
|----|--------------|---------------------|
| 1  | Ana Souza    | `ana@compras.com`   |
| 2  | Bruno Lima   | `bruno@compras.com` |
| 3  | Carla Mendes | `carla@compras.com` |

### Produtos (estoque já descontado das compras de teste)

| ID | Nome                       | Preço  | Estoque |
|----|----------------------------|--------|---------|
| 1  | Arroz Integral 1kg         | 8,90   | 98      |
| 2  | Feijão Carioca 1kg         | 7,50   | 79      |
| 3  | Café Torrado 500g          | 18,90  | 49      |
| 4  | Leite Integral 1L          | 5,49   | 114     |
| 5  | Azeite Extra Virgem 500ml  | 32,90  | 29      |
| 6  | Detergente 500ml           | 2,99   | 197     |
| 7  | Papel Higiênico 12un       | 21,90  | 39      |
| 8  | Chocolate ao Leite 90g     | 6,50   | **0** (útil para testar estoque insuficiente) |

### Compras

| ID | Usuário | Itens                                   | Pagamento    | Total  |
|----|---------|-----------------------------------------|--------------|--------|
| 1  | Ana     | 2× Arroz, 1× Feijão, 6× Leite           | PIX          | 58,24  |
| 2  | Ana     | 1× Café, 1× Azeite                      | CREDIT_CARD  | 51,80  |
| 3  | Bruno   | 3× Detergente, 1× Papel Higiênico       | DEBIT_CARD   | 30,87  |

Carla não possui compras (útil para testar lista vazia).

## URLs importantes

| Recurso              | URL                                   |
|----------------------|---------------------------------------|
| API                  | http://localhost:3000                 |
| Health check         | http://localhost:3000/health          |
| Swagger UI           | http://localhost:3000/api-docs        |
| OpenAPI (JSON)       | http://localhost:3000/api-docs.json   |

## Testes automatizados

Testes de API com **Mocha** e asserções **Chai** (requisições via Supertest). Para cada operação e status documentado, validam o status code e se o corpo da resposta respeita o JSON Schema do `src/docs/swagger.json` (validação com Ajv).

```
test/
├── helpers/     # reutilizáveis: cliente HTTP, login, validação de schema, criação de produtos/compras
├── health/      # GET /health
├── auth/        # /auth/register, /auth/login, /auth/me
├── products/    # /products e /products/{id}
└── purchases/   # /purchases, /purchases/{id} e /purchases/{id}/cancel
```

Cada módulo tem seu `*.test.js` e um `*.data.json` com os dados usados nos testes. URL da API e credenciais ficam no `.env` da raiz (modelo em `.env.example`).

Com a API rodando (`npm start`), em outro terminal:

```powershell
npm test
```

Por módulo: `npm run test:health`, `npm run test:auth`, `npm run test:products`, `npm run test:purchases`.

O relatório HTML do Mochawesome é gerado em `mochawesome-report/relatorio-testes-api.html`.

## Testes de performance (K6)

Avaliam o fluxo principal (respostas 2XX) de todas as operações da API com os critérios do client:

- **50 usuários virtuais** simultâneos, com **ramp up de 5s**, seguidos de 30s de carga sustentada.
- **Threshold:** `p(95) < 200 ms` no geral e em cada operação (tag `operacao`).

```
k6/
├── api-compras.test.js   # cenário: health → auth → products → purchases → limpeza
└── helpers/              # reutilizáveis: config/options, cliente HTTP tagueado, auth, products, purchases, health
```

Cada iteração cadastra o próprio usuário e o próprio produto (estoque 1000), compra, cancela e remove o produto, para não esgotar estoques nem inflar a listagem de compras.

Com a API rodando (`npm start`), em outro terminal (PowerShell):

```powershell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="k6/relatorios/relatorio-k6.html"; k6 run k6/api-compras.test.js
```

O relatório HTML é gerado em `k6/relatorios/relatorio-k6.html`. Opcionais: `-e BASE_URL=http://host:porta` e `-e DURACAO=1m`. O K6 sai com código `99` quando algum threshold é violado.

## Logs

Cada camada usa seu próprio logger, identificado no formato `CAMADA:Componente`:

| Camada       | Exemplos de eventos                                                   |
|--------------|-----------------------------------------------------------------------|
| `SERVER`     | inicialização, controllers registrados, shutdown, exceções globais   |
| `MIDDLEWARE` | requisição recebida/finalizada (status, duração), falhas de auth, erros |
| `CONTROLLER` | rota acionada com `requestId` e usuário                               |
| `SERVICE`    | início/fim de operações de negócio, recusas e motivos                 |
| `MODEL`      | falhas de validação                                                   |
| `REPOSITORY` | leituras e escritas no banco                                          |
| `DATABASE`   | carga de dados de teste, reset                                        |

- **Console:** colorido por nível.
- **Arquivo:** `logs/app.log`, uma linha JSON por evento (`timestamp`, `level`, `layer`, `message`, `meta`).

Para investigar uma requisição, procure pelo `requestId` devolvido no erro:

```powershell
Select-String -Path logs\app.log -Pattern "<requestId>"
```

## Notas finais

- Os dados vivem **apenas em memória**: reiniciar a aplicação descarta alterações e recarrega os dados de teste.
- Troque `JWT_SECRET` por um valor forte fora do ambiente de desenvolvimento.
- Rotas de escrita de produtos exigem apenas um usuário autenticado (não há perfis/papéis de administrador).
