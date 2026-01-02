# Deadman Switch API

> **Projeto de Aprendizado** - API desenvolvida para estudo de desenvolvimento backend com Node.js, TypeScript e Prisma. Não é para ser usado de forma séria ou em produção. Apenas um projeto pessoal para aprimorar meus conhecimentos.

Uma API REST para gerenciamento de "Deadman Switches" - mecanismos que disparam ações automáticas caso o usuário não faça check-in dentro de um período definido.

## O que é um Deadman Switch?

Um Deadman Switch é um sistema de segurança que requer ação periódica do usuário (check-in) para evitar que algo aconteça. Se o usuário não fizer check-in dentro do intervalo configurado, o switch "expira" e as mensagens associadas podem ser enviadas.

## Tecnologias Utilizadas

- **[Fastify](https://fastify.io/)** - Framework web rápido e eficiente
- **[TypeScript](https://www.typescriptlang.org/)** - Superset tipado do JavaScript
- **[Prisma](https://www.prisma.io/)** - ORM moderno para Node.js
- **[PostgreSQL](https://www.postgresql.org/)** - Banco de dados relacional
- **[JWT](https://jwt.io/)** - Autenticação via JSON Web Tokens
- **[bcrypt](https://www.npmjs.com/package/bcrypt)** - Hash de senhas

## Estrutura do Projeto

```
src/
├── index.ts           # Ponto de entrada da aplicação
├── routes/
│   ├── auth.ts        # Rotas de autenticação (registro/login)
│   ├── health.ts      # Health check
│   ├── switches.ts    # CRUD de switches
│   └── messages.ts    # CRUD de mensagens
├── hooks/
│   └── authenticate.ts # Middleware de autenticação
├── lib/
│   ├── auth.ts        # Funções de autenticação
│   └── prisma.ts      # Cliente Prisma
└── types/
    └── index.ts       # Definições de tipos TypeScript
```

## Como Executar

### Pré-requisitos

- Node.js 18+
- PostgreSQL
- npm ou yarn

### Instalação

1. Clone o repositório:

```bash
git clone <url-do-repositorio>
cd deadman-switch-api
```

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:

```bash
# Crie um arquivo .env na raiz do projeto
DATABASE_URL="postgresql://usuario:senha@localhost:5432/deadman_switch"
JWT_SECRET="sua-chave-secreta"
```

4. Execute as migrações do banco de dados:

```bash
npx prisma migrate dev
```

5. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O servidor estará rodando em `http://localhost:3000`

## Endpoints da API

### Autenticação

| Método | Rota             | Descrição              |
| ------ | ---------------- | ---------------------- |
| POST   | `/auth/register` | Registrar novo usuário |
| POST   | `/auth/login`    | Login do usuário       |

### Switches

| Método | Rota                    | Descrição                     |
| ------ | ----------------------- | ----------------------------- |
| POST   | `/switches`             | Criar novo switch             |
| GET    | `/switches`             | Listar switches do usuário    |
| GET    | `/switches/expired`     | Listar switches expirados     |
| GET    | `/switches/:id`         | Obter detalhes de um switch   |
| GET    | `/switches/:id/status`  | Verificar status de expiração |
| PATCH  | `/switches/:id`         | Atualizar switch              |
| DELETE | `/switches/:id`         | Deletar switch                |
| POST   | `/switches/:id/checkin` | Fazer check-in no switch      |

### Mensagens

| Método | Rota                               | Descrição                      |
| ------ | ---------------------------------- | ------------------------------ |
| POST   | `/switches/:switchId/messages`     | Criar mensagem em um switch    |
| GET    | `/switches/:switchId/messages`     | Listar mensagens de um switch  |
| GET    | `/switches/:switchId/messages/:id` | Obter detalhes de uma mensagem |
| PATCH  | `/switches/:switchId/messages/:id` | Atualizar mensagem             |
| DELETE | `/switches/:switchId/messages/:id` | Deletar mensagem               |

### Health Check

| Método | Rota      | Descrição               |
| ------ | --------- | ----------------------- |
| GET    | `/health` | Verificar status da API |

## Modelos de Dados

### User

- `id` - UUID único
- `email` - Email do usuário (único)
- `password` - Senha hasheada
- `name` - Nome do usuário

### Switch

- `id` - UUID único
- `name` - Nome do switch
- `description` - Descrição (opcional)
- `intervalDays` - Intervalo em dias para check-in
- `isActive` - Status do switch
- `lastCheckIn` - Data do último check-in
- `userId` - ID do usuário dono

### Message

- `id` - UUID único
- `title` - Título da mensagem
- `content` - Conteúdo da mensagem
- `switchId` - ID do switch associado

## Autenticação

A API utiliza JWT (JSON Web Tokens) para autenticação. Após fazer login, inclua o token no header das requisições:

```
Authorization: Bearer <seu-token-jwt>
```

## Exemplo de Uso

### Registrar usuário

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "usuario@email.com", "password": "senha123", "name": "Meu Nome"}'
```

### Criar um switch

```bash
curl -X POST http://localhost:3000/switches \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name": "Meu Switch", "description": "Descrição", "intervalDays": 7}'
```

## Melhorias Futuras

- Validação de dados com Zod
- Separação da lógica de negócio em camada de services
- Envio de email quando switch expirar
- Job agendado para verificação automática de expiração
- Testes automatizados
- Deploy em ambiente de produção
- Documentação com Swagger/OpenAPI
