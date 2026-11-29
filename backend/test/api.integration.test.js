import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL deve estar configurada para os testes de API.");
}

const databaseHost = new URL(databaseUrl).hostname;

if (!["localhost", "127.0.0.1", "::1"].includes(databaseHost)) {
  throw new Error("Os testes de API só podem usar um banco de dados local.");
}

process.env.JWT_SECRET = `integration-test-${randomUUID()}`;

const [{ default: prisma }, { default: app }] = await Promise.all([
  import("../src/config/prisma.js"),
  import("../src/app.js")
]);

const identificadorTeste = randomUUID();
const email = `integracao-${identificadorTeste}@example.test`;
const senha = `Teste-${identificadorTeste}!`;
const nomeLivro = `Livro de teste ${identificadorTeste}`;
const nomeLivroAtualizado = `${nomeLivro} atualizado`;

let server;
let baseUrl;
let prismaConectado = false;
let token;
let livroId;

async function iniciarServidor() {
  server = app.listen(0, "127.0.0.1");

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
}

async function pararServidor() {
  if (!server) {
    return;
  }

  const servidorAtual = server;
  server = null;
  await new Promise((resolve, reject) => {
    servidorAtual.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

async function requisitar(caminho, { metodo = "GET", corpo, jwt } = {}) {
  const headers = {};

  if (corpo !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (jwt) {
    headers.Authorization = `Bearer ${jwt}`;
  }

  const resposta = await fetch(`${baseUrl}${caminho}`, {
    method: metodo,
    headers,
    body: corpo === undefined ? undefined : JSON.stringify(corpo)
  });

  return {
    status: resposta.status,
    dados: await resposta.json()
  };
}

before(async () => {
  await prisma.$connect();
  prismaConectado = true;
  await iniciarServidor();
});

after(async () => {
  await pararServidor();

  if (prismaConectado) {
    await prisma.livro.deleteMany({
      where: {
        nome: {
          in: [nomeLivro, nomeLivroAtualizado]
        }
      }
    });
    await prisma.usuario.deleteMany({
      where: { email }
    });
    await prisma.$disconnect();
    prismaConectado = false;
  }
});

test("API cobre cadastro, autenticação, CRUD, erros e persistência", async () => {
  const cadastroInvalido = await requisitar("/usuarios", {
    metodo: "POST",
    corpo: { nome: "", email: "inválido", senha: "123" }
  });
  assert.equal(cadastroInvalido.status, 400);

  const cadastro = await requisitar("/usuarios", {
    metodo: "POST",
    corpo: { nome: "Usuário de integração", email, senha }
  });
  assert.equal(cadastro.status, 201);
  assert.equal(cadastro.dados.usuario.email, email);
  assert.equal("senhaHash" in cadastro.dados.usuario, false);

  const loginInvalido = await requisitar("/usuarios/login", {
    metodo: "POST",
    corpo: { email, senha: "senha-incorreta" }
  });
  assert.equal(loginInvalido.status, 401);

  const login = await requisitar("/usuarios/login", {
    metodo: "POST",
    corpo: { email, senha }
  });
  assert.equal(login.status, 200);
  assert.ok(login.dados.token);
  token = login.dados.token;

  const semToken = await requisitar("/livros", {
    metodo: "POST",
    corpo: { nome: nomeLivro, genero: "Teste" }
  });
  assert.equal(semToken.status, 401);

  const cadastroLivroInvalido = await requisitar("/livros", {
    metodo: "POST",
    jwt: token,
    corpo: { nome: "", genero: "" }
  });
  assert.equal(cadastroLivroInvalido.status, 400);

  const cadastroLivro = await requisitar("/livros", {
    metodo: "POST",
    jwt: token,
    corpo: { nome: nomeLivro, genero: "Teste de integração" }
  });
  assert.equal(cadastroLivro.status, 201);
  livroId = cadastroLivro.dados.livro.id;

  const livroConsultado = await requisitar(`/livros/${livroId}`);
  assert.equal(livroConsultado.status, 200);
  assert.equal(livroConsultado.dados.nome, nomeLivro);

  const livros = await requisitar("/livros");
  assert.equal(livros.status, 200);
  assert.ok(livros.dados.some((livro) => livro.id === livroId));

  const idInvalido = await requisitar("/livros/id-invalido");
  assert.equal(idInvalido.status, 400);

  const livroInexistente = await requisitar("/livros/2147483647");
  assert.equal(livroInexistente.status, 404);

  const atualizacao = await requisitar(`/livros/${livroId}`, {
    metodo: "PATCH",
    jwt: token,
    corpo: { nome: nomeLivroAtualizado }
  });
  assert.equal(atualizacao.status, 200);
  assert.equal(atualizacao.dados.livro.nome, nomeLivroAtualizado);

  await pararServidor();
  await prisma.$disconnect();
  prismaConectado = false;
  await prisma.$connect();
  prismaConectado = true;
  await iniciarServidor();

  const persistidoAposReinicio = await requisitar(`/livros/${livroId}`);
  assert.equal(persistidoAposReinicio.status, 200);
  assert.equal(persistidoAposReinicio.dados.nome, nomeLivroAtualizado);

  const exclusaoSemToken = await requisitar(`/livros/${livroId}`, {
    metodo: "DELETE"
  });
  assert.equal(exclusaoSemToken.status, 401);

  const exclusao = await requisitar(`/livros/${livroId}`, {
    metodo: "DELETE",
    jwt: token
  });
  assert.equal(exclusao.status, 200);

  const livroRemovido = await requisitar(`/livros/${livroId}`);
  assert.equal(livroRemovido.status, 404);
});
