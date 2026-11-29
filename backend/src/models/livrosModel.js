import prisma from "../config/prisma.js";

export function criarLivro({ nome, genero }) {
  return prisma.livro.create({
    data: {
      nome,
      genero
    }
  });
}

export function listarTodos() {
  return prisma.livro.findMany({
    orderBy: {
      id: "asc"
    }
  });
}

export function listarLivroPorId(id) {
  return prisma.livro.findUnique({
    where: { id }
  });
}

export function editarLivro(id, dados) {
  return prisma.livro.update({
    where: { id },
    data: dados
  });
}

export function excluirLivro(id) {
  return prisma.livro.delete({
    where: { id }
  });
}
