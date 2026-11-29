import * as livrosModel from "../models/livrosModel.js";

export async function listarLivros(req, res) {
  const livros = await livrosModel.listarTodos();
  res.json(livros);
}

export async function buscarLivro(req, res) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ mensagem: "ID inválido" });
  }

  const livro = await livrosModel.listarLivroPorId(id);

  if (!livro) {
    return res.status(404).json({ mensagem: "Livro não encontrado" });
  }

  res.json(livro);
}

export async function cadastrarLivro(req, res) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      mensagem: "Informe nome e gênero do livro"
    });
  }

  const { nome, genero } = body;

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    nome.trim().length > 100 ||
    typeof genero !== "string" ||
    !genero.trim() ||
    genero.trim().length > 50
  ) {
    return res.status(400).json({
      mensagem: "Nome (até 100 caracteres) e gênero (até 50) são obrigatórios"
    });
  }

  const livro = await livrosModel.criarLivro({
    nome: nome.trim(),
    genero: genero.trim()
  });

  res.status(201).json({
    mensagem: "Livro cadastrado com sucesso",
    livro
  });
}

export async function editarLivro(req, res) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ mensagem: "ID inválido" });
  }

  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      mensagem: "Informe ao menos nome ou gênero para atualizar"
    });
  }

  const temNome = Object.prototype.hasOwnProperty.call(body, "nome");
  const temGenero = Object.prototype.hasOwnProperty.call(body, "genero");
  const { nome, genero } = body;

  if (!temNome && !temGenero) {
    return res.status(400).json({
      mensagem: "Informe ao menos nome ou gênero para atualizar"
    });
  }

  if (
    (temNome &&
      (typeof nome !== "string" || !nome.trim() || nome.trim().length > 100)) ||
    (temGenero &&
      (typeof genero !== "string" ||
        !genero.trim() ||
        genero.trim().length > 50))
  ) {
    return res.status(400).json({
      mensagem: "Nome deve ter até 100 caracteres e gênero até 50"
    });
  }

  const livroExistente = await livrosModel.listarLivroPorId(id);

  if (!livroExistente) {
    return res.status(404).json({ mensagem: "Livro não encontrado" });
  }

  const livro = await livrosModel.editarLivro(id, {
    ...(temNome && { nome: nome.trim() }),
    ...(temGenero && { genero: genero.trim() })
  });

  res.json({
    mensagem: "Livro atualizado com sucesso",
    livro
  });
}

export async function removerLivro(req, res) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ mensagem: "ID inválido" });
  }

  const livroExistente = await livrosModel.listarLivroPorId(id);

  if (!livroExistente) {
    return res.status(404).json({ mensagem: "Livro não encontrado" });
  }

  await livrosModel.excluirLivro(id);

  res.json({ mensagem: "Livro removido com sucesso" });
}
