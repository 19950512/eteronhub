# EteronHub — Design System

Guia visual e de front-end do `apps/web`. A vitrine viva, com todos os componentes
renderizados, fica em **`/design-system`** (fora do índice dos buscadores).

## Princípios

1. **Mobile-first.** O CSS base é o celular; telas maiores entram por
   `@media (min-width: …)`. Breakpoints usados: `560px`, `640px`, `768px`, `900px`
   (navegação desktop), `960px` (layouts com barra lateral) e `1024px`.
2. **App, não site.** No celular há tab bar fixa no rodapé, alvos de toque de no
   mínimo 44px, áreas seguras (`env(safe-area-inset-*)`) e campos com fonte de 16px
   (evita o zoom automático do iOS).
3. **Azul-petróleo e dourado.** A identidade "eteronhub": fundo azul-petróleo
   escuro (`--steel-950`), o dourado "Brass" (`--brass-400`) marca ação e o "hub".
   Dourado é fundo (com texto azul, `--color-on-primary`) ou detalhe — como cor de
   texto use `--color-primary-text` (`--brass-300`), por contraste.
4. **Escuro sempre.** O site tem um tema só, escuro, e não segue
   `prefers-color-scheme`. Cores sempre por token semântico (`--color-*`).
5. **Texto em pt-BR, código em inglês** (regra do `AGENTS.md`).
6. **Linha, não sombra.** Cantos arredondados (`--radius` 8px, `--radius-lg` 12px
   nas fotos e cards, `--radius-xl` 16px no hero), bordas de 1px em vez de sombra
   e neutros frios (aço). Fotos de obra reais carregam a home. Evite os clichês de template: rótulo laranja em caixa alta
   acima de cada título, ícone dentro de quadradinho colorido, grade de cards
   idênticos, degradês e blur. Listas (vagas, funções, passos) são linhas com
   régua, não cards.

## Estrutura

| Arquivo                         | Conteúdo                                                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/tokens.css`         | Paletas `--brass-*` / `--steel-*`, cores semânticas (`--color-*`), tipografia, espaçamento, raios, sombras, z-index e o tema escuro |
| `src/styles/base.css`           | Reset, tipografia base, foco visível, utilitários de texto                                                                          |
| `src/styles/layout.css`         | Container, header, drawer, tab bar, footer, grids                                                                                   |
| `src/styles/components.css`     | Botões, cards, badges, chips, alertas, formulários, skeleton, estado vazio                                                          |
| `src/styles/sections.css`       | Composições de página: home (`intro`, `block`, `trades`, `how`, `closing`), lista de vagas, auth, vaga, Pix                         |
| `src/styles/directory.css`      | Diretório, vitrine e painel de projetos: filtros, `profile-card`, `project-card`, galeria, `ecosystem-card` da home                 |
| `src/styles/utilities.css`      | `stack*` / `cluster*` — **importado por último** para vencer o `display` dos componentes                                            |
| `src/components/ui/`            | `Alert`, `Field`, `PageHeader`, `EmptyState`, `Spinner`/`PageLoading`, `StatusBadge`, `PasswordInput`, `ShareButton`                |
| `src/components/brand/logo.tsx` | `Logo` e `LogoMark`                                                                                                                 |
| `src/components/opportunities/` | `OpportunityCard`, `OpportunityResults`, `OpportunityBoard`, `OpportunityForm` e a gestão (`OpportunityManager`)                    |
| `src/components/dashboard/`     | "Meu painel": `WelcomeCard` (boas-vindas e barra de perfil completo), `OpportunitySummary`, `ShortcutCards`                         |
| `src/assets/images/index.ts`    | Fotos do setor, com texto alternativo e crédito                                                                                     |

Regra de ouro: **não use cores hexadecimais nem medidas soltas em componentes.** Use
`var(--color-*)`, `var(--space-*)`, `var(--radius*)`.

## Tokens principais

- **Ação:** `--color-primary` (Brass 400 `#e8b577` com texto azul `--steel-900`, nos
  dois temas).
