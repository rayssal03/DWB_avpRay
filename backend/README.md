# Backend — API de livros

## Requisitos

- Node.js e npm
- MySQL ou MariaDB

## Configuração

No diretório `backend`, instale as dependências:

```bash
npm install
```

Copie `.env.example` para `.env` e configure:

- `DATABASE_URL`: URL no formato `mysql://usuario:senha@host:porta/nome_banco`
- `JWT_SECRET`: chave aleatória e privada usada para assinar os tokens

Gere o Prisma Client:

```bash
npx prisma generate
```

As migrations existentes podem ser aplicadas em um banco configurado com:

```bash
npx prisma migrate deploy
```

## Execução

Inicie o servidor em modo de desenvolvimento:

```bash
npm run dev
```

A API fica disponível em `http://localhost:3000`. A documentação Swagger fica em
`http://localhost:3000/api-docs`.

## Rotas principais

- `POST /usuarios`: cadastrar usuário (`nome`, `email`, `senha`)
- `POST /usuarios/login`: autenticar usuário; a resposta inclui o JWT
- `GET /livros`: listar livros
- `GET /livros/:id`: buscar livro por ID
- `POST /livros`: cadastrar livro (exige `Authorization: Bearer <JWT>`)
- `PATCH /livros/:id`: atualizar livro (exige JWT)
- `DELETE /livros/:id`: remover livro (exige JWT)

O cadastro exige senha com pelo menos 8 caracteres. O token de login expira em
uma hora.

## Testes

Execute os testes automatizados:

```bash
npm test
```

Para validar os endpoints com o banco configurado em `.env`, incluindo cadastro,
login, CRUD, respostas de erro e persistência após reconectar a API:

```bash
npm run test:api
```

Esse teste exige um banco local acessível e cria registros identificados como
teste, removendo-os ao terminar. Ele se recusa a executar quando `DATABASE_URL`
aponta para um host remoto.
