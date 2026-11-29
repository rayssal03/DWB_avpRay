import { useCallback, useState } from "react";
import CadastrarUsuario from "./pages/CadastrarUsuario";
import Livros from "./pages/Livros";
import Login from "./pages/Login";
import "./App.css";

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("jwt"));
  const [telaAutenticacao, setTelaAutenticacao] = useState("login");
  const [mensagemAutenticacao, setMensagemAutenticacao] = useState("");

  const entrar = useCallback((novoToken) => {
    sessionStorage.setItem("jwt", novoToken);
    setToken(novoToken);
    setMensagemAutenticacao("");
  }, []);

  const sair = useCallback((mensagem = "") => {
    sessionStorage.removeItem("jwt");
    setToken(null);
    setTelaAutenticacao("login");
    setMensagemAutenticacao(mensagem);
  }, []);

  const sessaoExpirada = useCallback(() => {
    sair("Sua sessão expirou. Entre novamente para continuar.");
  }, [sair]);

  if (token) {
    return <Livros onSair={sair} onSessaoExpirada={sessaoExpirada} />;
  }

  if (telaAutenticacao === "cadastro") {
    return (
      <CadastrarUsuario
        onIrParaLogin={() => {
          setTelaAutenticacao("login");
          setMensagemAutenticacao("Cadastro concluído. Faça login para continuar.");
        }}
        onVoltar={() => {
          setTelaAutenticacao("login");
          setMensagemAutenticacao("");
        }}
      />
    );
  }

  return (
    <Login
      mensagem={mensagemAutenticacao}
      onLogin={entrar}
      onIrParaCadastro={() => {
        setTelaAutenticacao("cadastro");
        setMensagemAutenticacao("");
      }}
    />
  );
}

export default App;
