import { randomBytes, createHash } from "node:crypto";
import { pool } from "./db.mjs";

export class Falha extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function bloqueios(p) {
  const itens = p.cenarios
    .filter(c => c.tentativas.at(-1)?.resultado !== "aprovado")
    .map(c => c.id + " aguarda aprovação do cliente.");
  if (p.pendencia.aberta)
    itens.push(
      p.pendencia.id +
        " · " +
        p.pendencia.descricao +
        " · " +
        p.pendencia.responsavel
    );
  if (!p.evidencia.texto)
    itens.push(p.evidencia.id + " · relatório do teste ausente · Consultor");
  return itens;
}
const contas = {
  consultor: { nome: "Caio", pin: "demo-consultor" },
  cliente: { nome: "Bia", pin: "demo-cliente" }
};
function hash(token) {
  return createHash("sha256").update(token).digest("hex");
}
export async function entrar(papel, pin) {
  const conta = Object.hasOwn(contas, papel) ? contas[papel] : null;
  if (!conta || conta.pin !== pin)
    throw new Falha(401, "Confira o acesso local e o código de demonstração.");
  const token = randomBytes(32).toString("hex");
  await pool.query(
    "INSERT INTO sessoes(token_hash,projeto,papel,nome) VALUES($1,$2,$3,$4)",
    [hash(token), "IMP-008", papel, conta.nome]
  );
  return token;
}
export async function sessao(token) {
  const { rows } = await pool.query(
    "SELECT projeto,papel,nome FROM sessoes WHERE token_hash=$1 AND expira>now()",
    [hash(token)]
  );
  if (!rows.length) throw new Falha(401, "Escolha um acesso da demonstração.");
  return rows[0];
}
export async function consultar(usuario) {
  const { rows } = await pool.query("SELECT estado FROM projetos WHERE id=$1", [
    usuario.projeto
  ]);
  if (!rows.length) throw new Falha(404, "Projeto desconhecido.");
  return {
    projeto: rows[0].estado,
    bloqueios: bloqueios(rows[0].estado),
    usuario
  };
}
export function aplicar(p, usuario, acao, entrada = {}) {
  const permissoes = {
    evidenciar: "consultor",
    resolver: "consultor",
    testar: "cliente",
    aceitar: "cliente"
  };
  if (!Object.hasOwn(permissoes, acao))
    throw new Falha(422, "Ação desconhecida.");
  if (permissoes[acao] !== usuario.papel)
    throw new Falha(403, "Ação destinada ao " + permissoes[acao] + ".");
  if (p.aceite) {
    if (acao === "aceitar") return;
    throw new Falha(409, "Projeto aceito; histórico encerrado.");
  }
  const data = new Date().toISOString(),
    autor = usuario.nome;
  let descricao;
  if (acao === "evidenciar") {
    const texto = String(entrada.texto ?? "").trim();
    if (texto.length < 4 || texto.length > 1000)
      throw new Falha(422, "Descreva a evidência em 4 a 1000 caracteres.");
    p.evidencia.texto = texto;
    descricao = "Evidência EV-02: " + texto;
  } else if (acao === "resolver") {
    if (!p.pendencia.aberta) return;
    p.pendencia.aberta = false;
    descricao = "Pendência P-03 encerrada";
  } else if (acao === "testar") {
    const c = p.cenarios.find(c => c.id === entrada.cenario);
    if (!c || !["aprovado", "reprovado"].includes(entrada.resultado))
      throw new Falha(422, "Informe um cenário e resultado válidos.");
    c.tentativas.push({ resultado: entrada.resultado, autor, data });
    descricao = c.id + " · " + entrada.resultado;
  } else {
    const motivos = bloqueios(p);
    if (motivos.length) throw new Falha(409, motivos.join(" / "));
    p.aceite = { autor, data };
    descricao = "Entrada em produção aceita";
  }
  p.eventos.push({ autor, data, descricao });
}
export async function alterar(usuario, acao, entrada) {
  const con = await pool.connect();
  try {
    await con.query("BEGIN");
    const { rows } = await con.query(
      "SELECT estado FROM projetos WHERE id=$1 FOR UPDATE",
      [usuario.projeto]
    );
    if (!rows.length) throw new Falha(404, "Projeto desconhecido.");
    const p = rows[0].estado;
    aplicar(p, usuario, acao, entrada);
    await con.query("UPDATE projetos SET estado=$2 WHERE id=$1", [
      usuario.projeto,
      p
    ]);
    await con.query("COMMIT");
    return { projeto: p, bloqueios: bloqueios(p), usuario };
  } catch (e) {
    await con.query("ROLLBACK");
    throw e;
  } finally {
    con.release();
  }
}
