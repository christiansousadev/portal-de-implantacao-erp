# Portal de implantação de ERP

Homologue estoque e financeiro da empresa fictícia Lagoa Materiais. Um consultor resolve a pendência e entrega evidência; o cliente registra o teste e aceita a entrada em produção. Cada tentativa anterior permanece visível no histórico.

## Demo local

Com Docker e o plugin Compose, execute `docker compose up -d --build --wait` e abra **http://localhost:8708**. A aplicação aplica a migração e carrega a massa fictícia automaticamente.

1. Entre como **Caio, consultor**. Há 1 de 2 cenários aprovados e três impedimentos no projeto IMP-008.
2. Registre a evidência EV-02 e encerre a pendência P-03.
3. Entre como **Bia, cliente**. Em FIN-02, registre o resultado aprovado e confira os dois testes concluídos.
4. Aceite a entrada em produção e veja quem autorizou, quando e após quais tentativas.

Os botões de acesso abrem sessões locais distintas; você pode usar duas janelas de navegador em perfis separados. Os acessos são exclusivos deste laboratório. Para repetir o cenário inicial com um volume novo, rode o Compose com outro nome de projeto e libere a porta da primeira execução.

## Prontidão e aceite no navegador

![Impedimentos no projeto antes da homologação financeira](docs/pendencias.png)

![Linha do tempo após o aceite do cliente fictício](docs/aceite.png)

## Testar e encerrar

```powershell
docker compose exec app npm run db:migrate
docker compose exec app npm run db:seed
docker compose exec app npm test
docker compose down
```

As operações de preparação preservam os projetos existentes. Os testes de integração usam um projeto temporário no PostgreSQL e exercitam duas aprovações simultâneas. O servidor Next.js verifica a sessão e o papel a cada ação e bloqueia a linha do projeto enquanto decide se o aceite pode ser registrado. A massa versionada fica em `dados/exemplo/implantacao.json`.
