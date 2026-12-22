# Operação e Lançamento — EteronHub

Este documento cobre a Fase 6 do [roadmap](04-roadmap-mvp.md): o que precisa existir para que o EteronHub receba tráfego e dinheiro reais com segurança, e o que fazer quando algo dá errado em produção. Ele assume que as Fases 0–5 estão implementadas (identidade, vagas/moderação, pagamento, desbloqueio, frontend).

## 1. O que já existe vs. o que ainda depende de infraestrutura real

Esta fase foi implementada e validada localmente (Postgres via Docker, sem acesso a um ambiente de produção real nem a credenciais do Banco Inter). O que é código está pronto e testado; o que depende de infraestrutura externa fica documentado como checklist.

**Implementado e testado nesta fase:**

- Rate limiting (`@nestjs/throttler`): 100 req/min por IP como padrão global, 5 req/min em `/auth/login`, `/admin/auth/login`, `POST /companies`, `POST /workers` (alvos de força bruta e criação de contas em massa), 30 req/min no webhook do Pix.
- Validação do webhook do Pix por segredo compartilhado (`WebhookSecretGuard`, header `x-webhook-secret`) — defesa em profundidade além do mTLS que o Banco Inter já usa para autenticar a chamada.
- Logging estruturado nos pontos que mais importam para diagnóstico: confirmação de pagamento, criação de cobrança Pix (incluindo falha ao chamar o Inter — alvo de alerta), desbloqueio de vaga, aprovação/rejeição de moderação, reconciliação.
- Primeira migration do Prisma versionada (`prisma/migrations/`), permitindo `prisma migrate deploy` em vez de depender de `db push` implícito.
- Script de smoke test (`apps/api/scripts/smoke-test.mjs`).
- Validação de ambiente na inicialização (`apps/api/src/infra/config/env.ts`): a API não sobe sem `JWT_SECRET` e, com `NODE_ENV=production`, recusa segredo de exemplo/curto e `CORS_ORIGIN` com `*` ou localhost.
- Conta suspensa (empresa ou trabalhador) não faz login (403) e tokens já emitidos param de valer na hora (401): os guards reconsultam o status a cada requisição autenticada.
- Jobs agendados (reconciliação, expiração de cobranças e de vagas) usam um lease no Postgres (tabela `JobLease`): com várias réplicas, cada job roda em uma só por vez.
- `TRUST_PROXY_HOPS` para o rate limit enxergar o IP real do cliente atrás de load balancer.
- Imagens Docker da API e do frontend (`apps/api/Dockerfile`, `apps/web/Dockerfile`), buildadas no CI junto com um smoke test da imagem da API contra um Postgres real (ver seção 7).

**Depende de acesso a infraestrutura real, não implementável nesta sessão:**

- Certificado mTLS e credenciais de produção do Banco Inter.
- Ambiente de produção em si (servidor, banco gerenciado, DNS, TLS do próprio EteronHub).
- Rotação de segredos em um cofre (Vault, AWS Secrets Manager, etc.) — hoje os segredos vivem em variáveis de ambiente simples.

## 2. Checklist de variáveis de ambiente de produção

Ver [`apps/api/.env.example`](../apps/api/.env.example) para a lista completa. Antes do go-live, confirme especificamente:

