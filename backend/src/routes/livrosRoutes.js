import express from "express";
import autenticar from "../middlewares/autenticar.js";
import {
  buscarLivro,
  cadastrarLivro,
  editarLivro,
  listarLivros,
  removerLivro
} from "../controllers/livrosController.js";

const router = express.Router();

/**
 * @swagger
 * /livros:
 *   get:
 *     summary: Lista todos os livros
 *     tags:
 *       - Livros
 *     responses:
 *       200:
 *         description: Lista de livros
 */
router.get("/", listarLivros);

/**
 * @swagger
 * /livros/{id}:
 *   get:
 *     summary: Busca um livro pelo ID
 *     tags:
 *       - Livros
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Livro encontrado
 *       404:
 *         description: Livro não encontrado
 */
router.get("/:id", buscarLivro);

/**
 * @swagger
 * /livros:
 *   post:
 *     summary: Cadastra um livro
 *     tags:
 *       - Livros
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nome: O Senhor dos Anéis
 *             genero: Fantasia
 *     responses:
 *       201:
 *         description: Livro cadastrado
 *       400:
 *         description: Dados obrigatórios ausentes
 *       401:
 *         description: Token ausente ou inválido
 */
router.post("/", autenticar, cadastrarLivro);

/**
 * @swagger
 * /livros/{id}:
 *   patch:
 *     summary: Atualiza um livro
 *     tags:
 *       - Livros
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             nome: Duna
 *             genero: Ficção científica
 *     responses:
 *       200:
 *         description: Livro atualizado
 *       404:
 *         description: Livro não encontrado
 *       401:
 *         description: Token ausente ou inválido
 */
router.patch("/:id", autenticar, editarLivro);

/**
 * @swagger
 * /livros/{id}:
 *   delete:
 *     summary: Remove um livro
 *     tags:
 *       - Livros
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Livro removido
 *       404:
 *         description: Livro não encontrado
 *       401:
 *         description: Token ausente ou inválido
 */
router.delete("/:id", autenticar, removerLivro);

export default router;
