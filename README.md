# ERP implementation and go-live approval

[![Ler em português (PT-BR)](docs/readme-pt-br.svg)](README.pt-BR.md)

Track readiness for a fictional ERP rollout at Lagoa Materiais. A consultant supplies the missing evidence and resolves an issue. A client retests the financial scenario and signs off. The project timeline keeps both the failed attempt and the successful retest.

![IMP-008 before go-live with one approved test and three blockers](docs/pendencias.png)

*The first screen shows why a successful product registration test alone is insufficient.*

## Launch the portal

Use PowerShell and Docker Compose in this directory. Run `docker compose up -d --build --wait`, then open [the portal](http://localhost:8708). Next.js applies the database migration and seeds PostgreSQL with the [sample rollout](dados/exemplo/implantacao.json) on startup.

## Complete project IMP-008

1. Choose **Entrar como Caio, consultor**. The product registration scenario `CAD-01` has passed. The financial test `FIN-02` has failed, issue `P-03` is open and evidence `EV-02` is missing.
2. Under **Correção e evidência**, enter a report of 4–1,000 characters describing the correction. Choose **Registrar evidência** and **Encerrar pendência**.
3. Choose **Entrar como Bia, cliente**. Retest the BRL 75.00 settlement in `FIN-02` and record `aprovado`. Both scenarios should now be approved.
4. Approve go-live. Confirm that the timeline shows the client, approval time and earlier attempts.

![Go-live approval by the client with a timeline of the corrective actions](docs/aceite.png)

## How approval is protected

The [server](src/server/projeto.mjs) verifies the session and role on every action. Only the client can approve go-live. The latest attempt determines the status of each scenario, and all blockers must be cleared. PostgreSQL locks the project row during the transition. Two simultaneous approvals return the same decision.

The role buttons use sample credentials for local sessions. Use separate browser profiles to view both roles at once. A completed project remains in its volume. For a fresh demonstration, stop the previous stack, set `$env:COMPOSE_PROJECT_NAME = 'erp-demo-02'` and repeat the launch command.

## Verify and stop

```powershell
docker compose exec app npm run db:migrate
docker compose exec app npm run db:seed
docker compose exec app npm test
docker compose down
```

The preparation commands preserve existing projects. The [test suite](tests/projeto.test.mjs) checks role restrictions and the effect of a new failed test. Its PostgreSQL integration case creates a temporary project, submits two approvals concurrently and checks that the event history and both test attempts remain intact.

---

[**Developer Christian Sousa**](https://christiansousa.dev)