- [ ] `DATABASE_URL` aponta para o Postgres de produção (não o de desenvolvimento).
- [ ] `JWT_SECRET` é um valor novo, gerado aleatoriamente (ex.: `openssl rand -base64 48`), diferente de qualquer ambiente de teste.
- [ ] `CORS_ORIGIN` lista exatamente os domínios do frontend de produção — nunca `*` nem um domínio de dev esquecido.
- [ ] `TRUST_PROXY_HOPS` é igual ao número de proxies confiáveis na frente da API (ex.: `1` atrás de um único load balancer). Confirme com o teste da seção 5: requisições de IPs diferentes não podem dividir o mesmo limite.
- [ ] O rate limit é em memória **por réplica**: com N réplicas, o limite efetivo por cliente é até N× o configurado. Se isso não for aceitável, troque o storage do throttler por Redis antes de escalar horizontalmente.
- [ ] `ADMIN_EMAIL`/`ADMIN_PASSWORD` do seed são trocados por credenciais reais e a senha é alterada logo após o primeiro login (o seed só garante a existência da conta, não força troca de senha).
- [ ] `BANCO_INTER_BASE_URL` aponta para o host de **produção** do Inter (não o sandbox) — confirmar na documentação oficial do Inter, nunca reaproveitar o valor usado em homologação.
- [ ] `BANCO_INTER_CERT_PATH`/`BANCO_INTER_KEY_PATH` apontam para o certificado mTLS de produção, com permissões de leitura restritas ao usuário do processo.
- [ ] `BANCO_INTER_PIX_KEY` é a chave Pix real da conta de recebimento do EteronHub.
- [ ] `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS`/`MAIL_FROM` estão preenchidas e o domínio do `MAIL_FROM` está verificado no provedor (SPF e DKIM no DNS). Sem elas, a confirmação de cadastro e o "esqueci a senha" não enviam nada. Teste pedindo uma redefinição para um e-mail seu.
- [ ] `BANCO_INTER_WEBHOOK_SECRET` está configurado (em dev ele pode ficar vazio; em produção isso é uma checagem a mais que não custa nada ter).

## 3. Checklist de segurança pré-lançamento

- [ ] `pnpm audit --prod` rodado sem vulnerabilidades críticas/altas abertas. Correções transitivas ficam em `overrides` no `pnpm-workspace.yaml`; as moderadas remanescentes (`@nestjs/core`, `file-type`) só saem com a migração para Nest 11.
- [ ] Rate limiting confirmado em produção com uma chamada real (ver seção 5).
- [ ] Logs não vazam dados sensíveis — em particular, nenhum log imprime senha em texto plano, token JWT completo, ou dados de cartão/Pix além do necessário para diagnóstico (txid, e2eId são OK; CPF/CNPJ completos idealmente mascarados em logs de longa retenção).
- [ ] `NODE_ENV=production` está setado, para que dependências como o Express desabilitem mensagens de erro verbosas.
- [ ] O primeiro admin (seed) trocou a senha padrão.
- [ ] Certificado mTLS do Banco Inter tem data de expiração conhecida e um lembrete configurado (ver seção 4 — reconciliação/expiração de certificado é uma causa comum de incidente silencioso).

## 4. Runbook de reconciliação manual

**Sintoma:** um trabalhador reporta "paguei mas não recebi os créditos", ou o painel de monitoramento mostra pagamentos `PENDING` acumulando.

1. **Confirme que o job de reconciliação está rodando.** `ReconcilePaymentsJob` roda a cada 5 minutos (`@Cron(CronExpression.EVERY_5_MINUTES)`) e já resolve o caso comum de webhook perdido — a maioria dos "sumiços" de crédito se resolve sozinha em até 5 minutos. Confira os logs por `ReconcilePaymentsUseCase` para esse `paymentId`.
2. **Se o job não resolveu**, busque o pagamento pelo `paymentId` (o trabalhador consegue ver isso na tela de checkout, ou busque pelo e-mail dele no banco):
   ```sql
   select * from "Payment" where id = '<paymentId>';
   ```
3. **Verifique o status real no Banco Inter** consultando `GET /pix/v2/cob/{txid}` diretamente (o `pixTxId` do registro acima) com as credenciais de produção. Se o status lá for `CONCLUIDA` mas o registro local seguir `PENDING` ou `EXPIRED`, o webhook realmente se perdeu e a reconciliação automática ainda não rodou ou falhou (procure nos logs por `Falha ao reconciliar o pagamento` / `Falha ao avaliar a expiração`).
   - Se os logs mostram `crédito NÃO liberado` (valor pago no Inter diferente do valor da cobrança), **não force** a confirmação: o sistema recusa de propósito. Investigue o pagamento no Inter e trate como caso de suporte/estorno.
