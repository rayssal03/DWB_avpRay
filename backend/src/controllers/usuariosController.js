import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as usuariosModel from "../models/usuariosModel.js";

export async function cadastrarUsuario(req, res) {
  const { nome, email, senha } = req.body ?? {};

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    nome.trim().length > 100 ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    email.trim().length > 191 ||
    typeof senha !== "string" ||
    senha.length < 8 ||
    Buffer.byteLength(senha, "utf8") > 72
  ) {
    return res.status(400).json({
      message: "Informe nome, email válido e senha entre 8 e 72 bytes."
    });
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const emailNormalizado = email.trim().toLowerCase();

  try {
    const usuario = await usuariosModel.cadastrarUsuario({
      nome: nome.trim(),
      email: emailNormalizado,
      senhaHash
    });

    res.status(201).json({
      message: "Usuário cadastrado com sucesso",
      usuario
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Já existe um usuário cadastrado com este email."
      });
    }

    throw error;
  }
}

export async function login(req, res) {
  const { email, senha } = req.body ?? {};

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof senha !== "string" ||
    !senha ||
    Buffer.byteLength(senha, "utf8") > 72
  ) {
    return res.status(400).json({
      message: "Informe um email válido e uma senha."
    });
  }

  const usuario = await usuariosModel.buscarPorEmail(
    email.trim().toLowerCase()
  );

  if (!usuario) {
    return res.status(401).json({
      message: "Email ou senha inválidos"
    });
  }

  const senhaCorreta = await bcrypt.compare(senha, usuario.senhaHash);

  if (!senhaCorreta) {
    return res.status(401).json({
      message: "Email ou senha inválidos"
    });
  }

  const token = jwt.sign(
    { sub: usuario.id },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({
    message: "Login efetuado com sucesso.",
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email
    }
  });
}
