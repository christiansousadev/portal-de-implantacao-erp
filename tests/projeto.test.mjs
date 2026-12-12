import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { alterar, aplicar, bloqueios } from "../src/server/projeto.mjs";
import { pool } from "../src/server/db.mjs";
const fixture = JSON.parse(
  await readFile(
    new URL("../dados/exemplo/implantacao.json", import.meta.url),
    "utf8"
  )
);
const consultor = { papel: "consultor", nome: "Caio" },
  cliente = { papel: "cliente", nome: "Bia" };
test("papéis e resultado vigente", () => {
  const p = structuredClone(fixture);
  assert.equal(bloqueios(p).length, 3);
  assert.throws(() => aplicar(p, cliente, "aceitar"), /FIN-02/);
  assert.throws(() => aplicar(p, consultor, "aceitar"), /cliente/);
  aplicar(p, cliente, "testar", { cenario: "CAD-01", resultado: "reprovado" });
  assert.equal(bloqueios(p).length, 4);
});
test("aceite concorrente uma vez e histórico preservado", async () => {
  const id = "TEST-" + randomUUID(),
    c = { ...consultor, projeto: id },
    u = { ...cliente, projeto: id };
  try {
    await pool.query("INSERT INTO projetos VALUES ($1,$2)", [
      id,
      { ...fixture, id }
    ]);
    await alterar(c, "evidenciar", { texto: "Conferido pelo consultor." });
    await alterar(c, "resolver", {});
    await alterar(u, "testar", { cenario: "FIN-02", resultado: "aprovado" });
    const resultados = await Promise.all([
      alterar(u, "aceitar", {}),
      alterar(u, "aceitar", {})
    ]);
    for (const v of resultados) {
      assert.equal(v.projeto.eventos.length, 4);
      assert.equal(v.projeto.cenarios[1].tentativas.length, 2);
      assert.equal(v.projeto.aceite.autor, "Bia");
    }
    await assert.rejects(alterar(c, "resolver", {}), /encerrado/);
  } finally {
    await pool.query("DELETE FROM projetos WHERE id=$1", [id]);
    await pool.end();
  }
});