4. **Force a reconciliação manualmente** chamando `ConfirmPaymentUseCase` para aquele `pixTxId` (via um script one-off ou reexecutando o job manualmente) — ele reconsulta o Inter, aceita pagamentos `PENDING` ou `EXPIRED` e é idempotente (regra 17, garantida por transação + constraint única em `CreditTransaction.relatedPaymentId`), então não há risco de creditar duas vezes mesmo que o webhook chegue depois.
5. **Se o status no Inter for `ATIVA`** (cobrança nunca paga) e o trabalhador insiste que pagou, oriente-o a verificar o comprovante do próprio banco dele — nesse caso o problema está fora do EteronHub.
6. **Nunca** credite manualmente sem confirmar o status no Inter primeiro — isso quebraria a garantia de que todo crédito corresponde a um pagamento real (documento 1, fluxo de créditos).

## 5. Smoke tests pós-deploy

Depois de todo deploy em produção, rode:

```bash
BASE_URL=https://api.eteronhub.com node apps/api/scripts/smoke-test.mjs
```

O script confirma: a API está no ar, conectou no banco (via `/credit-packages`), o catálogo público responde, e o pipeline de autenticação está funcionando (login inválido retorna 401). Não testa o fluxo de pagamento real — isso exigiria gastar dinheiro de verdade a cada deploy, o que não vale a pena; a cobertura de pagamento vem dos testes unitários (`pnpm --filter api test`) mais uma verificação manual periódica com um valor mínimo.

## 6. Plano de rollback

- **Aplicação (API/frontend):** deploys devem ser feitos de forma que o deploy anterior continue disponível para rollback imediato (ex.: manter a imagem/build anterior, não sobrescrever). Reverter é redeployar a versão anterior.
- **Banco de dados:** migrations do Prisma são aditivas por padrão neste projeto. Antes de qualquer migration que remova ou renomeie algo, faça backup do banco e tenha o `migration.sql` de reversão pronto — o Prisma não gera rollback automático.
  - **Exceção:** `20261215120000_profile_areas_and_opportunities` troca `area` por `areas` e renomeia `JobPosting.companyId` para `ownerId`. Se nada novo foi gravado depois dela, restaure o backup feito no deploy (seção 8). Se já houver cadastros novos que precisam ficar, use o SQL abaixo. Ele **perde dados**: fica só a primeira área de cada perfil (e nenhuma, se ela não existia antes), e as oportunidades de profissionais e as sem valor são apagadas. Teste antes numa cópia do banco:
    ```sql
    begin;
    delete from "JobPosting" where "ownerRole" = 'WORKER' or "salaryMinCents" is null;
    alter table "Worker" add column "area" "ValueChainArea";
    alter table "Company" add column "area" "ValueChainArea";
    update "Worker" set "area" = "areas"[1] where "areas"[1]::text in
      ('ENGENHARIA','PROJETOS','FABRICACAO','MONTAGEM','FORNECEDORES','TECNOLOGIA');
    update "Company" set "area" = "areas"[1] where "areas"[1]::text in
      ('ENGENHARIA','PROJETOS','FABRICACAO','MONTAGEM','FORNECEDORES','TECNOLOGIA');
    alter table "Worker" drop column "areas", drop column "areaOther", drop column "segmentOther";
    alter table "Company" drop column "areas", drop column "areaOther";
    drop index "JobPosting_ownerRole_ownerId_idx";
    alter table "JobPosting" drop column "ownerRole", drop column "kind",
      alter column "salaryMinCents" set not null, alter column "salaryMaxCents" set not null;
    alter table "JobPosting" rename column "ownerId" to "companyId";
    create index "JobPosting_companyId_idx" on "JobPosting"("companyId");
    drop type "JobPostingOwnerRole";
    drop type "OpportunityKind";
    delete from "_prisma_migrations"
      where migration_name = '20261215120000_profile_areas_and_opportunities';
    commit;
    ```
    Os valores novos dos enums de área e segmento continuam no banco (o Postgres não remove valor de enum). Perfis e projetos que já usem um deles precisam ser corrigidos à mão, porque a API antiga não os reconhece. Créditos e registros de desbloqueio não são tocados, mas quem pagou para desbloquear uma oportunidade apagada aqui perde o contato. Antes de rodar, liste esses casos e combine a devolução com cada pessoa (não há tela nem comando para devolver créditos; trate como caso de suporte):
    ```sql
    select u."workerId", u."creditsSpent", u."jobPostingId" from "JobUnlock" u
    join "JobPosting" p on p.id = u."jobPostingId"
    where p."ownerRole" = 'WORKER' or p."salaryMinCents" is null;
    ```
