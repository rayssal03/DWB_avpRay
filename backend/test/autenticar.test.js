import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import autenticar from "../src/middlewares/autenticar.js";

process.env.JWT_SECRET = "chave-de-teste-nao-utilizar-em-producao";

function criarResposta() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test("rejeita requisições sem token", () => {
  const res = criarResposta();

  autenticar({ headers: {} }, res, () => {
    assert.fail("next não deveria ser chamado");
  });

  assert.equal(res.statusCode, 401);
});

test("aceita token válido e disponibiliza o ID do usuário", () => {
  const token = jwt.sign(
    { sub: "usuario-teste" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  const req = {
    headers: {
      authorization: `Bearer ${token}`
    }
  };
  const res = criarResposta();
  let nextChamado = false;

  autenticar(req, res, () => {
    nextChamado = true;
  });

  assert.equal(nextChamado, true);
  assert.equal(req.usuarioId, "usuario-teste");
});

test("rejeita tokens inválidos ou expirados", () => {
  const tokens = [
    "inválido",
    jwt.sign(
      { sub: "usuario-teste" },
      process.env.JWT_SECRET,
      { expiresIn: -1 }
    )
  ];

  for (const token of tokens) {
    const res = criarResposta();

    autenticar(
      { headers: { authorization: `Bearer ${token}` } },
      res,
      () => assert.fail("next não deveria ser chamado")
    );

    assert.equal(res.statusCode, 401);
  }
});
