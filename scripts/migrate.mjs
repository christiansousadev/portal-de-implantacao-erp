import { readFile } from "node:fs/promises";
import { pool } from "../src/server/db.mjs";
try {
  await pool.query(
    await readFile(
      new URL("../db/migrations/001-inicial.sql", import.meta.url),
      "utf8"
    )
  );
} finally {
  await pool.end();
}