- **Se o problema for na integração Pix** (ex.: certificado expirado, credencial revogada), a aplicação continua funcionando para todo o resto (cadastro, vagas, moderação, desbloqueio de vagas já pagas) — apenas a compra de novos créditos fica indisponível. Comunique isso claramente no lugar de tirar o sistema inteiro do ar.
- **Critério para reverter um deploy:** taxa de erro 5xx acima do normal por mais de alguns minutos, ou falha nos smoke tests pós-deploy (seção 5).

## 7. Deploy com Docker

As duas imagens são buildadas a partir da **raiz do monorepo** (o lockfile e o tsconfig base ficam lá):

```bash
docker build -f apps/api/Dockerfile -t eteronhub-api:<versão> .
docker build -f apps/web/Dockerfile --build-arg NEXT_PUBLIC_API_URL=https://api.eteronhub.com -t eteronhub-web:<versão> .
```

- **API** (porta 3000, `HEALTHCHECK` em `/health`): recebe toda a configuração por variável de ambiente em runtime (seção 2). Já vem com `NODE_ENV=production`, então recusa subir sem `JWT_SECRET` forte e `CORS_ORIGIN` válido — o erro lista o que falta.
- **Frontend** (porta 3002): `NEXT_PUBLIC_API_URL` é embutido no bundle durante o build, não lido em runtime. Homologação e produção precisam de imagens separadas; o build falha se o argumento não for passado.
- Os dois processos rodam como usuário `node`, não root.

**Ordem de um release:**

1. Build e publicação das imagens no registry (tag imutável por versão, para permitir o rollback da seção 6).
2. Migrations, uma vez, com a imagem nova da API — o container **não** migra ao subir:
   ```bash
   docker run --rm -e DATABASE_URL=... eteronhub-api:<versão> ./node_modules/.bin/prisma migrate deploy
   ```
3. Troca das réplicas da API, depois do frontend.
4. Smoke test (seção 5).

**Primeiro deploy em um banco que já tem dados:** a migration `20261120213000_credit_transaction_payment_unique` cria um índice único em `CreditTransaction.relatedPaymentId` e falha se já houver crédito duplicado para o mesmo pagamento. Antes de aplicar, confira:

```sql
select "relatedPaymentId", count(*) from "CreditTransaction"
where "relatedPaymentId" is not null group by 1 having count(*) > 1;
```

Se aparecer alguma linha, é crédito concedido em dobro — trate como incidente (estorno do excedente no saldo) antes de migrar.

**Admin inicial:** o seed (`prisma/seed.ts`) roda com `ts-node` e não está na imagem de produção. Rode-o uma vez a partir de um checkout do repositório, apontando `DATABASE_URL` para o banco de produção (`pnpm --filter api run prisma:seed`), e troque a senha logo em seguida (seção 3).

## 8. Produção na VPS (64.23.245.134)

O EteronHub roda na VPS compartilhada, atrás do `nginx-proxy` mantido no repositório `nginx-64.23.245.134` (config em `dominios/eteronhub/eteronhub.com.br.conf`):

