import * as livrosModel from "../models/livrosModel.js";

export async function listarLivros(req, res) {
  const livros = await livrosModel.listarTodos();
  res.json(livros);
}

export async function buscarLivro(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ mensagem: "ID inválido" });
  }

  const livro = await livrosModel.listarLivroPorId(id);

  if (!livro) {
    return res.status(404).json({ mensagem: "Livro não encontrado" });
  }

  res.json(livro);
}

export async function cadastrarLivro(req, res) {
  const { nome, genero } = req.body;

  if (!nome || !genero) {
    return res.status(400).json({
      mensagem: "Nome e gênero são obrigatórios"
    });
  }

  const livro = await livrosModel.criarLivro({ nome, genero });

  res.status(201).json({
    mensagem: "Livro cadastrado com sucesso",
    livro
  });
}

export async function editarLivro(req, res) {
  const id = Number(req.params.id);
  const { nome, genero } = req.body;

  if (!Number.isInteger(id)) {
    return res.status(400).json({ mensagem: "ID inválido" });
  }

  const livroExistente = await livrosModel.listarLivroPorId(id);

  if (!livroExistente) {
    return res.status(404).json({ mensagem: "Livro não encontrado" });
  }

  if (!nome && !genero) {
    return res.status(400).json({
      mensagem: "Informe ao menos nome ou gênero"
    });
  }

  const livro = await livrosModel.editarLivro(id, {
    ...(nome && { nome }),
    ...(genero && { genero })
  });

  res.json({
    mensagem: "Livro atualizado com sucesso",
    livro
  });
}

export async function removerLivro(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ mensagem: "ID inválido" });
  }

  const livroExistente = await livrosModel.listarLivroPorId(id);

  if (!livroExistente) {
    return res.status(404).json({ mensagem: "Livro não encontrado" });
  }

  await livrosModel.excluirLivro(id);

  res.json({ mensagem: "Livro removido com sucesso" });
}
