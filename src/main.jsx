
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  useNavigate,
  Routes,
  Route
} from "react-router-dom";

import {
  Leaf,
  Menu,
  X,
  ArrowRight,
  BookOpen,
  FileText,
  HeartHandshake,
  ShieldCheck,
  Upload,
  LogOut,
  Trash2,
  Edit3,
  Save,
  Lock,
  Download,
  Search,
  AlertCircle,
  Paperclip,
  Eye,
  EyeOff
} from "lucide-react";

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";

import {
  collection,
  query,
  where,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  setDoc,
  getDoc,
  serverTimestamp
} from "firebase/firestore";

import { auth, db, configured } from "./firebase";
import { content, sectionNames } from "./data";
import "./style.css";

// ==========================================
// CONFIGURAÇÕES
// ==========================================

// Cloudinary: armazenamento de imagens públicas
const CLOUD_NAME = "tyq2vpqe";
const UPLOAD_PRESET = "essencia_vital";

const CLOUDINARY_URL =
  `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

// Administradores autorizados
const editorUIDs = (
  import.meta.env.VITE_EDITOR_UIDS ||
  "rd5FYW93pKNyFCqX7YkgwvNie7U2"
)
  .split(",")
  .map(uid => uid.trim())
  .filter(Boolean);

// ==========================================
// MENSAGENS DE ERRO
// ==========================================

function errMsg(error) {
  const messages = {
    "auth/invalid-credential":
      "E-mail ou senha inválidos.",

    "auth/email-already-in-use":
      "Este e-mail já está cadastrado.",

    "auth/weak-password":
      "A senha deve ter pelo menos seis caracteres.",

    "auth/unauthorized-domain":
      "Domínio não autorizado no Firebase Authentication.",

    "permission-denied":
      "Acesso negado. Verifique as permissões do Firestore."
  };

  return (
    messages[error?.code] ||
    error?.message ||
    "Ocorreu um erro inesperado."
  );
}

// ==========================================
// ENVIO DE IMAGEM AO CLOUDINARY
// ==========================================

async function uploadImage(file) {
  if (!file) return "";

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "Selecione uma imagem JPG, PNG, WEBP ou GIF."
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error(
      "A imagem deve ter no máximo 5 MB."
    );
  }

  const data = new FormData();

  data.append("file", file);
  data.append("upload_preset", UPLOAD_PRESET);

  let response;

  try {
    response = await fetch(CLOUDINARY_URL, {
      method: "POST",
      body: data
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao Cloudinary. Verifique sua conexão."
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.error?.message ||
      "Não foi possível enviar a imagem ao Cloudinary."
    );
  }

  if (!result.secure_url) {
    throw new Error(
      "O Cloudinary não retornou o endereço da imagem."
    );
  }

  return result.secure_url;
}

// ==========================================
// APLICAÇÃO PRINCIPAL
// ==========================================

function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!configured);
  const [menu, setMenu] = useState(false);
  const [items, setItems] = useState([]);
  const [articlesError, setArticlesError] = useState("");

  useEffect(() => {
    if (!configured) return;

    return onAuthStateChanged(
      auth,
      currentUser => {
        setUser(currentUser);
        setReady(true);
      },
      error => {
        console.error("Erro de autenticação:", error);
        setReady(true);
      }
    );
  }, []);

  const editor =
    !!user && editorUIDs.includes(user.uid);

  // Administrador lê todas as publicações.
  // Visitantes leem somente publicações públicas.
  useEffect(() => {
    if (!configured || !ready) return;

    const source = editor
      ? collection(db, "articles")
      : query(
          collection(db, "articles"),
          where("published", "==", true)
        );

    return onSnapshot(
      source,
      snapshot => {
        setItems(
          snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
          }))
        );

        setArticlesError("");
      },
      error => {
        console.error("Erro no Firestore:", error);
        setArticlesError(errMsg(error));
        setItems([]);
      }
    );
  }, [editor, ready]);

  return (
    <>
      <header className="top">
        <div className="container nav">
          <Link
            to="/"
            className="brand"
            onClick={() => setMenu(false)}
          >
            <span className="brandicon">
              <Leaf size={22} />
            </span>

            <span>
              <strong>Essência Vital</strong>
              <small>
                REGISTRAR SUA VONTADE É HONRAR SUA ESSÊNCIA
              </small>
            </span>
          </Link>

          <button
            className="menuBtn"
            aria-label="Abrir menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>

          <nav
            className={menu ? "links open" : "links"}
            onClick={() => setMenu(false)}
          >
            <NavLink to="/">Início</NavLink>

            <NavLink to="/cuidados">
              Cuidados Paliativos
            </NavLink>

            <NavLink to="/procedimentos">
              Procedimentos
            </NavLink>

            <NavLink to="/diretivas">
              Diretivas Antecipadas
            </NavLink>

            <NavLink to="/testamento">
              Meu Testamento
            </NavLink>

            {editor && (
              <NavLink to="/editor">
                Painel administrativo
              </NavLink>
            )}

            {user ? (
              <button
                className="outline small"
                onClick={() => signOut(auth)}
              >
                <LogOut size={15} />
                Sair
              </button>
            ) : (
              <Link
                className="outline small"
                to="/entrar"
              >
                Entrar
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main>
        {articlesError && (
          <div className="container">
            <p className="feedback" role="alert">
              Erro ao carregar publicações: {articlesError}
            </p>
          </div>
        )}

        <RoutesContent
          user={user}
          ready={ready}
          editor={editor}
          items={items}
        />
      </main>

      <footer>
        <div className="container footgrid">
          <div>
            <div className="footbrand">
              <Leaf size={18} />
              Essência Vital
            </div>

            <p>
              Informação, autonomia e dignidade
              nos cuidados de saúde.
            </p>
          </div>

          <div>
            <strong>Navegação</strong>
            <Link to="/cuidados">Cuidados paliativos</Link>
            <Link to="/procedimentos">Procedimentos</Link>
            <Link to="/diretivas">Diretivas antecipadas</Link>
          </div>

          <div>
            <strong>Importante</strong>

            <p>
              Portal educativo. Não substitui avaliação
              médica, psicológica ou orientação jurídica.
            </p>

            <p>
              Projeto acadêmico · Senac São Leopoldo · 2026
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

// ==========================================
// ROTAS
// ==========================================

function RoutesContent({
  user,
  ready,
  editor,
  items
}) {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      {Object.keys(sectionNames).map(section => (
        <Route
          key={section}
          path={"/" + section}
          element={
            <Section
              section={section}
              items={items}
              editor={editor}
            />
          }
        />
      ))}

      <Route
        path="/entrar"
        element={<AuthPage user={user} />}
      />

      <Route
        path="/admin"
        element={
          <AuthPage user={user} adminLogin />
        }
      />

      <Route
        path="/testamento"
        element={
          <WillPage
            user={user}
            ready={ready}
          />
        }
      />

      <Route
        path="/editor"
        element={
          ready ? (
            editor ? (
              <Editor items={items} />
            ) : (
              <Navigate to="/entrar" />
            )
          ) : (
            <Loader />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" />}
      />
    </Routes>
  );
}

// ==========================================
// COMPONENTES AUXILIARES
// ==========================================

function Notice({ children }) {
  return (
    <div className="notice">
      <AlertCircle size={19} />
      <span>{children}</span>
    </div>
  );
}

function Loader() {
  return (
    <div className="container pad">
      <p>Carregando...</p>
    </div>
  );
}

// ==========================================
// PÁGINA INICIAL
// ==========================================

function Home() {
  return (
    <>
      <div className="container">
        <section className="hero">
          <div className="heroShade">
            <span className="eyebrow">
              ACOLHER · INFORMAR · RESPEITAR
            </span>

            <h1>
              Bem-vindo ao
              <br />
              Essência Vital
            </h1>

            <p>
              Um espaço de acolhimento e conhecimento
              sobre cuidados paliativos, autonomia
              e escolhas conscientes para o futuro.
            </p>

            <div className="actions">
              <Link
                to="/cuidados"
                className="btn gold"
              >
                Começar a aprender
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/testamento"
                className="btn ghost"
              >
                Meu Testamento
              </Link>
            </div>
          </div>
        </section>

        <Notice>
          <b>Informação importante:</b> Este portal
          é educativo e informativo. Não substitui
          orientação médica, jurídica ou psicológica.
        </Notice>

        <section className="homecards">
          <Link
            to="/cuidados"
            className="feature"
          >
            <span className="symbol">
              <BookOpen />
            </span>

            <h3>Informações Educativas</h3>

            <p>
              Entenda os cuidados paliativos,
              o conforto e a dignidade no cuidado.
            </p>

            <span className="more">
              Explorar conteúdo
              <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            to="/diretivas"
            className="feature"
          >
            <span className="symbol">
              <FileText />
            </span>

            <h3>Documentação</h3>

            <p>
              Conheça as diretivas antecipadas
              de vontade e seus objetivos.
            </p>

            <span className="more">
              Ver diretivas
              <ArrowRight size={16} />
            </span>
          </Link>

          <Link
            to="/procedimentos"
            className="feature"
          >
            <span className="symbol">
              <HeartHandshake />
            </span>

            <h3>Apoio Integral</h3>

            <p>
              Conheça procedimentos de saúde
              e questões para conversar com a equipe.
            </p>

            <span className="more">
              Ver procedimentos
              <ArrowRight size={16} />
            </span>
          </Link>
        </section>
      </div>

      <section className="pale">
        <div className="container two">
          <div>
            <span className="eyebrow dark">
              NOSSO PROPÓSITO
            </span>

            <h2>
              Cuidar também é respeitar escolhas.
            </h2>

            <p>
              O Essência Vital foi concebido para
              facilitar o acesso à informação,
              promover conversas sensíveis e
              incentivar o planejamento antecipado
              de cuidados.
            </p>
          </div>

          <div className="quote">
            “Cada pessoa tem uma história, valores
            e desejos que merecem ser ouvidos.”

            <span>
              Autonomia e dignidade no centro do cuidado
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

// ==========================================
// PÁGINAS DE CONTEÚDO
// ==========================================

function Section({ section, items, editor }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const titles = {
    cuidados: [
      "Compreender é uma forma de cuidar",
      "O que são Cuidados Paliativos?",
      "Uma abordagem integral que busca qualidade de vida, alívio do sofrimento e respeito à autonomia."
    ],

    procedimentos: [
      "GUIA EDUCATIVO",
      "Procedimentos Médicos Comuns",
      "Informações para compreender procedimentos, benefícios e decisões de cuidado."
    ],

    diretivas: [
      "GUIA DE DIREITOS",
      "Diretivas Antecipadas de Vontade",
      "Conheça maneiras de registrar preferências sobre cuidados e tratamentos futuros."
    ]
  };

  const combined = [
    ...content[section].map((item, index) => ({
      ...item,
      id: "seed-" + index
    })),

    ...items.filter(
      item =>
        item.section === section &&
        (editor || item.published === true)
    )
  ];

  const filtered = combined.filter(item =>
    (
      item.title + " " +
      item.category + " " +
      item.summary
    )
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <div className="sectionhero">
        <div className="container">
          <span className="eyebrow">
            {titles[section][0]}
          </span>

          <h1>{titles[section][1]}</h1>
          <p>{titles[section][2]}</p>

          {section === "procedimentos" && (
            <Notice>
              Cada caso é único. A decisão sobre
              procedimentos deve ser individualizada
              com a equipe de saúde.
            </Notice>
          )}
        </div>
      </div>

      <div className="container pad">
        <div className="sectionHeading">
          <div>
            <span className="eyebrow dark">
              BIBLIOTECA DE CONHECIMENTO
            </span>

            <h2>
              {section === "cuidados"
                ? "Princípios e orientações"
                : section === "procedimentos"
                ? "Explore os procedimentos"
                : "Conheça seus direitos e possibilidades"}
            </h2>

            <p>
              Conteúdo educativo apresentado
              de forma acessível.
            </p>
          </div>

          <label className="search">
            <Search size={18} />

            <input
              placeholder="Buscar conteúdo..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />
          </label>
        </div>

        <div className="articlegrid">
          {filtered.map(item => (
            <button
              key={item.id}
              className="article"
              onClick={() => setSelected(item)}
            >
              {item.imageUrl && (
                <img
                  className="articleImg"
                  src={item.imageUrl}
                  alt={item.title}
                />
              )}

              <span className="eyebrow dark">
                {item.category || "INFORMAÇÃO"}
              </span>

              <h3>{item.title}</h3>
              <p>{item.summary}</p>

              <span className="more">
                Ler conteúdo
                <ArrowRight size={16} />
              </span>
            </button>
          ))}
        </div>

        {!filtered.length && (
          <p>Nenhum conteúdo encontrado.</p>
        )}

        {editor && (
          <p className="editorLink">
            <Link to="/editor">
              + Adicionar ou editar conteúdos nesta seção
            </Link>
          </p>
        )}
      </div>

      {selected && (
        <div
          className="modalBack"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setSelected(null)}
              aria-label="Fechar"
            >
              <X />
            </button>

            {selected.imageUrl && (
              <img
                className="modalImg"
                src={selected.imageUrl}
                alt="Imagem ilustrativa"
              />
            )}

            <span className="eyebrow dark">
              {selected.category}
            </span>

            <h2>{selected.title}</h2>

            <p className="lead">
              {selected.summary}
            </p>

            <div className="bodyText">
              {selected.body}
            </div>

            <Notice>
              Informações educativas. Consulte
              profissionais habilitados para
              decisões individuais.
            </Notice>

            <button
              className="btn primary"
              onClick={() => setSelected(null)}
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================

function AuthPage({
  user,
  adminLogin = false
}) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  if (user) {
    return (
      <Navigate
        to={
          adminLogin && editorUIDs.includes(user.uid)
            ? "/editor"
            : "/testamento"
        }
      />
    );
  }

  async function submit(event) {
    event.preventDefault();

    if (!configured) {
      setError("Configure o Firebase antes de utilizar o login.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email);

        setError(
          "E-mail de recuperação enviado. Verifique sua caixa de entrada."
        );
      } else {
        if (mode === "register") {
          await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );
        } else {
          await signInWithEmailAndPassword(
            auth,
            email,
            password
          );
        }

        navigate(
          adminLogin &&
          editorUIDs.includes(auth.currentUser?.uid)
            ? "/editor"
            : "/testamento"
        );
      }
    } catch (error) {
      setError(errMsg(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="authWrap">
      <div className="authIntro">
        <span className="symbol">
          <Leaf />
        </span>

        <h2>
          {mode === "register"
            ? "Crie sua conta"
            : mode === "reset"
            ? "Recuperar acesso"
            : adminLogin
            ? "Acesso administrativo"
            : "Entrar no Essência Vital"}
        </h2>

        <p>
          {adminLogin
            ? "Entre com a conta autorizada no Firebase para gerenciar textos, cards e imagens."
            : "Seu espaço pessoal para registrar suas preferências."}
        </p>
      </div>

      <form
        className="panel authForm"
        onSubmit={submit}
      >
        <label>
          E-mail

          <input
            type="email"
            required
            value={email}
            onChange={event =>
              setEmail(event.target.value)
            }
            placeholder="seuemail@exemplo.com"
          />
        </label>

        {mode !== "reset" && (
          <label>
            Senha

            <span className="passwordField">
              <input
                type={showPassword ? "text" : "password"}
                minLength={6}
                required
                value={password}
                onChange={event =>
                  setPassword(event.target.value)
                }
                placeholder="Mínimo de 6 caracteres"
              />

              <button
                type="button"
                className="passwordToggle"
                onClick={() =>
                  setShowPassword(value => !value)
                }
                aria-label={
                  showPassword
                    ? "Ocultar senha"
                    : "Mostrar senha"
                }
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>
            </span>
          </label>
        )}

        <button
          disabled={busy}
          className="btn primary full"
        >
          {busy
            ? "Aguarde..."
            : mode === "register"
            ? "Criar conta"
            : mode === "reset"
            ? "Enviar recuperação"
            : "Entrar"}
        </button>

        {error && (
          <p className="feedback" role="status">
            {error}
          </p>
        )}

        <button
          type="button"
          className="textbtn"
          onClick={() => {
            setMode(
              mode === "login" ? "register" : "login"
            );
            setError("");
          }}
        >
          {mode === "login"
            ? "Ainda não tem conta? Cadastre-se"
            : "Voltar para entrar"}
        </button>

        {mode === "login" && (
          <button
            type="button"
            className="textbtn"
            onClick={() => {
              setMode("reset");
              setError("");
            }}
          >
            Esqueci minha senha
          </button>
        )}
      </form>

      <Notice>
        As informações cadastradas neste protótipo
        não constituem, por si só, um documento
        juridicamente formalizado.
      </Notice>
    </div>
  );
}

// ==========================================
// TESTAMENTO VITAL
// ==========================================

function WillPage({ user, ready }) {
  const emptyWill = {
    name: "",
    birth: "",
    values: "",
    wishes: "",
    representative: "",
    contact: ""
  };

  const [form, setForm] = useState(emptyWill);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!user || !db) return;

    let active = true;

    getDoc(doc(db, "wills", user.uid))
      .then(snapshot => {
        if (active && snapshot.exists()) {
          const data = snapshot.data();

          setForm(previous => ({
            ...previous,
            name: data.name || "",
            birth: data.birth || "",
            values: data.values || "",
            wishes: data.wishes || "",
            representative: data.representative || "",
            contact: data.contact || ""
          }));
        }
      })
      .catch(error => {
        if (active) setStatus(errMsg(error));
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (!ready) return <Loader />;

  if (!user) {
    return (
      <div className="container pad centered">
        <span className="symbol">
          <Lock />
        </span>

        <h1>Meu Testamento</h1>

        <p>
          Entre na sua conta para criar
          um rascunho privado.
        </p>

        <Link
          className="btn primary"
          to="/entrar"
        >
          Entrar ou criar conta
        </Link>
      </div>
    );
  }

  const update = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };

  async function save(event) {
    event.preventDefault();

    setBusy(true);
    setStatus("");

    try {
      await setDoc(
        doc(db, "wills", user.uid),
        {
          ...form,
          ownerUid: user.uid,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );

      setStatus("Rascunho salvo com sucesso.");
    } catch (error) {
      setStatus(errMsg(error));
    } finally {
      setBusy(false);
    }
  }

  function exportText() {
    const text = `