- **Marca:** `LogoMark` é uma treliça com nós dourados (sem fonte, para funcionar
  como favicon); o nome é "eteron" + "hub" dourado, em minúsculas.
- **Régua:** `--color-rule` (traço forte de 1–2px sob o header, cabeçalhos de página
  e no topo de listas).
- **Texto:** `--color-text`, `--color-text-muted` (contraste ≥ 4,5:1 sobre
  `--color-surface` e `--color-bg`).
- **Status:** `--color-success|warning|danger|info` + `-soft` (fundo) e `-border`.
- **Tipografia:** uma família só, **Archivo** variável (eixo `wdth`), via
  `next/font`. Títulos e texto usam a largura normal (`--display-stretch: 100%`);
  o eixo continua carregado caso alguma peça precise estreitar. Tamanhos fluidos com
  `clamp()` (`--text-2xl`, `--text-3xl`, `--text-display`).

## Componentes (classes)

- **Botões:** `btn` + `btn-primary | btn-secondary | btn-ghost | btn-danger |
btn-danger-outline | btn-on-dark`, tamanhos `btn-sm | btn-lg`, `btn-block`. Um
  primário por bloco.
- **Cards:** `card`, `card-interactive` (links), `card-inverse` (destaque escuro),
  `card-section` (divisão interna). Use só para blocos de ação (formulários, saldo,
  pacotes); listagens usam `job-list` / `job-row`.
- **Status de oportunidade:** sempre `<StatusBadge status={...} />` — o mapeamento fica em
  `lib/format.ts`.
- **Formulários:** `<Field id label hint optional>` envolvendo o `input`; agrupe com
  `fieldset.fieldset` + `legend.fieldset-legend`; dois campos lado a lado com
  `field-row`; prefixos (R$, ícone) com `input-group`.
- **Carregamento:** prefira skeletons (`skeleton`, `OpportunityCardSkeleton`) a textos de
  "Carregando...". Para telas inteiras, `<PageLoading />`.
- **Vazio e erro:** `<EmptyState>` explica o porquê e oferece o próximo passo;
  erros usam `<Alert tone="error">` (anuncia para leitores de tela).

## Imagens

- Ficam em `src/assets/images/` e são importadas estaticamente (o Next gera WebP/AVIF
  e `srcset`). Toda foto **precisa** estar registrada em `marketImages`, com `alt` e
  crédito — a página `/creditos-de-imagens` é gerada a partir dele.
- Fontes atuais: Wikimedia Commons, domínio público e CC BY 2.0 (exige atribuição).
  Não use fotos sem licença clara.

## PWA / Web App

- `src/app/manifest.ts` → `/manifest.webmanifest` (standalone, atalhos para
  Oportunidades, Painel e Créditos).
- Ícones: `src/app/icon.svg` (favicon vetorial), `src/app/favicon.ico`,
  `src/app/apple-icon.png`, e `public/icons/` (192, 512 e 512 maskable). O desenho
  do `LogoMark` e do `icon.svg` deve ser idêntico; se mudar a marca, regere os PNGs a
  partir do `icon.svg` (fundo `#0e1319`; a marca ocupa ~72% nos ícones comuns e ~56%
  no maskable, para caber na área segura).
- `src/app/opengraph-image.jpg` é o preview de links (WhatsApp, LinkedIn). A URL
  absoluta vem de `NEXT_PUBLIC_SITE_URL` (padrão `https://eteronhub.com.br`).
- Service worker em `public/sw.js`, registrado só em produção. **Ele nunca guarda
  HTML de páginas nem respostas da API** — apenas assets versionados
  (`/_next/static`, `/_next/image`, `/icons`) e a página `/offline`, usada quando a
  navegação falha sem rede. Ao mudar a estratégia de cache, troque `VERSION` no
  arquivo para descartar o cache antigo.
- O `Dockerfile` copia `public/` para a imagem standalone; sem isso, ícones e SW
  respondem 404 em produção.
