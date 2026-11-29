import { useState } from "react";
import api, { mensagemErroApi } from "../api";

export default function CadastrarUsuario({ onIrParaLogin, onVoltar }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");
    setSucesso("");

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem!");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await api.post("/usuarios", { nome, email, senha });
      setSucesso(resposta.data?.message || "Usuário cadastrado com sucesso.");
      setNome("");
      setEmail("");
      setSenha("");
      setConfirmarSenha("");
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível cadastrar o usuário."));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <h1>Criar uma conta</h1>
          <p>Preencha os dados para se cadastrar.</p>
        </header>

        <div className="auth-body">
          {sucesso ? (
            <div>
              <p role="status" className="mensagem-alerta mensagem-sucesso">
                {sucesso}
              </p>
              <button
                type="button"
                onClick={onIrParaLogin}
                className="btn-vinho"
              >
                Ir para login
              </button>
            </div>
          ) : (
            <form onSubmit={cadastrar} className="auth-form">
              <div className="form-group">
                <label htmlFor="nome">Nome completo</label>
                <input
                  id="nome"
                  type="text"
                  value={nome}
                  onChange={(evento) => setNome(evento.target.value)}
                  placeholder="Digite seu nome"
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(evento) => setEmail(evento.target.value)}
                  placeholder="seu@email.com"
                  maxLength={191}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="senha">Senha</label>
                <input
                  id="senha"
                  type="password"
                  value={senha}
                  onChange={(evento) => setSenha(evento.target.value)}
                  placeholder="Digite uma senha"
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmarSenha">Confirmar senha</label>
                <input
                  id="confirmarSenha"
                  type="password"
                  value={confirmarSenha}
                  onChange={(evento) => setConfirmarSenha(evento.target.value)}
                  placeholder="Digite a senha novamente"
                  maxLength={72}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={carregando}
                className="btn-vinho"
              >
                {carregando ? "Cadastrando..." : "Criar conta"}
              </button>
            </form>
          )}

          {erro && (
            <p role="alert" className="mensagem-alerta mensagem-erro">
              {erro}
            </p>
          )}

          <p className="auth-footer">
            Já tem conta?{" "}
            <button type="button" onClick={onVoltar}>
              Voltar para login
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