- `https://eteronhub.com.br` → `eteronhub-web:3002`; `https://eteronhub.com.br/api/*` → `eteronhub-api:3000` (o nginx remove o prefixo `/api`). `www` redireciona para o domínio sem `www`.
- O domínio está no Cloudflare (proxy ligado, SSL "Full"). O nginx resolve o IP real pelo `CF-Connecting-IP` e a API usa `TRUST_PROXY_HOPS=1`.
- Postgres próprio (`eteronhub-db`) numa rede interna do compose, sem porta publicada; dados no volume `eteronhub_eteronhub-db`.
- Compose em `deploy/vps/docker-compose.yml`; segredos em `deploy/vps/.env` (chmod 600, só na VPS — modelo em `deploy/vps/.env.example`).

**Deploy de uma nova versão** (usuário `deploy`, a partir de `~/eteronhub`):

```bash
git pull --ff-only
C="docker compose -f deploy/vps/docker-compose.yml"
# why: a VPS tem pouca memória livre; buildar uma imagem por vez evita swap pesado nos outros sistemas.
$C build eteronhub-api && $C build eteronhub-web
$C run --rm --no-deps eteronhub-api ./node_modules/.bin/prisma migrate deploy
$C up -d
```

**Deploy que leva a migration `20261215120000_profile_areas_and_opportunities`:** ela renomeia e remove colunas, e os endpoints de vagas mudaram de lugar. A API antiga não funciona com o banco novo, e o site antigo não funciona com a API nova. Faça assim, com uma parada curta:

```bash
# 1. backup do banco, fora do repositório
docker exec eteronhub-db pg_dump -U eteronhub -Fc eteronhub > ~/backup-eteronhub-$(date +%F-%H%M).dump
# 2. guarda as imagens atuais, para poder voltar
docker tag eteronhub-api:latest eteronhub-api:anterior
docker tag eteronhub-web:latest eteronhub-web:anterior
# 3. build das duas, para a parada durar só a migration
$C build eteronhub-api && $C build eteronhub-web
$C stop eteronhub-api
$C run --rm --no-deps eteronhub-api ./node_modules/.bin/prisma migrate deploy
$C up -d
```

Para reverter, veja a seção 6.

**Permissões:** rode o `git pull` com o `umask` padrão (`022` ou `002`). Com `umask 077`, os arquivos novos entram na imagem sem leitura para o usuário `node`, e a migration falha com `EACCES` em `prisma/schema.prisma`.

**Fotos dos projetos:** a produção usa o Cloudflare R2 (bucket `eteronhub`, entregue em `https://fotos.eteronhub.com.br`). Sem as variáveis `STORAGE_*` no `.env`, as fotos passam a ficar no volume `eteronhub_eteronhub-uploads`, servidas pela própria API em `https://eteronhub.com.br/api/uploads/`. Três cuidados:

- O nginx do domínio precisa de `client_max_body_size 12m` no bloco de `/api/` (repositório `nginx-64.23.245.134`). Sem isso vale o `1M` do server, e foto de celular é recusada com 413 antes de chegar à API.
- Se usar o volume, ele não entra no backup do banco. Inclua-o: `docker run --rm -v eteronhub_eteronhub-uploads:/dados:ro -v ~/backups:/saida alpine tar czf /saida/uploads-$(date +%F).tgz -C /dados .`
- Para migrar para o Cloudflare R2, copie antes os arquivos do volume para o bucket e só depois preencha as `STORAGE_*`.

Depois do deploy, entre com uma conta de teste, crie um projeto e envie uma foto de celular (acima de 1 MB). O smoke test não cobre isso.

**Primeira instalação** (já feita uma vez): criar `deploy/vps/.env`, subir só o banco (`$C up -d eteronhub-db`), aplicar as migrations, rodar o seed do admin e dos pacotes de crédito com `$C run --rm --no-deps eteronhub-api node prisma/seed.ts` e então `$C up -d`.

**Pix:** com as variáveis `BANCO_INTER_*` vazias a aplicação funciona, mas a compra de créditos falha. Para ativar, preencha o `.env`, monte os certificados mTLS no `eteronhub-api` (volume somente leitura) e registre no Inter o webhook `https://eteronhub.com.br/api/webhooks/banco-inter`.
