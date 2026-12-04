# Relatório — Conformidade das respostas com o JSON Schema (Swagger)

- **API:** http://localhost:3000
- **Fonte dos schemas:** `src/docs/swagger.json` (OpenAPI 3.0.3)
- **Execução:** 2026-12-03T00:45:07.748Z
- **Escopo:** apenas verificação do JSON Schema da resposta para cada combinação operação (verbo + endpoint) × status code documentado.

## Critérios de verificação

Para cada teste, a resposta foi validada contra o schema documentado para o status code retornado:

1. O status code retornado é o status-alvo do teste e está documentado no Swagger para a operação.
2. Quando o Swagger documenta corpo JSON: `Content-Type` é `application/json` e o corpo é JSON válido.
3. Tipos (`string`, `integer`, `number`, `object`, `array`), `enum`, `format` (`date-time`) e itens de arrays conferem com o schema (com `$ref` resolvidos).
4. Quando o Swagger não documenta corpo (ex.: 204), a resposta não deve trazer corpo.

Classificação:
- **PASSOU** — nenhuma divergência.
- **PASSOU COM RESSALVAS** — válido pelo JSON Schema, mas há propriedade documentada ausente ou propriedade não documentada presente (o schema não define `required`/`additionalProperties`, então isso não é violação formal).
- **FALHOU** — violação do schema ou do status documentado.

## Resumo

| Resultado | Qtd |
|---|---|
| PASSOU | 19 |
| PASSOU COM RESSALVAS | 19 |
| FALHOU | 0 |
| **Total executado** | **38** |
| Não executado | 1 (`GET /health` → 503) |

