import { useState } from "react";
import api, { mensagemErroApi } from "../api";

export default function Login({ mensagem, onLogin, onIrParaCadastro }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(evento) {
    evento.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const resposta = await api.post("/usuarios/login", { email, senha });
      const token = resposta.data?.token;

      if (!token) {
        setErro("A API não retornou um token de autenticação.");
        return;
      }

      onLogin(token);
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível fazer login."));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <h1>Biblioteca</h1>
          <p>Entre para gerenciar seus livros.</p>
        </header>

        <div className="auth-body">
          {mensagem && (
            <p role="status" className="mensagem-alerta mensagem-sucesso">
              {mensagem}
            </p>
          )}

          <form onSubmit={entrar} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email">
              E-mail
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-senha">Senha</label>
              <input
                id="login-senha"
                type="password"
                autoComplete="current-password"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                required
              />
            </div>

            {erro && (
              <p role="alert" className="mensagem-alerta mensagem-erro">
                {erro}
              </p>
            )}

            <button type="submit" disabled={carregando} className="btn-vinho">
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <p className="auth-footer">
            Ainda não tem conta?{" "}
            <button type="button" onClick={onIrParaCadastro}>
              Cadastre-se
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
