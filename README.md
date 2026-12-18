# EteronHub

Marketplace B2B do setor de metalurgia e estruturas metálicas: conecta empresas e
profissionais. Os dois publicam oportunidades (vagas, serviços e parcerias), que passam
por moderação e aparecem de forma anônima; profissionais compram créditos via Pix para
desbloquear os dados de contato de quem publicou.

## Documentação

- [Produto e Regras de Negócio](docs/01-produto-e-regras-de-negocio.md) — personas,
  fluxo ponta a ponta, regras de negócio, glossário.
- [Modelo de Domínio](docs/02-modelo-de-dominio.md) — entidades, value objects, casos
  de uso e portas por módulo.
- [Arquitetura Técnica](docs/03-arquitetura-tecnica.md) — stack, camadas de Clean
  Architecture, estrutura de pastas, contratos de API.
- [Roadmap do MVP](docs/04-roadmap-mvp.md) — fases de execução.
- [Operação e Lançamento](docs/05-operacao-e-lancamento.md) — checklist de produção,
  runbook de reconciliação e plano de rollback.

## Stack

NestJS (backend) + Next.js (frontend) + PostgreSQL/Prisma, com Clean Architecture
(Domain → Application → Infra → Container) e integração direta com a API Pix do Banco
Inter.
