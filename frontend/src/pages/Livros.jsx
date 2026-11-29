import { useCallback, useEffect, useState } from "react";
import api, {
  mensagemErroApi,
  respostaNaoAutorizada
} from "../api";

async function buscarLivros() {
  const resposta = await api.get("/livros");
  return Array.isArray(resposta.data) ? resposta.data : [];
}

function Mensagem({ tipo, children }) {
  const role = tipo === "erro" ? "alert" : "status";

  return (
    <p role={role} className={`mensagem-alerta mensagem-${tipo}`}>
      {children}
    </p>
  );
}

function CampoLivro({ id, label, value, onChange, maxLength }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        required
      />
    </div>
  );
}

function FormularioLivro({
  livroEmEdicao,
  nome,
  genero,
  erro,
  sucesso,
  salvando,
  onNomeChange,
  onGeneroChange,
  onSalvar,
  onLimpar
}) {
  return (
    <section className="books-card" aria-labelledby="form-livro-titulo">
      <h2 id="form-livro-titulo">
        {livroEmEdicao ? "Editar livro" : "Cadastrar livro"}
      </h2>
      <form onSubmit={onSalvar} className="books-form">
        <CampoLivro
          id="livro-nome"
          label="Nome"
          value={nome}
          onChange={onNomeChange}
          maxLength={100}
        />
        <CampoLivro
          id="livro-genero"
          label="Gênero"
          value={genero}
          onChange={onGeneroChange}
          maxLength={50}
        />

        {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
        {sucesso && <Mensagem tipo="sucesso">{sucesso}</Mensagem>}

        <div className="books-actions">
          <button type="submit" disabled={salvando} className="btn-vinho">
            {salvando
              ? "Salvando..."
              : livroEmEdicao
                ? "Salvar alterações"
                : "Cadastrar livro"}
          </button>
          {livroEmEdicao && (
            <button type="button" onClick={onLimpar} className="btn-secondary">
              Cancelar edição
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

function LivroItem({ livro, removendo, onEditar, onRemover }) {
  return (
    <li className="books-item">
      <div className="books-item-info">
        <h3>{livro.nome}</h3>
        <p>{livro.genero}</p>
      </div>
      <div className="books-item-actions">
        <button
          type="button"
          onClick={() => onEditar(livro)}
          className="btn-secondary"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={() => onRemover(livro)}
          disabled={removendo}
          className="btn-secondary btn-danger"
        >
          {removendo ? "Removendo..." : "Excluir"}
        </button>
      </div>
    </li>
  );
}

function ListaLivros({
  livros,
  carregando,
  erro,
  removendoId,
  onAtualizar,
  onEditar,
  onRemover
}) {
  return (
    <section className="books-card" aria-labelledby="lista-livros-titulo">
      <div className="books-list-header">
        <h2 id="lista-livros-titulo">Livros</h2>
        <button
          type="button"
          onClick={onAtualizar}
          disabled={carregando}
          className="btn-link"
        >
          Atualizar lista
        </button>
      </div>

      {carregando ? (
        <p role="status" className="books-loading">
          Carregando livros...
        </p>
      ) : erro && livros.length === 0 ? (
        <div>
          <p className="books-error">{erro}</p>
          <button type="button" onClick={onAtualizar} className="btn-secondary">
            Tentar novamente
          </button>
        </div>
      ) : livros.length === 0 ? (
        <div className="books-empty">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 7.5v13m0-13C10.8 6.5 9.2 6 7.5 6S4.2 6.5 3 7.5v12c1.2-1 2.8-1.5 4.5-1.5s3.3.5 4.5 1.5m0-12C13.2 6.5 14.8 6 16.5 6S19.8 6.5 21 7.5v12c-1.2-1-2.8-1.5-4.5-1.5s-3.3.5-4.5 1.5"
            />
          </svg>
          <p>Nenhum livro cadastrado.</p>
        </div>
      ) : (
        <ul className="books-list">
          {livros.map((livro) => (
            <LivroItem
              key={livro.id}
              livro={livro}
              removendo={removendoId === livro.id}
              onEditar={onEditar}
              onRemover={onRemover}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Livros({ onSair, onSessaoExpirada }) {
  const [livros, setLivros] = useState([]);
  const [nome, setNome] = useState("");
  const [genero, setGenero] = useState("");
  const [livroEmEdicao, setLivroEmEdicao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [removendoId, setRemovendoId] = useState(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const carregarLivros = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      setLivros(await buscarLivros());
    } catch (error) {
      if (respostaNaoAutorizada(error)) {
        onSessaoExpirada();
      } else {
        setErro(mensagemErroApi(error, "Não foi possível carregar os livros."));
      }
    } finally {
      setCarregando(false);
    }
  }, [onSessaoExpirada]);

  function atualizarLista() {
    carregarLivros();
  }

  useEffect(() => {
    let ativo = true;

    buscarLivros()
      .then((dados) => {
        if (ativo) {
          setLivros(dados);
        }
      })
      .catch((error) => {
        if (!ativo) {
          return;
        }

        if (respostaNaoAutorizada(error)) {
          onSessaoExpirada();
        } else {
          setErro(mensagemErroApi(error, "Não foi possível carregar os livros."));
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [onSessaoExpirada]);

  function limparFormulario() {
    setNome("");
    setGenero("");
    setLivroEmEdicao(null);
  }

  function editar(livro) {
    setErro("");
    setSucesso("");
    setLivroEmEdicao(livro);
    setNome(livro.nome);
    setGenero(livro.genero);
  }

  async function salvarLivro(evento) {
    evento.preventDefault();
    setErro("");
    setSucesso("");
    setSalvando(true);

    try {
      const dados = { nome: nome.trim(), genero: genero.trim() };
      const resposta = livroEmEdicao
        ? await api.patch(`/livros/${livroEmEdicao.id}`, dados)
        : await api.post("/livros", dados);
      const livroAtualizado = resposta.data?.livro;

      if (livroEmEdicao) {
        setLivros((atuais) =>
          atuais.map((livro) =>
            livro.id === livroAtualizado.id ? livroAtualizado : livro
          )
        );
        setSucesso("Livro atualizado com sucesso.");
      } else {
        setLivros((atuais) => [...atuais, livroAtualizado]);
        setSucesso("Livro cadastrado com sucesso.");
      }

      limparFormulario();
    } catch (error) {
      if (respostaNaoAutorizada(error)) {
        onSessaoExpirada();
      } else {
        setErro(mensagemErroApi(error, "Não foi possível salvar o livro."));
      }
    } finally {
      setSalvando(false);
    }
  }

  async function remover(livro) {
    if (!window.confirm(`Deseja remover "${livro.nome}"?`)) {
      return;
    }

    setErro("");
    setSucesso("");
    setRemovendoId(livro.id);

    try {
      await api.delete(`/livros/${livro.id}`);
      setLivros((atuais) => atuais.filter((item) => item.id !== livro.id));
      setSucesso("Livro removido com sucesso.");

      if (livroEmEdicao?.id === livro.id) {
        limparFormulario();
      }
    } catch (error) {
      if (respostaNaoAutorizada(error)) {
        onSessaoExpirada();
      } else {
        setErro(mensagemErroApi(error, "Não foi possível remover o livro."));
      }
    } finally {
      setRemovendoId(null);
    }
  }

  return (
    <main className="books-page">
      <header className="books-navbar">
        <div className="books-navbar-content">
          <h1>Biblioteca</h1>
          <button
            type="button"
            onClick={() => onSair()}
            className="btn-nav-logout"
          >
            Sair
          </button>
        </div>
      </header>

      <div className="books-shell">
        <div className="books-page-heading">
          <h2>Gerenciar livros</h2>
          <p>Cadastre e organize os livros da biblioteca.</p>
        </div>

        <div className="books-layout">
          <FormularioLivro
            livroEmEdicao={livroEmEdicao}
            nome={nome}
            genero={genero}
            erro={erro}
            sucesso={sucesso}
            salvando={salvando}
            onNomeChange={(evento) => setNome(evento.target.value)}
            onGeneroChange={(evento) => setGenero(evento.target.value)}
            onSalvar={salvarLivro}
            onLimpar={limparFormulario}
          />
          <ListaLivros
            livros={livros}
            carregando={carregando}
            erro={erro}
            removendoId={removendoId}
            onAtualizar={atualizarLista}
            onEditar={editar}
            onRemover={remover}
          />
        </div>
      </div>
    </main>
  );
}
