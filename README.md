# SEPA · Front

React 19 + TypeScript + Vite, Tailwind v4, TanStack Router, TanStack Query e Axios.

## Rodando

```bash
npm install
npm run dev          # http://localhost:5173
```

Para a API responder, suba o back ([projeto-sepa-api](https://github.com/ana678/projeto-sepa-api)):

```bash
docker compose up -d db   # Postgres na porta 5433
./mvnw spring-boot:run    # API na porta 8080
```

Em dev, o Vite repassa `/api` para `http://localhost:8080`, então não é preciso configurar CORS no back. Para mudar endereços, copie `.env.example` para `.env.local`.

**Convenção:** os controllers do back ficam sob `/api` (ex.: `/api/fichas`).

## Entrada (sem login)

Não há login, por decisão do grupo. Em `/login` a pessoa escolhe quem é numa lista de pré-cadastrados (`GET /api/sessao/pessoas`), e o id fica no `localStorage`. Toda chamada leva o cabeçalho `X-Pessoa-Id`, e o perfil vem do cadastro (`GET /api/sessao`).

- As rotas em `src/routes/_app/` exigem uma pessoa escolhida. Cada perfil só abre a sua parte (ver `pages/session/access.ts`).
- Esse bloqueio no front é só de navegação. Quem decide o que cada perfil vê é a API, com `@PerfisPermitidos` nos controllers.
- Se a API responder 401, o front esquece a escolha, limpa o cache e volta para `/login`.
- Ao trocar de pessoa o cache do React Query é limpo, para ninguém ver dados da pessoa anterior.

## Scripts

| Comando            | O que faz                                           |
| ------------------ | --------------------------------------------------- |
| `npm run dev`      | servidor de desenvolvimento                         |
| `npm run build`    | checa tipos e gera `dist/`                          |
| `npm run lint`     | Biome: confere lint, formatação e ordem dos imports |
| `npm run lint:fix` | Biome: corrige automaticamente o que der            |
| `npm run format`   | Biome: só formata                                   |

Para o editor formatar ao salvar, instale a extensão do Biome (VS Code: `biomejs.biome`).

## Organização

Nomes de classes, funções, variáveis, arquivos e rotas ficam em inglês. Só os textos que aparecem na tela ficam em português.

```
src/
  routes/           rotas por arquivo (TanStack Router); cada arquivo só importa a tela
  routeTree.gen.ts  gerado pelo plugin do Vite: não editar
  app/              Providers e criação do router
  components/       layout (Sidebar, Topbar) e ui compartilhada (Button, Card, DataTable…)
  context/          só os Contexts e Providers (tema, toast, confirmação)
  pages/<x>/        telas e regras de um assunto (ex.: session/SelectPersonPage.tsx)
  lib/
    api/            chamadas ao back: http.ts (Axios), errors.ts (ApiError), queryClient.ts,
                    queryKeys.ts e um arquivo por assunto (ex.: session.ts)
    hooks/          todos os hooks (useSession, useProfile, useTheme, useToast, useConfirm)
    utils.ts        funções puras (cn, initials, normalizeText, formatDateBR…)
    profiles.ts     perfis e seus nomes na tela
  types.ts          tipos compartilhados
```

Para ligar um assunto novo à API, por exemplo as fichas mensais:

1. Em `lib/api/monthlyForms.ts`, uma função por endpoint usando `http`, que já tem o prefixo `/api` e o cabeçalho da pessoa. Converta ali os nomes que vêm do back.
2. Em `lib/api/queryKeys.ts`, crie a fábrica de chaves (`monthlyFormKeys`).
3. Em `lib/hooks/useMonthlyForms.ts`, escreva os `queryOptions` e os hooks (`useQuery`/`useMutation`). Nas mutations, invalide as chaves afetadas em `onSuccess`.
4. Crie a tela em `pages/monthly-forms/`, a rota em `routes/_app/`, o item no menu (`Sidebar.tsx`) e o prefixo do perfil em `pages/session/access.ts`.

Erros chegam como `ApiError`, com `status`, `message` e o corpo do Spring em `body`. O import `@/` aponta para `src/`.
