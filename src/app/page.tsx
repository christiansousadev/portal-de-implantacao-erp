"use client";
import { useState, useEffect } from "react";
export default function Inicio() {
  const [view, setView] = useState<any>(null),
    [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false);
  const [texto, setTexto] = useState(
    "Baixa de R$ 75 conferida na massa de homologação."
  );
  useEffect(() => {
    fetch("/api/projeto")
      .then(async r => {
        if (r.ok) setView(await r.json());
      })
      .catch(() => setErro("Falha ao abrir a sessão."));
  }, []);
  async function acao(corpo) {
    setBusy(true);
    setErro("");
    try {
      const r = await fetch("/api/projeto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo)
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.erro);
      setView(data);
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }
  function entrar(papel) {
    acao({ acao: "entrar", papel, pin: "demo-" + papel });
  }
  const p = view?.projeto,
    u = view?.usuario,
    b = view?.bloqueios || [];
  return (
    <main>
      <header>
        <h1>Implantação do ERP</h1>
        <p>Lagoa Materiais · Estoque e financeiro</p>
      </header>
      <section>
        <h2>Acesso à demonstração</h2>
        <div className="actions">
          {["consultor", "cliente"].map(role => (
            <button
              key={role}
              disabled={busy || u?.papel === role}
              onClick={() => entrar(role)}
            >
              {role === "consultor"
                ? "Entrar como Caio, consultor"
                : "Entrar como Bia, cliente"}
            </button>
          ))}
        </div>
        {u && (
          <p>
            Sessão de {u.nome} · {u.papel}
          </p>
        )}
      </section>
      {erro && (
        <p className="error" role="alert">
          {erro}
        </p>
      )}
      {p && (
        <>
          <section>
            <h2>Prontidão de {p.id}</h2>
            <ol className="marcadores">
              {["Levantamento", "Parametrização", "Homologação", "Aceite"].map(
                (s, i) => (
                  <li
                    className={i === (p.aceite ? 3 : 2) ? "ativo" : ""}
                    key={s}
                  >
                    {s}
                  </li>
                )
              )}
            </ol>
            <p>
              Previsão {p.prevista} ·{" "}
              {
                p.cenarios.filter(
                  c => c.tentativas.at(-1)?.resultado === "aprovado"
                ).length
              }{" "}
              de {p.cenarios.length} cenários aprovados
            </p>
            {b.length ? (
              <ul>
                {b.map(s => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="notice">
                {p.aceite
                  ? "Aceito por " +
                    p.aceite.autor +
                    " em " +
                    new Date(p.aceite.data).toLocaleString("pt-BR")
                  : "Todos os requisitos de aceite foram atendidos."}
              </p>
            )}
          </section>
          <section>
            <h2>Cenários de homologação</h2>
            {p.cenarios.map(c => (
              <article key={c.id}>
                <h3>
                  {c.id} · {c.nome}
                </h3>
                <ol>
                  {c.tentativas.map((t, i) => (
                    <li key={i}>
                      {t.resultado} · {t.autor} ·{" "}
                      {new Date(t.data).toLocaleString("pt-BR")}
                    </li>
                  ))}
                </ol>
                {u.papel === "cliente" && !p.aceite && (
                  <div className="actions">
                    {["aprovado", "reprovado"].map(r => (
                      <button
                        className="secondary"
                        key={r}
                        disabled={busy}
                        onClick={() =>
                          acao({ acao: "testar", cenario: c.id, resultado: r })
                        }
                      >
                        Registrar {r}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </section>
          <section>
            <h2>Correção e evidência</h2>
            <p>
              {p.pendencia.id} · {p.pendencia.aberta ? "Aberta" : "Encerrada"}
            </p>
            <p>
              {p.evidencia.id} · {p.evidencia.texto || "Aguardando relatório"}
            </p>
            {u.papel === "consultor" && !p.aceite && (
              <>
                <label>
                  Relatório do teste financeiro
                  <textarea
                    value={texto}
                    onChange={e => setTexto(e.target.value)}
                  />
                </label>
                <div className="actions">
                  <button
                    disabled={busy}
                    onClick={() => acao({ acao: "evidenciar", texto })}
                  >
                    Registrar evidência
                  </button>
                  <button
                    className="secondary"
                    disabled={busy || !p.pendencia.aberta}
                    onClick={() => acao({ acao: "resolver" })}
                  >
                    Encerrar pendência
                  </button>
                </div>
              </>
            )}
          </section>
          {u.papel === "cliente" && !p.aceite && (
            <button
              disabled={busy || b.length > 0}
              onClick={() => acao({ acao: "aceitar" })}
            >
              Aceitar entrada em produção
            </button>
          )}
          {!!p.eventos.length && (
            <section>
              <h2>Linha do tempo</h2>
              <ol>
                {p.eventos.map((e, i) => (
                  <li key={i}>
                    {e.descricao} · {e.autor}
                    <br />
                    <small>{new Date(e.data).toLocaleString("pt-BR")}</small>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </main>
  );
}