ESSÊNCIA VITAL
RASCUNHO PESSOAL — SEM VALIDAÇÃO FORMAL

Nome: ${form.name}
Nascimento: ${form.birth}

Meus valores:
${form.values}

Preferências sobre cuidados:
${form.wishes}

Pessoa de confiança:
${form.representative}

Contato:
${form.contact}

Documento educativo para discussão com
profissionais de saúde e orientação jurídica.
`;

    const blob = new Blob([text], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "rascunho-testamento-vital.txt";
    anchor.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <div className="sectionhero">
        <div className="container">
          <span className="eyebrow">
            ESPAÇO PRIVADO
          </span>

          <h1>Meu Testamento Vital</h1>

          <p>
            Organize seus valores e preferências
            em um único lugar.
          </p>
        </div>
      </div>

      <div className="container pad">
        <Notice>
          <b>Atenção:</b> este é um rascunho pessoal
          educativo. Não representa assinatura
          eletrônica qualificada, registro em cartório,
          prontuário médico nem comprovação de validade
          jurídica. Discuta o conteúdo com profissionais
          habilitados.
        </Notice>

        <div className="willgrid">
          <form
            className="panel"
            onSubmit={save}
          >
            <div className="panelHeading">
              <FileText />

              <div>
                <h2>Minhas preferências</h2>

                <p>
                  Preencha no seu ritmo. Você pode
                  voltar e atualizar depois.
                </p>
              </div>
            </div>

            <div className="formgrid">
              <label>
                Nome completo

                <input
                  value={form.name}
                  onChange={event =>
                    update("name", event.target.value)
                  }
                  placeholder="Seu nome"
                />
              </label>

              <label>
                Data de nascimento

                <input
                  type="date"
                  value={form.birth}
                  onChange={event =>
                    update("birth", event.target.value)
                  }
                />
              </label>
            </div>

            <label>
              Meus valores e prioridades

              <textarea
                rows="4"
                value={form.values}
                onChange={event =>
                  update("values", event.target.value)
                }
                placeholder="O que é mais importante para você em relação ao cuidado, conforto e dignidade?"
              />
            </label>

            <label>
              Preferências sobre cuidados e tratamentos

              <textarea
                rows="7"
                value={form.wishes}
                onChange={event =>
                  update("wishes", event.target.value)
                }
                placeholder="Registre assuntos que deseja conversar com sua equipe de saúde."
              />
            </label>

            <div className="formgrid">
              <label>
                Pessoa de confiança

                <input
                  value={form.representative}
                  onChange={event =>
                    update(
                      "representative",
                      event.target.value
                    )
                  }
                  placeholder="Nome"
                />
              </label>

              <label>
                Contato dessa pessoa

                <input
                  value={form.contact}
                  onChange={event =>
                    update("contact", event.target.value)
                  }
                  placeholder="Telefone ou e-mail"
                />
              </label>
            </div>

            <div className="actions">
              <button
                className="btn primary"
                disabled={busy}
              >
                <Save size={17} />
                {busy
                  ? "Salvando..."
                  : "Salvar rascunho"}
              </button>

              <button
                className="btn light"
                type="button"
                onClick={exportText}
              >
                <Download size={17} />
                Exportar texto
              </button>
            </div>

            {status && (
              <p className="feedback" role="status">
                {status}
              </p>
            )}
          </form>

          <aside className="side">
            <div className="panel">
              <div className="panelHeading">
                <Paperclip />

                <div>
                  <h3>Meus documentos</h3>

                  <p>
                    Arquivos associados ao
                    Testamento Vital.
                  </p>
                </div>
              </div>

              <Notice>
                O envio de documentos privados está
                temporariamente indisponível.
                O Cloudinary configurado para artigos
                públicos não deve ser utilizado
                para armazenar documentos pessoais.
              </Notice>
            </div>

            <div className="panel tips">
              <ShieldCheck />

              <h3>Proteção e privacidade</h3>

              <p>
                Seu rascunho é armazenado no Firestore
                e deve ser protegido pelas regras
                de acesso da sua conta.
              </p>

              <p>
                Antes de utilizar dados reais de pacientes,
                realize avaliação de segurança, LGPD
                e governança clínica.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

// ==========================================
// PAINEL ADMINISTRATIVO
// ==========================================

function Editor({ items }) {
  const empty = {
    section: "procedimentos",
    title: "",
    category: "",
    summary: "",
    body: "",
    imageUrl: "",
    imagePath: "",
    published: true
  };

  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);

  const update = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };

  // ========================================
  // SALVAR PUBLICAÇÃO
  // ========================================

  async function save(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setStatus("");

    try {
      let imageUrl = form.imageUrl || "";

      // Se o administrador selecionou uma imagem,
      // ela será enviada automaticamente.
      if (file) {
        setStatus("Enviando imagem ao Cloudinary...");

        imageUrl = await uploadImage(file);
      }

      // O Firestore guarda o endereço da imagem
      // e os demais dados da publicação.
      const payload = {
        section: form.section,
        title: form.title.trim(),
        category: form.category.trim(),
        summary: form.summary.trim(),
        body: form.body.trim(),
        imageUrl,
        imagePath: "",
        published: form.published,
        updatedAt: serverTimestamp()
      };

      setStatus("Salvando publicação no Firestore...");

      if (editId) {
        await updateDoc(
          doc(db, "articles", editId),
          payload
        );
      } else {
        await addDoc(
          collection(db, "articles"),
          payload
        );
      }

      setForm({ ...empty });
      setEditId(null);
      setFile(null);
      setFileKey(value => value + 1);

      setStatus("Publicação salva com sucesso!");
    } catch (error) {
      console.error(
        "Erro ao salvar publicação:",
        error
      );

      setStatus(
        "Não foi possível salvar: " + errMsg(error)
      );
    } finally {
      // Garante que o botão não fique travado.
      setBusy(false);
    }
  }

  // ========================================
  // EXCLUIR PUBLICAÇÃO
  // ========================================

  async function remove(item) {
    if (
      !window.confirm(
        `Excluir "${item.title}"?`
      )
    ) {
      return;
    }

    setStatus("");

    try {
      await deleteDoc(
        doc(db, "articles", item.id)
      );

      // A imagem permanece no Cloudinary.
      // Excluí-la exige uma operação autenticada
      // no servidor, não a API pública de upload.
      setStatus("Publicação excluída com sucesso.");
    } catch (error) {
      console.error(error);
      setStatus(errMsg(error));
    }
  }

  // ========================================
  // EDITAR PUBLICAÇÃO
  // ========================================

  function edit(item) {
    setEditId(item.id);

    setForm({
      section: item.section,
      title: item.title,
      category: item.category || "",
      summary: item.summary || "",
      body: item.body || "",
      imageUrl: item.imageUrl || "",
      imagePath: "",
      published: item.published !== false
    });

    setFile(null);
    setFileKey(value => value + 1);
    setStatus("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // ========================================
  // CANCELAR EDIÇÃO
  // ========================================

  function cancelEdit() {
    setEditId(null);
    setForm({ ...empty });
    setFile(null);
    setFileKey(value => value + 1);
    setStatus("");
  }

  // ========================================
  // INTERFACE ADMINISTRATIVA
  // ========================================

  return (
    <>
      <div className="sectionhero">
        <div className="container">
          <span className="eyebrow">
            ÁREA RESTRITA A EDITORES
          </span>

          <h1>Gerenciar conteúdos</h1>

          <p>
            Publique artigos educativos e imagens
            para as seções do portal.
          </p>
        </div>
      </div>

      <div className="container pad editorGrid">
        <form
          className="panel"
          onSubmit={save}
        >
          <h2>
            {editId
              ? "Editar publicação"
              : "Nova publicação"}
          </h2>

          <label>
            Seção

            <select
              value={form.section}
              onChange={event =>
                update("section", event.target.value)
              }
            >
              {Object.entries(sectionNames).map(
                ([key, value]) => (
                  <option
                    value={key}
                    key={key}
                  >
                    {value}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Título

            <input
              required
              value={form.title}
              onChange={event =>
                update("title", event.target.value)
              }
              placeholder="Título da publicação"
            />
          </label>

          <label>
            Categoria

            <input
              value={form.category}
              onChange={event =>
                update("category", event.target.value)
              }
              placeholder="Ex.: Suporte respiratório"
            />
          </label>

          <label>
            Resumo

            <textarea
              required
              rows="3"
              value={form.summary}
              onChange={event =>
                update("summary", event.target.value)
              }
              placeholder="Escreva uma breve apresentação."
            />
          </label>

          <label>
            Conteúdo completo

            <textarea
              required
              rows="10"
              value={form.body}
              onChange={event =>
                update("body", event.target.value)
              }
              placeholder="Escreva o conteúdo educativo."
            />
          </label>

          {/* ===================================
              UPLOAD AUTOMÁTICO DE IMAGEM
             =================================== */}

          <label>
            Imagem ilustrativa

            <input
              key={fileKey}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={busy}
              onChange={event =>
                setFile(
                  event.target.files?.[0] || null
                )
              }
            />
          </label>

          {file && (
            <p className="feedback">
              <Upload size={16} />
              {" "}
              Imagem selecionada: {file.name}
              <br />
              Ela será enviada automaticamente
              quando você salvar a publicação.
            </p>
          )}

          {form.imageUrl && !file && (
            <div>
              <p>Imagem atual:</p>

              <img
                className="preview"
                src={form.imageUrl}
                alt="Imagem atual"
              />

              <button
                type="button"
                className="textbtn"
                onClick={() =>
                  update("imageUrl", "")
                }
              >
                Remover imagem da publicação
              </button>
            </div>
          )}

          <label className="check">
            <input
              type="checkbox"
              checked={form.published}
              onChange={event =>
                update(
                  "published",
                  event.target.checked
                )
              }
            />

            Publicar conteúdo
          </label>

          <div className="actions">
            <button
              className="btn primary"
              disabled={busy}
            >
              <Save size={17} />

              {busy
                ? "Salvando..."
                : "Salvar publicação"}
            </button>

            {editId && (
              <button
                className="btn light"
                type="button"
                onClick={cancelEdit}
                disabled={busy}
              >
                Cancelar
              </button>
            )}
          </div>

          {status && (
            <p
              className="feedback"
              role="status"
              aria-live="polite"
            >
              {status}
            </p>
          )}
        </form>

        {/* LISTAGEM DAS PUBLICAÇÕES */}

        <div className="panel">
          <h2>Publicações cadastradas</h2>

          <p>
            Os conteúdos iniciais são exemplos
            incorporados ao código. Aqui você
            gerencia as publicações armazenadas
            no Firestore.
          </p>

          {items.length === 0 && (
            <p>
              Nenhuma publicação personalizada ainda.
            </p>
          )}

          {items.map(item => (
            <div
              className="manageRow"
              key={item.id}
            >
              <div>
                <strong>{item.title}</strong>

                <small>
                  {sectionNames[item.section] ||
                    item.section}
                  {" · "}
                  {item.published === false
                    ? "Rascunho"
                    : "Publicado"}
                </small>
              </div>

              <button
                type="button"
                title="Editar"
                onClick={() => edit(item)}
              >
                <Edit3 size={17} />
              </button>

              <button
                type="button"
                title="Excluir"
                onClick={() => remove(item)}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ==========================================
// INICIALIZAÇÃO DO REACT
// ==========================================

createRoot(
  document.getElementById("root")
).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
