# Portal de implantação e aceite de ERP

[![Read in English](docs/readme-en.svg)](README.md)

Acompanhe a implantação de um ERP fictício na Lagoa Materiais. O consultor apresenta a evidência ausente e resolve uma pendência. A cliente repete o teste financeiro e autoriza a entrada em produção. A linha do tempo conserva tanto a tentativa reprovada quanto o novo teste aprovado.

![Projeto IMP-008 antes do aceite com um teste aprovado e três impedimentos](docs/pendencias.png)

*A tela inicial mostra por que a aprovação do cadastro de produtos, por si só, ainda não libera a implantação.*

## Iniciar o portal

Use o PowerShell e o Docker Compose nesta pasta. Execute `docker compose up -d --build --wait` e abra o [portal](http://localhost:8708). Durante a inicialização, a aplicação Next.js aplica a migração e carrega os [dados de exemplo](dados/exemplo/implantacao.json) no PostgreSQL.

## Concluir o projeto IMP-008

1. Selecione **Entrar como Caio, consultor**. O cadastro de produtos `CAD-01` foi aprovado. O teste financeiro `FIN-02` foi reprovado, a pendência `P-03` está aberta e falta a evidência `EV-02`.
2. Em **Correção e evidência**, escreva um relatório de 4 a 1.000 caracteres sobre a correção. Clique em **Registrar evidência** e em **Encerrar pendência**.
3. Selecione **Entrar como Bia, cliente**. Repita a baixa de R$ 75,00 em `FIN-02` e registre `aprovado`. Confira se os dois cenários estão aprovados.
4. Aceite a entrada em produção. Verifique na linha do tempo a responsável, o horário do aceite e as tentativas anteriores.

![Aceite da cliente com a linha do tempo das ações corretivas](docs/aceite.png)

## Como o aceite é controlado

O [servidor](src/server/projeto.mjs) verifica sessão e perfil em cada ação. Somente a cliente pode autorizar a entrada em produção. A tentativa mais recente determina a situação de cada cenário e todos os impedimentos precisam ser resolvidos. O PostgreSQL trava a linha do projeto durante a transição. Duas aprovações simultâneas devolvem a mesma decisão.

Os botões de acesso usam credenciais de demonstração para sessões locais. Use perfis de navegador separados para consultar os dois papéis ao mesmo tempo. O volume preserva o projeto encerrado. Para recomeçar, pare a instância anterior, defina `$env:COMPOSE_PROJECT_NAME = 'erp-demo-02'` e repita o comando de inicialização.

## Verificar e encerrar

```powershell
docker compose exec app npm run db:migrate
docker compose exec app npm run db:seed
docker compose exec app npm test
docker compose down
```

Os comandos de preparação preservam projetos existentes. A [suíte](tests/projeto.test.mjs) verifica restrições de perfil e o efeito de uma nova reprovação. O teste de integração com PostgreSQL cria um projeto temporário, envia duas aprovações simultâneas e confirma a preservação do histórico de eventos e das duas tentativas de teste.

---

[**Desenvolvedor Christian Sousa**](https://christiansousa.dev)