| ID | Operação | Status alvo | Status recebido | Resultado |
|---|---|---|---|---|
| [CT01](#ct01) | `GET /health` | 200 | 200 | PASSOU |
| [CT02](#ct02) | `POST /auth/register` | 201 | 201 | PASSOU |
| [CT03](#ct03) | `POST /auth/register` | 400 | 400 | PASSOU |
| [CT04](#ct04) | `POST /auth/register` | 409 | 409 | PASSOU COM RESSALVAS |
| [CT05](#ct05) | `POST /auth/login` | 200 | 200 | PASSOU |
| [CT06](#ct06) | `POST /auth/login` | 400 | 400 | PASSOU COM RESSALVAS |
| [CT07](#ct07) | `POST /auth/login` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT08](#ct08) | `GET /auth/me` | 200 | 200 | PASSOU |
| [CT09](#ct09) | `GET /auth/me` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT10](#ct10) | `GET /products` | 200 | 200 | PASSOU |
| [CT11](#ct11) | `POST /products` | 201 | 201 | PASSOU |
| [CT12](#ct12) | `POST /products` | 400 | 400 | PASSOU |
| [CT13](#ct13) | `POST /products` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT14](#ct14) | `GET /products/{id}` | 200 | 200 | PASSOU |
| [CT15](#ct15) | `GET /products/{id}` | 400 | 400 | PASSOU COM RESSALVAS |
| [CT16](#ct16) | `GET /products/{id}` | 404 | 404 | PASSOU COM RESSALVAS |
| [CT17](#ct17) | `PUT /products/{id}` | 200 | 200 | PASSOU |
| [CT18](#ct18) | `PUT /products/{id}` | 400 | 400 | PASSOU |
| [CT19](#ct19) | `PUT /products/{id}` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT20](#ct20) | `PUT /products/{id}` | 404 | 404 | PASSOU COM RESSALVAS |
| [CT21](#ct21) | `DELETE /products/{id}` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT22](#ct22) | `DELETE /products/{id}` | 204 | 204 | PASSOU |
| [CT23](#ct23) | `DELETE /products/{id}` | 404 | 404 | PASSOU COM RESSALVAS |
| [CT24](#ct24) | `POST /purchases` | 201 | 201 | PASSOU |
| [CT25](#ct25) | `POST /purchases` | 400 | 400 | PASSOU |
| [CT26](#ct26) | `POST /purchases` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT27](#ct27) | `POST /purchases` | 404 | 404 | PASSOU |
| [CT28](#ct28) | `POST /purchases` | 422 | 422 | PASSOU |
| [CT29](#ct29) | `GET /purchases` | 200 | 200 | PASSOU |
| [CT30](#ct30) | `GET /purchases` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT31](#ct31) | `GET /purchases/{id}` | 200 | 200 | PASSOU |
| [CT32](#ct32) | `GET /purchases/{id}` | 400 | 400 | PASSOU COM RESSALVAS |
| [CT33](#ct33) | `GET /purchases/{id}` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT34](#ct34) | `GET /purchases/{id}` | 404 | 404 | PASSOU COM RESSALVAS |
| [CT35](#ct35) | `PATCH /purchases/{id}/cancel` | 200 | 200 | PASSOU |
| [CT36](#ct36) | `PATCH /purchases/{id}/cancel` | 401 | 401 | PASSOU COM RESSALVAS |
| [CT37](#ct37) | `PATCH /purchases/{id}/cancel` | 404 | 404 | PASSOU COM RESSALVAS |
| [CT38](#ct38) | `PATCH /purchases/{id}/cancel` | 409 | 409 | PASSOU COM RESSALVAS |
| — | `GET /health` | 503 | — | NÃO EXECUTADO |

## Possíveis erros identificados

1. **Nenhuma violação de JSON Schema foi encontrada.** Todos os 38 testes executados retornaram o status esperado, com `Content-Type: application/json` e corpo compatível com o schema documentado (204 sem corpo, como documentado).
2. **Campo `details` do schema `Error` ausente em 19 respostas de erro** (401, 404, 409 e alguns 400). Como `details` não é `required`, isso é permitido, mas o Swagger poderia deixar claro que o campo só aparece em erros de validação (400) e de estoque (422).
3. **Schemas de resposta permissivos:** nenhum schema de resposta declara `required` nem `additionalProperties: false`. Na prática, qualquer objeto (até `{}`) passaria como `Error`, `User`, `Product`, `Purchase` etc. A validação, portanto, garante tipos/formatos dos campos presentes, mas não garante a presença deles. Recomenda-se declarar `required` (ex.: `error` e `requestId` em `Error`; `id`, `name`, `price`, `stock` em `Product`).
4. **`GET /health` → 503 não verificado:** o status só ocorre com o banco indisponível, condição que não pode ser provocada via requisição sem alterar a aplicação.

## Detalhamento dos testes

### CT01

**Operação:** `GET /health` — status alvo **200** (API saudável) — **PASSOU**

**1) Requisição enviada**

```http
GET http://localhost:3000/health

```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "UP",
        "DOWN"
      ]
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer"
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "UP",
                "DOWN"
              ]
            },
            "type": {
              "type": "string",
              "example": "in-memory"
            },
            "records": {
              "type": "object",
              "example": {
                "users": 10,
                "products": 25,
                "purchases": 40
              }
            }
          }
        },
        "memory": {
          "type": "object",
          "properties": {
            "rssMb": {
              "type": "integer"
            },
            "heapUsedMb": {
              "type": "integer"
            }
          }
        }
      }
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "status": "UP",
  "timestamp": "2026-12-03T00:44:38.754Z",
  "uptimeSeconds": 83975,
  "checks": {
    "database": {
      "status": "UP",
      "type": "in-memory",
      "records": {
        "users": 4,
        "products": 8,
        "purchases": 3
      }
    },
    "memory": {
      "rssMb": 17,
      "heapUsedMb": 10
    }
  }
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT02

**Operação:** `POST /auth/register` — status alvo **201** (Usuário cadastrado) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Usuário Schema",
  "email": "schema.1796258678669@compras.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado (201)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Nome do Usuário"
    },
    "email": {
      "type": "string",
      "example": "usuario@exemplo.com"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 201, `application/json; charset=utf-8`

```json
{
  "id": 5,
  "name": "Usuário Schema",
  "email": "schema.1796258678669@compras.com",
  "createdAt": "2026-12-03T00:44:38.827Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT03

**Operação:** `POST /auth/register` — status alvo **400** (Requisição inválida) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "A",
  "email": "email-invalido",
  "password": "123"
}
```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "Dados de cadastro inválidos",
  "details": [
    "name é obrigatório e deve ter ao menos 2 caracteres",
    "email é obrigatório e deve ser válido",
    "password é obrigatório e deve ter ao menos 6 caracteres"
  ],
  "requestId": "8df5dec5-7ea2-43c1-93aa-6e5a59db788d"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT04

**Operação:** `POST /auth/register` — status alvo **409** (Email já cadastrado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Ana Souza",
  "email": "ana@compras.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado (409)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 409, `application/json; charset=utf-8`

```json
{
  "error": "Email já cadastrado",
  "requestId": "b3418cf5-de2f-428c-8310-552650284288"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT05

**Operação:** `POST /auth/login` — status alvo **200** (Login realizado) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@compras.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Nome do Usuário"
        },
        "email": {
          "type": "string",
          "example": "usuario@exemplo.com"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "token": "eyJhbGciOiJI...<JWT truncado>",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Ana Souza",
    "email": "ana@compras.com",
    "createdAt": "2026-12-02T01:25:04.019Z"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT06

**Operação:** `POST /auth/login` — status alvo **400** (Requisição inválida) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{}
```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "email e password são obrigatórios",
  "requestId": "48e410f1-d3e3-41e7-aee1-d68675efb0e2"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT07

**Operação:** `POST /auth/login` — status alvo **401** (Email ou senha inválidos) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@compras.com",
  "password": "senhaErrada"
}
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Email ou senha inválidos",
  "requestId": "ba8b2adf-71bc-4e0b-b97c-a5d6a1db7eae"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT08

**Operação:** `GET /auth/me` — status alvo **200** (Usuário autenticado) — **PASSOU**

**1) Requisição enviada**

```http
GET http://localhost:3000/auth/me
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Nome do Usuário"
    },
    "email": {
      "type": "string",
      "example": "usuario@exemplo.com"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "id": 1,
  "name": "Ana Souza",
  "email": "ana@compras.com",
  "createdAt": "2026-12-02T01:25:04.019Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT09

**Operação:** `GET /auth/me` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/auth/me
Authorization: Bearer token-invalido
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "a1e42f00-a4b9-4e86-b636-55f56d417671"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT10

**Operação:** `GET /products` — status alvo **200** (Lista de produtos) — **PASSOU**

**1) Requisição enviada**

```http
GET http://localhost:3000/products

```

**2) JSON Schema esperado (200)**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "name": {
        "type": "string",
        "example": "Produto Exemplo"
      },
      "description": {
        "type": "string",
        "example": "Descrição do produto"
      },
      "price": {
        "type": "number",
        "example": 10
      },
      "stock": {
        "type": "integer",
        "example": 50
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
[
  {
    "id": 1,
    "name": "Arroz Integral 1kg",
    "description": "Arroz integral tipo 1",
    "price": 8.9,
    "stock": 98,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 2,
    "name": "Feijão Carioca 1kg",
    "description": "Feijão carioca tipo 1",
    "price": 7.5,
    "stock": 79,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 3,
    "name": "Café Torrado 500g",
    "description": "Café torrado e moído",
    "price": 18.9,
    "stock": 49,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 4,
    "name": "Leite Integral 1L",
    "description": "Leite UHT integral",
    "price": 5.49,
    "stock": 114,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 5,
    "name": "Azeite Extra Virgem 500ml",
    "description": "Azeite de oliva extra virgem",
    "price": 32.9,
    "stock": 29,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 6,
    "name": "Detergente 500ml",
    "description": "Detergente líquido neutro",
    "price": 2.99,
    "stock": 197,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 7,
    "name": "Papel Higiênico 12un",
    "description": "Folha dupla",
    "price": 21.9,
    "stock": 39,
    "createdAt": "2026-12-02T01:25:04.051Z"
  },
  {
    "id": 8,
    "name": "Chocolate ao Leite 90g",
    "description": "Barra de chocolate ao leite",
    "price": 6.5,
    "stock": 0,
    "createdAt": "2026-12-02T01:25:04.052Z"
  }
]
```

**4) Possíveis erros identificados**

- Nenhum.

### CT11

**Operação:** `POST /products` — status alvo **201** (Produto criado) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/products
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "name": "Produto Schema",
  "description": "Criado no teste de schema",
  "price": 15.5,
  "stock": 10
}
```

**2) JSON Schema esperado (201)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Produto Exemplo"
    },
    "description": {
      "type": "string",
      "example": "Descrição do produto"
    },
    "price": {
      "type": "number",
      "example": 10
    },
    "stock": {
      "type": "integer",
      "example": 50
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 201, `application/json; charset=utf-8`

```json
{
  "id": 9,
  "name": "Produto Schema",
  "description": "Criado no teste de schema",
  "price": 15.5,
  "stock": 10,
  "createdAt": "2026-12-03T00:44:38.899Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT12

**Operação:** `POST /products` — status alvo **400** (Requisição inválida) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/products
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "name": "X",
  "price": -1,
  "stock": -1
}
```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "Dados de produto inválidos",
  "details": [
    "name é obrigatório e deve ter ao menos 2 caracteres",
    "price é obrigatório e deve ser um número maior que zero",
    "stock é obrigatório e deve ser um inteiro maior ou igual a zero"
  ],
  "requestId": "ec239677-cfa4-4850-96fb-dbce0182e8c7"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT13

**Operação:** `POST /products` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
POST http://localhost:3000/products
Content-Type: application/json
Authorization: Bearer token-invalido

{
  "name": "Produto Sem Auth",
  "price": 10,
  "stock": 1
}
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "f0330f1c-c313-4f69-8c3a-772657a3c69b"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT14

**Operação:** `GET /products/{id}` — status alvo **200** (Produto) — **PASSOU**

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1

```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Produto Exemplo"
    },
    "description": {
      "type": "string",
      "example": "Descrição do produto"
    },
    "price": {
      "type": "number",
      "example": 10
    },
    "stock": {
      "type": "integer",
      "example": 50
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "id": 1,
  "name": "Arroz Integral 1kg",
  "description": "Arroz integral tipo 1",
  "price": 8.9,
  "stock": 98,
  "createdAt": "2026-12-02T01:25:04.051Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT15

**Operação:** `GET /products/{id}` — status alvo **400** (Requisição inválida) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/products/abc

```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "id deve ser um inteiro positivo",
  "requestId": "05fc1eab-dfc3-4319-87ac-0cb219b17843"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT16

**Operação:** `GET /products/{id}` — status alvo **404** (Recurso não encontrado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/products/999999

```

**2) JSON Schema esperado (404)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 404, `application/json; charset=utf-8`

```json
{
  "error": "Produto não encontrado",
  "requestId": "a4520f67-8a3e-4208-bd1a-1055ce318788"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT17

**Operação:** `PUT /products/{id}` — status alvo **200** (Produto atualizado) — **PASSOU**

**1) Requisição enviada**

```http
PUT http://localhost:3000/products/9
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "price": 16.9
}
```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Produto Exemplo"
    },
    "description": {
      "type": "string",
      "example": "Descrição do produto"
    },
    "price": {
      "type": "number",
      "example": 10
    },
    "stock": {
      "type": "integer",
      "example": 50
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "id": 9,
  "name": "Produto Schema",
  "description": "Criado no teste de schema",
  "price": 16.9,
  "stock": 10,
  "createdAt": "2026-12-03T00:44:38.899Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT18

**Operação:** `PUT /products/{id}` — status alvo **400** (Requisição inválida) — **PASSOU**

**1) Requisição enviada**

```http
PUT http://localhost:3000/products/9
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "price": -5
}
```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "Dados de produto inválidos",
  "details": [
    "price é obrigatório e deve ser um número maior que zero"
  ],
  "requestId": "d3edaa30-a9f7-41e5-8fad-8aa8b48c8392"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT19

**Operação:** `PUT /products/{id}` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
PUT http://localhost:3000/products/9
Content-Type: application/json
Authorization: Bearer token-invalido

{
  "price": 16.9
}
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "4bf74a60-f0dd-4971-9afc-e752c3c64b99"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT20

**Operação:** `PUT /products/{id}` — status alvo **404** (Recurso não encontrado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
PUT http://localhost:3000/products/999999
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "price": 16.9
}
```

**2) JSON Schema esperado (404)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 404, `application/json; charset=utf-8`

```json
{
  "error": "Produto não encontrado",
  "requestId": "edfef0ef-3ad5-4f91-9129-9dab9a171549"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT21

**Operação:** `DELETE /products/{id}` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
DELETE http://localhost:3000/products/9
Authorization: Bearer token-invalido
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "e23a125b-1fdd-4cfb-ada6-93e1b3abaad7"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT22

**Operação:** `DELETE /products/{id}` — status alvo **204** (Produto removido) — **PASSOU**

**1) Requisição enviada**

```http
DELETE http://localhost:3000/products/9
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (204)**

_Sem corpo documentado._

**3) Resposta recebida** — status 204

_Sem corpo._

**4) Possíveis erros identificados**

- Nenhum.

### CT23

**Operação:** `DELETE /products/{id}` — status alvo **404** (Recurso não encontrado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
DELETE http://localhost:3000/products/999999
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (404)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 404, `application/json; charset=utf-8`

```json
{
  "error": "Produto não encontrado",
  "requestId": "f2d32ed0-6c6c-40e8-95c9-e2035e2e71d8"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT24

**Operação:** `POST /purchases` — status alvo **201** (Compra realizada) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    },
    {
      "productId": 3,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

**2) JSON Schema esperado (201)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 4
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "productName": {
            "type": "string",
            "example": "Produto Exemplo"
          },
          "unitPrice": {
            "type": "number",
            "example": 10
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "example": 20
          }
        }
      }
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "PIX",
        "CREDIT_CARD",
        "DEBIT_CARD",
        "BOLETO"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "COMPLETED",
        "CANCELLED"
      ]
    },
    "total": {
      "type": "number",
      "example": 20
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 201, `application/json; charset=utf-8`

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Integral 1kg",
      "unitPrice": 8.9,
      "quantity": 1,
      "subtotal": 8.9
    },
    {
      "productId": 3,
      "productName": "Café Torrado 500g",
      "unitPrice": 18.9,
      "quantity": 1,
      "subtotal": 18.9
    }
  ],
  "paymentMethod": "PIX",
  "status": "COMPLETED",
  "total": 27.8,
  "createdAt": "2026-12-03T00:44:38.931Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT25

**Operação:** `POST /purchases` — status alvo **400** (Requisição inválida) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "items": [],
  "paymentMethod": "DINHEIRO"
}
```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "Dados de compra inválidos",
  "details": [
    "items é obrigatório e deve ser uma lista com ao menos 1 produto",
    "paymentMethod deve ser um de: PIX, CREDIT_CARD, DEBIT_CARD, BOLETO"
  ],
  "requestId": "9467adea-96ae-4a1e-81f4-d69adeea19eb"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT26

**Operação:** `POST /purchases` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer token-invalido

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "baf37fa4-e0ad-44c2-8b7c-1266ea13e571"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT27

**Operação:** `POST /purchases` — status alvo **404** (Algum produto não existe) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "items": [
    {
      "productId": 999999,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

**2) JSON Schema esperado (404)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 404, `application/json; charset=utf-8`

```json
{
  "error": "Não foi possível realizar a compra",
  "details": [
    "Produto 999999 não encontrado"
  ],
  "requestId": "b6579738-247e-4317-b716-b2883b5a4e34"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT28

**Operação:** `POST /purchases` — status alvo **422** (Estoque insuficiente) — **PASSOU**

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token válido>

{
  "items": [
    {
      "productId": 8,
      "quantity": 1
    }
  ],
  "paymentMethod": "PIX"
}
```

**2) JSON Schema esperado (422)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 422, `application/json; charset=utf-8`

```json
{
  "error": "Não foi possível realizar a compra",
  "details": [
    "Estoque insuficiente para \"Chocolate ao Leite 90g\" (disponível: 0, solicitado: 1)"
  ],
  "requestId": "98051b81-b9eb-43a6-a29a-5324052d2723"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT29

**Operação:** `GET /purchases` — status alvo **200** (Lista de compras) — **PASSOU**

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (200)**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 4
      },
      "userId": {
        "type": "integer",
        "example": 1
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer",
              "example": 1
            },
            "productName": {
              "type": "string",
              "example": "Produto Exemplo"
            },
            "unitPrice": {
              "type": "number",
              "example": 10
            },
            "quantity": {
              "type": "integer",
              "example": 2
            },
            "subtotal": {
              "type": "number",
              "example": 20
            }
          }
        }
      },
      "paymentMethod": {
        "type": "string",
        "enum": [
          "PIX",
          "CREDIT_CARD",
          "DEBIT_CARD",
          "BOLETO"
        ]
      },
      "status": {
        "type": "string",
        "enum": [
          "COMPLETED",
          "CANCELLED"
        ]
      },
      "total": {
        "type": "number",
        "example": 20
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Integral 1kg",
        "unitPrice": 8.9,
        "quantity": 2,
        "subtotal": 17.8
      },
      {
        "productId": 2,
        "productName": "Feijão Carioca 1kg",
        "unitPrice": 7.5,
        "quantity": 1,
        "subtotal": 7.5
      },
      {
        "productId": 4,
        "productName": "Leite Integral 1L",
        "unitPrice": 5.49,
        "quantity": 6,
        "subtotal": 32.94
      }
    ],
    "paymentMethod": "PIX",
    "status": "COMPLETED",
    "total": 58.24,
    "createdAt": "2026-12-02T01:25:04.053Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 3,
        "productName": "Café Torrado 500g",
        "unitPrice": 18.9,
        "quantity": 1,
        "subtotal": 18.9
      },
      {
        "productId": 5,
        "productName": "Azeite Extra Virgem 500ml",
        "unitPrice": 32.9,
        "quantity": 1,
        "subtotal": 32.9
      }
    ],
    "paymentMethod": "CREDIT_CARD",
    "status": "COMPLETED",
    "total": 51.8,
    "createdAt": "2026-12-02T01:25:04.053Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Integral 1kg",
        "unitPrice": 8.9,
        "quantity": 1,
        "subtotal": 8.9
      },
      {
        "productId": 3,
        "productName": "Café Torrado 500g",
        "unitPrice": 18.9,
        "quantity": 1,
        "subtotal": 18.9
      }
    ],
    "paymentMethod": "PIX",
    "status": "COMPLETED",
    "total": 27.8,
    "createdAt": "2026-12-03T00:44:38.931Z"
  }
]
```

**4) Possíveis erros identificados**

- Nenhum.

### CT30

**Operação:** `GET /purchases` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer token-invalido
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "f71cef32-5269-4ca9-ba05-bb19a8d18387"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT31

**Operação:** `GET /purchases/{id}` — status alvo **200** (Compra) — **PASSOU**

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 4
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "productName": {
            "type": "string",
            "example": "Produto Exemplo"
          },
          "unitPrice": {
            "type": "number",
            "example": 10
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "example": 20
          }
        }
      }
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "PIX",
        "CREDIT_CARD",
        "DEBIT_CARD",
        "BOLETO"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "COMPLETED",
        "CANCELLED"
      ]
    },
    "total": {
      "type": "number",
      "example": 20
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Integral 1kg",
      "unitPrice": 8.9,
      "quantity": 2,
      "subtotal": 17.8
    },
    {
      "productId": 2,
      "productName": "Feijão Carioca 1kg",
      "unitPrice": 7.5,
      "quantity": 1,
      "subtotal": 7.5
    },
    {
      "productId": 4,
      "productName": "Leite Integral 1L",
      "unitPrice": 5.49,
      "quantity": 6,
      "subtotal": 32.94
    }
  ],
  "paymentMethod": "PIX",
  "status": "COMPLETED",
  "total": 58.24,
  "createdAt": "2026-12-02T01:25:04.053Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT32

**Operação:** `GET /purchases/{id}` — status alvo **400** (Requisição inválida) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/abc
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (400)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 400, `application/json; charset=utf-8`

```json
{
  "error": "id deve ser um inteiro positivo",
  "requestId": "f35c67fe-e8a3-4684-b9e9-20f0c7070806"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT33

**Operação:** `GET /purchases/{id}` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer token-invalido
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "1e457ab8-3691-4fc6-85de-87be0996f8d5"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT34

**Operação:** `GET /purchases/{id}` — status alvo **404** (Recurso não encontrado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/999999
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (404)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 404, `application/json; charset=utf-8`

```json
{
  "error": "Compra não encontrada",
  "requestId": "6d686df0-0376-4a2f-b530-931a747287e3"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT35

**Operação:** `PATCH /purchases/{id}/cancel` — status alvo **200** (Compra cancelada) — **PASSOU**

**1) Requisição enviada**

```http
PATCH http://localhost:3000/purchases/4/cancel
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (200)**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 4
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer",
            "example": 1
          },
          "productName": {
            "type": "string",
            "example": "Produto Exemplo"
          },
          "unitPrice": {
            "type": "number",
            "example": 10
          },
          "quantity": {
            "type": "integer",
            "example": 2
          },
          "subtotal": {
            "type": "number",
            "example": 20
          }
        }
      }
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "PIX",
        "CREDIT_CARD",
        "DEBIT_CARD",
        "BOLETO"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "COMPLETED",
        "CANCELLED"
      ]
    },
    "total": {
      "type": "number",
      "example": 20
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) Resposta recebida** — status 200, `application/json; charset=utf-8`

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Integral 1kg",
      "unitPrice": 8.9,
      "quantity": 1,
      "subtotal": 8.9
    },
    {
      "productId": 3,
      "productName": "Café Torrado 500g",
      "unitPrice": 18.9,
      "quantity": 1,
      "subtotal": 18.9
    }
  ],
  "paymentMethod": "PIX",
  "status": "CANCELLED",
  "total": 27.8,
  "createdAt": "2026-12-03T00:44:38.931Z"
}
```

**4) Possíveis erros identificados**

- Nenhum.

### CT36

**Operação:** `PATCH /purchases/{id}/cancel` — status alvo **401** (Token ausente, inválido ou expirado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
PATCH http://localhost:3000/purchases/4/cancel
Authorization: Bearer token-invalido
```

**2) JSON Schema esperado (401)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 401, `application/json; charset=utf-8`

```json
{
  "error": "Token inválido",
  "requestId": "dd6a9b1d-169a-452b-abc5-0ccad79139d6"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT37

**Operação:** `PATCH /purchases/{id}/cancel` — status alvo **404** (Recurso não encontrado) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
PATCH http://localhost:3000/purchases/999999/cancel
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (404)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 404, `application/json; charset=utf-8`

```json
{
  "error": "Compra não encontrada",
  "requestId": "7bbca2a2-4a08-48bf-baad-b3c66fa44824"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### CT38

**Operação:** `PATCH /purchases/{id}/cancel` — status alvo **409** (Compra já cancelada) — **PASSOU COM RESSALVAS**

**1) Requisição enviada**

```http
PATCH http://localhost:3000/purchases/4/cancel
Authorization: Bearer <token válido>
```

**2) JSON Schema esperado (409)**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Dados de compra inválidos"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "example": [
        "items[0].quantity deve ser um inteiro maior que zero"
      ]
    },
    "requestId": {
      "type": "string",
      "example": "0f8f7b9c-2f0e-4c9e-9f7e-1d2a3b4c5d6e"
    }
  }
}
```

**3) Resposta recebida** — status 409, `application/json; charset=utf-8`

```json
{
  "error": "Compra já está cancelada",
  "requestId": "4893e10f-5260-4ba3-9e50-270c1307f2e9"
}
```

**4) Possíveis erros identificados**

- ⚠️ $: propriedade documentada "details" ausente na resposta

### GET /health → 503 (não executado)

**JSON Schema esperado (503)**

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "UP",
        "DOWN"
      ]
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer"
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "UP",
                "DOWN"
              ]
            },
            "type": {
              "type": "string",
              "example": "in-memory"
            },
            "records": {
              "type": "object",
              "example": {
                "users": 10,
                "products": 25,
                "purchases": 40
              }
            }
          }
        },
        "memory": {
          "type": "object",
          "properties": {
            "rssMb": {
              "type": "integer"
            },
            "heapUsedMb": {
              "type": "integer"
            }
          }
        }
      }
    }
  }
}
```

Não executado: a API só retorna 503 quando o banco está indisponível, o que não é possível provocar por requisição.

## Observações sobre os dados

- O token de Ana (`ana@compras.com`) foi obtido via `POST /auth/login` antes dos testes; o token real foi omitido do relatório.
- Os testes criaram dados na base em memória: 1 usuário (`schema.<timestamp>@compras.com`), 1 produto (criado e removido em seguida) e 1 compra de Ana (criada e cancelada, com estoque devolvido). Reiniciar a API restaura os dados de teste originais.
