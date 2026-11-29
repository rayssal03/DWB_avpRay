# Frontend — Biblioteca de Livros

Aplicação React + Vite para cadastro/login de usuários e gerenciamento de livros
pela API do backend.

## Requisitos

- Node.js e npm
- Backend em execução em `http://localhost:3000`

## Configuração e execução

No diretório `frontend`, instale as dependências e configure a URL da API:

```bash
npm install
copy .env.example .env
npm run dev
```

O `.env.example` usa `VITE_API_URL=/api`. Durante o desenvolvimento, o Vite
encaminha `/api` para `http://localhost:3000`, removendo o prefixo antes de
enviar a requisição ao Express.

Em outro terminal, inicie o backend:

```bash
cd ../backend
npm run dev
```

Para usar outra origem de API, defina `VITE_API_URL` no `.env` do frontend. Em
produção, configure o servidor que hospeda o frontend para encaminhar `/api` ao
backend, ou forneça uma origem com CORS habilitado no backend.

## Funcionalidades

- Cadastro e login pela API.
- JWT mantido em `sessionStorage` e enviado como `Authorization: Bearer <token>`.
- Listagem, cadastro, edição e exclusão de livros.
- Logout e encerramento da sessão após resposta HTTP 401.
- Feedback de carregamento, sucesso, erro e lista vazia.

## Build e lint

```bash
npm run build
npm run lint
```
