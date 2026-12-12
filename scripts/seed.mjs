import { readFile } from "node:fs/promises";
import { pool } from "../src/server/db.mjs";
const projeto = JSON.parse(
  await readFile(
    new URL("../dados/exemplo/implantacao.json", import.meta.url),
    "utf8"
  )
);
try {
  await pool.query(
    "INSERT INTO projetos VALUES($1,$2) ON CONFLICT DO NOTHING",
    [projeto.id, projeto]
  );
} finally {
  await pool.end();
}
