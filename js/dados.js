/* Planta Web: dados das seções interativas */
"use strict";
window.PW = window.PW || {};

/* ================= PLANTA ================= */
PW.SALAS = [
  { id: "cliente", rot: "NAVEGADOR · CLIENTE", x: 30, y: 50, w: 500, h: 420 },
  { id: "rede", rot: "REDE", x: 556, y: 50, w: 118, h: 420 },
  { id: "servidor", rot: "SERVIDOR · RUNTIME", x: 700, y: 50, w: 470, h: 420 },
  { id: "oficina", rot: "OFICINA · SUA MÁQUINA", x: 30, y: 500, w: 500, h: 250 },
  { id: "dados", rot: "DADOS", x: 700, y: 500, w: 210, h: 250 },
  { id: "entrega", rot: "ENTREGA · PRODUÇÃO", x: 930, y: 500, w: 240, h: 250 },
];

/* x,y,w,h no SVG (viewBox 1200 x 860) */
PW.ZONAS = [
  { id: "html", sala: "cliente", x: 50, y: 92, w: 220, h: 82, nome: "HTML", sub: "estrutura · acessibilidade",
    oque: "A estrutura e o significado da página: títulos, textos, formulários, imagens. É o que o navegador transforma no DOM, a árvore de elementos que o JavaScript e o CSS manipulam.",
    porque: "Sem uma estrutura semântica, leitores de tela, buscadores e até o seu próprio CSS ficam perdidos. HTML bem feito é acessível por padrão.",
    techs: [["HTML semântico", "header, main, nav, article", 1], ["<dialog>, <details>, popover", "componentes nativos", 1], ["ARIA", "só quando o HTML não basta", 0], ["Formulários nativos", "validação sem JS", 1]],
    antes: "Layout com <table>, <font> e <center>, um div para tudo e validação só no servidor ou com plugin jQuery." },
  { id: "css", sala: "cliente", x: 290, y: 92, w: 220, h: 82, nome: "CSS", sub: "layout · responsivo",
    oque: "A aparência: cores, tipografia, espaçamento e layout. Hoje o CSS tem Flexbox, Grid, variáveis, aninhamento, container queries e :has(), coisas que antes exigiam JavaScript ou pré-processador.",
    porque: "Um bom CSS deixa a interface consistente, responsiva (celular ao monitor ultrawide) e rápida, sem gambiarras.",
    techs: [["Flexbox e Grid", "layout de verdade", 1], ["Custom properties", "variáveis nativas", 1], ["Container queries", "responsivo por componente", 1], ["Nesting e @layer", "organização", 1], ["Sass", "ainda existe, menos necessário", 0]],
    antes: "float + clearfix, hacks para o IE6, prefixos -webkit-/-moz- na mão, Sass só para ter variáveis." },
  { id: "js", sala: "cliente", x: 50, y: 190, w: 220, h: 82, nome: "JavaScript", sub: "comportamento · DOM",
    oque: "A linguagem que roda no navegador (e no servidor, com Node). Moderna: const/let, arrow functions, módulos, async/await, fetch, desestruturação.",
    porque: "Tudo o que é interativo passa por JS. Frameworks como React são JavaScript organizado de um jeito específico.",
    techs: [["ES2025", "a linguagem atual", 1], ["Módulos ES (import/export)", "nativos no navegador", 1], ["fetch + async/await", "rede", 1], ["jQuery", "legado", 0]],
    antes: "var por todo lado, callbacks aninhados, $.ajax, $(document).ready e plugins jQuery para tudo." },
  { id: "react", sala: "cliente", x: 290, y: 190, w: 220, h: 82, nome: "Componentes", sub: "React 19",
    oque: "A interface dividida em peças reutilizáveis (componentes) que recebem dados (props) e guardam estado. Você descreve COMO a tela deve ficar e o React atualiza o DOM.",
    porque: "Telas complexas ficam previsíveis: a UI é uma função do estado. Acabou o 'achar o elemento e mudar na mão'.",
    techs: [["React 19", "o mais usado", 1], ["Vue, Svelte, Solid, Angular", "alternativas", 0], ["React Compiler", "otimização automática", 1], ["JSX/TSX", "HTML dentro do JS", 1]],
    antes: "Montar HTML com concatenação de strings em jQuery, ou templates do servidor (PHP/ASP) recarregando a página inteira." },
  { id: "estado", sala: "cliente", x: 50, y: 288, w: 220, h: 82, nome: "Estado e dados", sub: "hooks · cache no cliente",
    oque: "O que a tela 'lembra': o que foi digitado, a aba aberta, os dados que vieram da API. Hooks (useState, useReducer), Context e bibliotecas de cache de servidor.",
    porque: "Estado mal organizado é a maior fonte de bugs no frontend. Separar estado de UI de dados do servidor simplifica muito.",
    techs: [["useState / useReducer", "estado local", 1], ["TanStack Query", "dados do servidor", 1], ["Zustand", "estado global simples", 1], ["Redux Toolkit", "apps grandes/legados", 0]],
    antes: "Variáveis globais, dados guardados no próprio DOM (data-*), ViewState do WebForms, Redux com muito código repetido." },
  { id: "ui", sala: "cliente", x: 290, y: 288, w: 220, h: 82, nome: "Interface", sub: "Tailwind · design system",
    oque: "O sistema visual: tokens (cores, espaçamentos), componentes prontos e acessíveis, tema escuro. Tailwind gera CSS a partir de classes utilitárias.",
    porque: "Consistência e velocidade: em vez de inventar cada botão, você monta a partir de um sistema.",
    techs: [["Tailwind CSS v4", "classes utilitárias", 1], ["shadcn/ui", "componentes que viram seus", 1], ["Radix / Base UI", "acessibilidade pronta", 1], ["Bootstrap", "ainda usado, menos em apps novos", 0]],
    antes: "Bootstrap 3 + jQuery UI, CSS gigante com classes .btn-azul-grande-2, cada tela com um estilo." },
  { id: "rotas", sala: "cliente", x: 50, y: 386, w: 460, h: 66, nome: "Rotas e páginas", sub: "Next.js App Router · uma ponte entre cliente e servidor",
    oque: "Qual tela mostrar para cada URL. No Next.js, as pastas do projeto viram rotas, com layouts compartilhados, carregamento e erro por página.",
    porque: "O framework cuida de rotas, renderização, divisão de código e dados. Você foca na aplicação.",
    techs: [["Next.js 16", "o framework React mais usado", 1], ["React Router 7", "SPA ou full stack", 0], ["TanStack Start, Astro", "alternativas", 0]],
    antes: "Um arquivo .php ou .aspx por página, ou um roteador com #hash em SPAs antigas." },
  { id: "cache", sala: "rede", x: 570, y: 140, w: 90, h: 240, nome: "CDN", sub: "cache · edge", vertical: true,
    oque: "Servidores espalhados pelo mundo que guardam cópias do seu site perto do usuário. Páginas estáticas, imagens e JS saem dali em milissegundos.",
    porque: "Rede é o gargalo. Cache bem configurado é a otimização mais barata que existe.",
    techs: [["CDN da Vercel/Cloudflare", "automático no deploy", 1], ["Cache do Next (use cache)", "dados e páginas", 1], ["Redis", "cache de dados no servidor", 0]],
    antes: "Tudo saía de um único servidor no datacenter; cache era um Squid/Varnish configurado na mão, quando existia." },
  { id: "render", sala: "servidor", x: 720, y: 92, w: 210, h: 82, nome: "Renderização", sub: "SSR · SSG · RSC",
    oque: "Onde e quando o HTML é gerado: no navegador (CSR), no servidor a cada pedido (SSR), no build (SSG) ou em partes, com Server Components e streaming.",
    porque: "Define velocidade percebida, SEO e custo. Veja no Simulador como cada estratégia chega à tela.",
    techs: [["React Server Components", "padrão no Next", 1], ["Streaming + Suspense", "mostra o que já está pronto", 1], ["SSG/ISR", "páginas pré-geradas", 1], ["SPA pura (CSR)", "painéis internos", 0]],
    antes: "PHP/ASP geravam o HTML a cada pedido (SSR raiz!); depois veio a era SPA com tudo no navegador. Hoje é uma mistura das duas." },
  { id: "api", sala: "servidor", x: 945, y: 92, w: 205, h: 82, nome: "API", sub: "HTTP · Server Actions",
    oque: "Como o navegador conversa com o servidor: rotas HTTP (REST, JSON) ou Server Actions, funções do servidor chamadas direto de um formulário.",
    porque: "Separa o que pode ser público do que precisa de segredo (banco, chaves). Todo dado passa por aqui.",
    techs: [["Server Actions", "formulários sem API manual", 1], ["Route Handlers (route.ts)", "API REST no Next", 1], ["Hono / Express", "APIs separadas", 0], ["tRPC / GraphQL", "casos específicos", 0]],
    antes: "Um .php por ação (salvar.php, excluir.php), SOAP/WCF, $.post para endpoints que devolviam HTML." },
  { id: "auth", sala: "servidor", x: 720, y: 190, w: 210, h: 82, nome: "Autenticação", sub: "sessão · OAuth · segurança",
    oque: "Quem é o usuário e o que ele pode fazer. Sessões em cookies httpOnly, login social (OAuth), senhas com hash forte, proteção contra XSS/CSRF/SQL injection.",
    porque: "É onde um erro vira manchete. Use bibliotecas consolidadas em vez de inventar.",
    techs: [["Better Auth / Auth.js", "bibliotecas no seu código", 1], ["Clerk, Auth0", "serviços prontos", 0], ["argon2 / bcrypt", "hash de senha", 1], ["Passkeys", "login sem senha", 1]],
    antes: "$_SESSION['usuario'], senha em MD5 (ou pior, em texto), login montado com concatenação de SQL." },
  { id: "validacao", sala: "servidor", x: 945, y: 190, w: 205, h: 82, nome: "Validação", sub: "Zod · contratos",
    oque: "Conferir que os dados que chegam (formulários, APIs) têm o formato certo antes de usar. Com Zod, um único schema valida e gera o tipo TypeScript.",
    porque: "Nunca confie no navegador: tudo que vem de fora pode ser forjado.",
    techs: [["Zod 4", "schema + tipo", 1], ["Valibot, ArkType", "alternativas", 0], ["Validação nativa do HTML", "primeira barreira", 1]],
    antes: "if (empty($_POST['email'])) espalhado pelo código, regras duplicadas no JS e no servidor." },
  { id: "orm", sala: "servidor", x: 720, y: 288, w: 430, h: 82, nome: "Acesso a dados", sub: "Drizzle · Prisma · SQL tipado",
    oque: "A camada entre o código e o banco: schema em TypeScript, migrations versionadas e consultas com tipo. Você ainda pode (e deve) saber SQL.",
    porque: "Consultas tipadas pegam erros antes de rodar; migrations deixam o banco reproduzível em qualquer ambiente.",
    techs: [["Drizzle ORM", "próximo do SQL", 1], ["Prisma", "schema próprio, muito usado", 1], ["Kysely / SQL puro", "controle total", 0]],
    antes: "SQL concatenado em string, mysql_query, scripts de alteração rodados na mão em produção." },
  { id: "runtime", sala: "servidor", x: 720, y: 386, w: 430, h: 66, nome: "Runtime", sub: "Node.js 24 · edge · serverless", semAulas: true, zonaAulas: "build",
    oque: "Onde o código do servidor roda: Node.js num servidor, em funções serverless que sobem sob demanda ou no edge, perto do usuário.",
    porque: "Você escolhe entre um servidor sempre ligado e pagar só pelo uso. A Vercel e similares escolhem por você no deploy.",
    techs: [["Node.js 24 LTS", "o padrão", 1], ["Funções serverless", "escala automática", 1], ["Bun, Deno", "alternativas rápidas", 0]],
    antes: "Apache + PHP ou IIS + ASP.NET num servidor físico que alguém reiniciava quando travava." },
  { id: "banco", sala: "dados", x: 720, y: 542, w: 170, h: 188, nome: "PostgreSQL", sub: "banco relacional",
    oque: "Onde os dados moram de verdade. O Postgres virou o padrão das aplicações novas: relacional, JSON, busca textual, extensões (pgvector para IA).",
    porque: "Se você vem de banco de dados, aqui joga em casa. O novo é a forma como a aplicação usa o banco: migrations, pools, ORMs e bancos serverless.",
    techs: [["PostgreSQL", "padrão de mercado", 1], ["Neon / Supabase", "Postgres gerenciado e serverless", 1], ["SQLite / Turso", "apps pequenos e edge", 0], ["MongoDB", "documentos", 0]],
    antes: "MySQL com MyISAM, SQL Server/Oracle on-premises, backup em fita." },
  { id: "ts", sala: "oficina", x: 50, y: 542, w: 145, h: 82, nome: "TypeScript", sub: "tipos",
    oque: "JavaScript com tipos. O editor avisa erros enquanto você digita e completa nomes de campos e funções.",
    porque: "Virou o padrão em projetos profissionais: refatorar sem medo e documentar o código com os próprios tipos.",
    techs: [["TypeScript", "padrão", 1], ["JSDoc com tipos", "alternativa leve", 0]],
    antes: "Descobrir em produção que 'undefined is not a function'." },
  { id: "build", sala: "oficina", x: 210, y: 542, w: 145, h: 82, nome: "Build", sub: "pnpm · Vite",
    oque: "As ferramentas que transformam o seu código em arquivos otimizados: gerenciador de pacotes, bundler e servidor de desenvolvimento com recarga instantânea.",
    porque: "Você escreve em módulos, TS e JSX; o navegador recebe arquivos pequenos e compatíveis.",
    techs: [["pnpm / npm", "pacotes", 1], ["Vite", "dev server + build", 1], ["Turbopack", "padrão no Next 16", 1], ["webpack", "legado", 0]],
    antes: "Copiar jquery.min.js para a pasta /js, Grunt/Gulp, Bower, scripts .bat de build." },
  { id: "qualidade", sala: "oficina", x: 370, y: 542, w: 140, h: 82, nome: "Qualidade", sub: "Git · lint",
    oque: "Git para versionar, pull requests para revisar, ESLint/Biome para achar problemas e Prettier para formatar igual para todo mundo.",
    porque: "Código de time precisa de histórico, revisão e padrão automáticos, não de disciplina heroica.",
    techs: [["Git + GitHub", "versionamento e PR", 1], ["ESLint 9 / Biome 2", "lint", 1], ["Prettier", "formatação", 1]],
    antes: "SVN, pastas 'projeto_final_v2_AGORA_VAI', ou nenhum controle de versão." },
  { id: "testes", sala: "oficina", x: 50, y: 640, w: 220, h: 90, nome: "Testes", sub: "Vitest · Playwright",
    oque: "Código que testa código: unitários (funções), de componente (como o usuário usa a tela) e ponta a ponta (um navegador robô clicando no app).",
    porque: "Permite mudar com confiança. O CI roda tudo a cada pull request.",
    techs: [["Vitest", "unitário, rápido", 1], ["Testing Library", "componentes", 1], ["Playwright", "ponta a ponta", 1], ["MSW", "simula APIs", 0]],
    antes: "Testar clicando na mão antes de subir por FTP, e torcer." },
  { id: "ia", sala: "oficina", x: 290, y: 640, w: 220, h: 90, nome: "IA", sub: "assistentes · AI SDK",
    oque: "Assistentes de código no editor e no terminal, e modelos de IA dentro da aplicação (chat, resumo, busca semântica) chamados pelo servidor.",
    porque: "Acelera muito, mas quem entende o código continua sendo você: revisar, testar e proteger as chaves.",
    techs: [["Claude Code, Copilot", "assistentes", 1], ["AI SDK", "IA dentro do app", 1], ["pgvector", "busca semântica no Postgres", 0]],
    antes: "Copiar do fórum e do Stack Overflow." },
  { id: "deploy", sala: "entrega", x: 950, y: 542, w: 200, h: 82, nome: "Deploy e CI", sub: "Vercel · CI · Docker",
    oque: "Publicar automaticamente: cada push roda testes no CI e gera uma URL de pré-visualização; o merge na main vai para produção.",
    porque: "Publicar vira rotina sem medo, e voltar atrás leva um clique.",
    techs: [["Vercel / Netlify / Cloudflare", "deploy automático", 1], ["GitHub Actions", "CI", 1], ["Docker", "rodar em qualquer lugar", 1]],
    antes: "FTP direto no servidor de produção, sexta-feira à tarde." },
  { id: "observ", sala: "entrega", x: 950, y: 640, w: 200, h: 90, nome: "Observabilidade", sub: "Web Vitals · erros",
    oque: "Saber o que acontece em produção: performance real dos usuários (Core Web Vitals), erros com contexto (Sentry), logs e métricas.",
    porque: "O que não é medido não melhora. E é melhor descobrir o erro antes do usuário reclamar.",
    techs: [["Core Web Vitals", "LCP, INP, CLS", 1], ["Sentry", "erros", 1], ["OpenTelemetry", "padrão de métricas", 0], ["Lighthouse", "auditoria", 1]],
    antes: "Ler o log do Apache quando alguém ligava reclamando." },
];

/* setas entre salas (coordenadas do SVG) */
PW.FLUXOS = [
  { d: "M530 200 L570 200", rot: "" }, { d: "M660 200 L700 200", rot: "" },
  { d: "M530 330 C610 330, 620 330, 700 330", rot: "HTTP · fetch" },
  { d: "M805 470 L805 542", rot: "SQL" },
  { d: "M530 690 C700 800, 880 800, 950 690", rot: "git push → CI → deploy" },
  { d: "M1050 542 L1050 470", rot: "publica" },
];

/* ================= SIMULADOR ================= */
/* atores (colunas) */
PW.SIM_ATORES = [
  { id: "nav", nome: "Navegador", sub: "seu celular" },
  { id: "cdn", nome: "CDN", sub: "perto de você" },
  { id: "srv", nome: "Servidor", sub: "Next.js / Node" },
  { id: "db", nome: "Banco", sub: "PostgreSQL" },
];
/* passos: de, para (igual = processamento local), rot, ms, rede (true = viaja pela rede), tela (estado da tela ao FIM do passo), marca (métrica), nota */
PW.SIM_MODOS = [
  { id: "csr", nome: "CSR", nome2: "Client-Side Rendering (SPA)", resumo: "o navegador monta tudo",
    bom: "Painéis internos atrás de login, onde SEO não importa e o usuário fica muito tempo na mesma tela.",
    ruim: "Primeira visita lenta em celular fraco; buscadores e prévias de link veem uma página vazia.",
    js: 320,
    passos: [
      { de: "nav", para: "cdn", rot: "GET /", ms: 60, rede: 1, nota: "Você digita o endereço. O pedido vai para a CDN mais próxima." },
      { de: "cdn", para: "nav", rot: "index.html (vazio: só <div id=root>)", ms: 60, rede: 1, tela: "branca", marca: "TTFB", nota: "Chega um HTML quase vazio, rápido, mas sem conteúdo nenhum. A tela continua branca." },
      { de: "nav", para: "cdn", rot: "GET /assets/app.js", ms: 60, rede: 1, nota: "O HTML manda baixar o JavaScript da aplicação inteira." },
      { de: "cdn", para: "nav", rot: "app.js (320 KB)", ms: 380, rede: 1, nota: "Arquivo grande: num 4G fraco, isso pesa. Enquanto baixa, nada aparece." },
      { de: "nav", para: "nav", rot: "executa React, monta a tela", ms: 260, tela: "shell", marca: "FCP", nota: "O React roda e desenha o esqueleto (cabeçalho e placeholders). Ainda sem dados." },
      { de: "nav", para: "srv", rot: "GET /api/tarefas", ms: 80, rede: 1, nota: "Só AGORA o navegador pede os dados para a API. Repare quanto tempo já passou." },
      { de: "srv", para: "db", rot: "SELECT … FROM tarefas", ms: 30, nota: "O servidor consulta o banco." },
      { de: "db", para: "srv", rot: "12 linhas", ms: 30 },
      { de: "srv", para: "nav", rot: "JSON", ms: 80, rede: 1, nota: "Os dados voltam como JSON." },
      { de: "nav", para: "nav", rot: "renderiza a lista", ms: 60, tela: "interativo", marca: "LCP", marca2: "INTERATIVO", nota: "Finalmente o conteúdo aparece, e já está interativo, porque o JS chegou antes de tudo." },
    ] },
  { id: "ssr", nome: "SSR", nome2: "Server-Side Rendering", resumo: "HTML pronto a cada pedido",
    bom: "Páginas com dados que mudam a cada pedido ou por usuário e que precisam aparecer rápido e ser indexadas.",
    ruim: "O usuário espera o servidor terminar TODAS as consultas antes de ver qualquer coisa; custa servidor a cada visita.",
    js: 280,
    passos: [
      { de: "nav", para: "srv", rot: "GET /tarefas", ms: 80, rede: 1, nota: "O pedido vai direto ao servidor (página dinâmica não fica na CDN)." },
      { de: "srv", para: "db", rot: "SELECT … FROM tarefas", ms: 30, nota: "Antes de responder, o servidor busca os dados." },
      { de: "db", para: "srv", rot: "12 linhas", ms: 30 },
      { de: "srv", para: "srv", rot: "renderiza React → HTML", ms: 120, nota: "O servidor roda os componentes e gera o HTML completo. Enquanto isso, a tela do usuário segue branca." },
      { de: "srv", para: "nav", rot: "HTML completo", ms: 90, rede: 1, tela: "conteudo", marca: "TTFB", marca2: "FCP · LCP", nota: "O HTML já vem com a lista. O usuário VÊ tudo de uma vez, mas os botões ainda não funcionam." },
      { de: "nav", para: "cdn", rot: "GET app.js", ms: 60, rede: 1, nota: "Agora o navegador baixa o JS para tornar a página interativa." },
      { de: "cdn", para: "nav", rot: "app.js (280 KB)", ms: 340, rede: 1 },
      { de: "nav", para: "nav", rot: "hidratação", ms: 180, tela: "interativo", marca: "INTERATIVO", nota: "Hidratação: o React 'adota' o HTML que já está na tela e liga os eventos. Agora sim, clicar funciona." },
    ] },
  { id: "ssg", nome: "SSG", nome2: "Static Site Generation", resumo: "HTML gerado no build",
    bom: "Conteúdo que muda pouco: blog, documentação, landing pages, catálogo. Rápido e barato.",
    ruim: "Dado novo só aparece no próximo build; não serve para conteúdo por usuário.",
    js: 90,
    build: [
      { de: "srv", para: "db", rot: "SELECT (no build)", ms: 0 },
      { de: "db", para: "srv", rot: "linhas", ms: 0 },
      { de: "srv", para: "cdn", rot: "HTML pronto → CDN", ms: 0 },
    ],
    passos: [
      { de: "nav", para: "cdn", rot: "GET /tarefas", ms: 60, rede: 1, nota: "O trabalho pesado aconteceu ANTES, no deploy (faixa roxa). A CDN já tem o HTML pronto." },
      { de: "cdn", para: "nav", rot: "HTML completo (do cache)", ms: 70, rede: 1, tela: "conteudo", marca: "TTFB", marca2: "FCP · LCP", nota: "Resposta imediata, direto da CDN perto de você: conteúdo na tela em milissegundos." },
      { de: "nav", para: "cdn", rot: "GET app.js", ms: 60, rede: 1 },
      { de: "cdn", para: "nav", rot: "app.js (90 KB)", ms: 120, rede: 1, nota: "Página majoritariamente estática: pouco JS." },
      { de: "nav", para: "nav", rot: "hidratação", ms: 70, tela: "interativo", marca: "INTERATIVO", nota: "Hidratação rápida e pronto." },
    ] },
  { id: "isr", nome: "ISR", nome2: "Regeneração incremental", resumo: "estático que se atualiza sozinho",
    bom: "Páginas muito acessadas com dados que podem ter alguns minutos de atraso: preços, rankings, notícias.",
    ruim: "Um visitante pode ver a versão anterior por alguns instantes; é preciso escolher bem o tempo de revalidação.",
    js: 90,
    passos: [
      { de: "nav", para: "cdn", rot: "GET /ranking", ms: 60, rede: 1, nota: "A CDN tem uma versão em cache, mas ela já passou do prazo (ex.: revalidar a cada 60 s)." },
      { de: "cdn", para: "nav", rot: "HTML do cache (antigo)", ms: 70, rede: 1, tela: "conteudo", marca: "TTFB", marca2: "FCP · LCP", nota: "Mesmo vencida, a versão em cache é entregue na hora: o usuário não espera ('stale-while-revalidate')." },
      { de: "cdn", para: "srv", rot: "regenera em segundo plano", ms: 50, bg: 1, nota: "Em paralelo, a CDN pede ao servidor uma versão nova. O usuário não espera por isso." },
      { de: "srv", para: "db", rot: "SELECT", ms: 30, bg: 1 },
      { de: "db", para: "srv", rot: "linhas novas", ms: 30, bg: 1 },
      { de: "srv", para: "cdn", rot: "HTML novo → cache", ms: 60, bg: 1, nota: "O próximo visitante já recebe a versão atualizada." },
      { de: "nav", para: "cdn", rot: "GET app.js", ms: 60, rede: 1 },
      { de: "cdn", para: "nav", rot: "app.js (90 KB)", ms: 120, rede: 1 },
      { de: "nav", para: "nav", rot: "hidratação", ms: 70, tela: "interativo", marca: "INTERATIVO" },
    ] },
  { id: "rsc", nome: "RSC + Streaming", nome2: "Server Components com streaming", resumo: "o padrão do Next.js hoje",
    bom: "O padrão do App Router: a moldura aparece na hora, os dados chegam em pedaços e só os componentes interativos mandam JS.",
    ruim: "Modelo mental novo (o que roda no servidor e o que roda no cliente); precisa de servidor ou plataforma compatível.",
    js: 70,
    passos: [
      { de: "nav", para: "srv", rot: "GET /tarefas", ms: 80, rede: 1, nota: "O pedido chega ao servidor." },
      { de: "srv", para: "nav", rot: "HTML da moldura (layout + loading)", ms: 80, rede: 1, tela: "shell", marca: "TTFB", marca2: "FCP", nota: "Sem esperar o banco, o servidor já ENVIA o layout e o esqueleto (loading.tsx / Suspense). O usuário vê algo quase na hora." },
      { de: "srv", para: "db", rot: "SELECT … (em paralelo)", ms: 30, nota: "Enquanto o navegador desenha a moldura, o servidor consulta o banco." },
      { de: "db", para: "srv", rot: "12 linhas", ms: 30 },
      { de: "srv", para: "nav", rot: "stream: lista renderizada", ms: 70, rede: 1, tela: "conteudo", marca: "LCP", nota: "Na MESMA resposta (streaming), chega o pedaço com a lista. Server Components não mandam o código deles ao navegador, só o resultado." },
      { de: "nav", para: "cdn", rot: "GET JS dos componentes 'use client'", ms: 60, rede: 1, nota: "Só os componentes interativos (o botão 'feita') precisam de JS." },
      { de: "cdn", para: "nav", rot: "JS (70 KB)", ms: 100, rede: 1 },
      { de: "nav", para: "nav", rot: "hidrata só as partes interativas", ms: 60, tela: "interativo", marca: "INTERATIVO", nota: "Pronto: rápido de ver, rápido de usar e com pouco JS." },
    ] },
];

/* ================= MÁQUINA DO TEMPO ================= */
PW.ERAS = [
  { ano: 2004, nome: "Página inteira no servidor", curto: "PHP + MySQL",
    stack: ["PHP 4", "MySQL", "HTML 4 com <table>", "FTP", "Apache"], srv: 100,
    como: "Cada clique recarregava a página inteira. O PHP abria o banco, fazia a consulta e cuspia o HTML misturado com SQL. Para marcar uma tarefa, um link com ?feita=3 ia ao servidor e voltava a página toda.",
    dores: ["SQL concatenado com dados do usuário: SQL injection em todo canto", "Layout com tabelas e <font>, impossível de manter", "Recarregar a página a cada ação", "Deploy por FTP direto na produção"],
    fica: "A ideia de renderizar no servidor voltou com força, mas com componentes, tipos e segurança.",
    arquivos: [["tarefas.php", "html", `<?php
$c = mysql_connect("localhost", "root", "");
mysql_select_db("app");
if (isset($_GET['feita'])) {
  // SQL injection: o id vem direto da URL
  mysql_query("UPDATE tarefas SET feita=1 WHERE id=" . $_GET['feita']);
}
$r = mysql_query("SELECT * FROM tarefas");
?>
<table width="100%" border="0" cellpadding="4">
<?php while ($t = mysql_fetch_assoc($r)) { ?>
  <tr bgcolor="#EEEEEE">
    <td><font face="Verdana" size="2"><?= $t['titulo'] ?></font></td>
    <td><a href="?feita=<?= $t['id'] ?>">feita</a></td>
  </tr>
<?php } ?>
</table>`]] },
  { ano: 2009, nome: "AJAX e jQuery", curto: "jQuery + AJAX",
    stack: ["jQuery 1.x", "AJAX ($.getJSON)", "PHP devolvendo JSON", "CSS com float", "plugins jQuery"], srv: 55,
    como: "A página carregava uma vez e o jQuery buscava dados em segundo plano (AJAX), montando HTML com concatenação de strings. Marcar como feita não recarregava mais a página: o JS alterava o DOM na mão.",
    dores: ["HTML montado com strings: XSS e código ilegível", "O estado ficava espalhado no DOM (classes, data-*)", "Callbacks aninhados", "Cada tela era um emaranhado de seletores"],
    fica: "fetch nativo, querySelector e classList vieram do jQuery. O 'achar elemento e mudar na mão' é o que o React aposentou.",
    arquivos: [["tarefas.js", "js", `$(document).ready(function () {
  $.getJSON("/tarefas.php", function (lista) {
    $.each(lista, function (i, t) {
      $("#lista").append(
        '<li data-id="' + t.id + '">' + t.titulo +
        ' <a href="#" class="feita">feita</a></li>'
      );
    });
  });

  $("#lista").on("click", ".feita", function (e) {
    e.preventDefault();
    var li = $(this).closest("li");
    $.post("/feita.php", { id: li.data("id") }, function () {
      li.addClass("ok");
    });
  });
});`]] },
  { ano: 2013, nome: "Frameworks MVC no navegador", curto: "AngularJS / Backbone",
    stack: ["AngularJS 1.x", "two-way binding", "API REST", "Grunt / Bower", "Bootstrap 3"], srv: 30,
    como: "O navegador passou a ter uma aplicação de verdade: templates com {{ }}, controllers e binding nos dois sentidos. O servidor virou uma API REST que só devolve JSON.",
    dores: ["Binding nos dois sentidos difícil de depurar em telas grandes", "AngularJS 1 foi abandonado (Angular 2 era outro framework)", "Ferramentas de build frágeis (Grunt, Bower)", "SEO ruim: o HTML inicial vinha vazio"],
    fica: "Componentização, API REST e a separação frontend/backend.",
    arquivos: [["tarefas.html", "html", `<ul ng-controller="TarefasCtrl">
  <li ng-repeat="t in tarefas" ng-class="{ok: t.feita}">
    {{t.titulo}}
    <button ng-click="marcar(t)">feita</button>
  </li>
</ul>

<script>
app.controller("TarefasCtrl", function ($scope, $http) {
  $http.get("/api/tarefas").then(function (r) {
    $scope.tarefas = r.data;
  });
  $scope.marcar = function (t) {
    $http.post("/api/tarefas/" + t.id + "/feita").then(function () {
      t.feita = true;
    });
  };
});
</script>`]] },
  { ano: 2017, nome: "React e a SPA", curto: "React + Redux + webpack",
    stack: ["React 15/16 (classes)", "Redux", "webpack + Babel", "ES2015+", "npm"], srv: 15,
    como: "A interface virou função do estado: você descreve como a tela deve ser e o React atualiza o DOM. Tudo rodava no navegador (SPA); o servidor só entregava um HTML vazio e uma API.",
    dores: ["Muito código repetido (Redux, classes, this)", "Bundles enormes: primeira visita lenta", "Configurar webpack era uma profissão", "SEO e prévias de link ainda ruins"],
    fica: "Componentes, JSX, estado imutável e o fluxo de dados de cima para baixo. A base do React de hoje.",
    arquivos: [["Tarefas.jsx", "jsx", `class Tarefas extends React.Component {
  state = { tarefas: [] };

  componentDidMount() {
    fetch("/api/tarefas")
      .then((r) => r.json())
      .then((tarefas) => this.setState({ tarefas }));
  }

  marcar(id) {
    fetch("/api/tarefas/" + id + "/feita", { method: "POST" }).then(() =>
      this.setState((s) => ({
        tarefas: s.tarefas.map((t) => (t.id === id ? { ...t, feita: true } : t)),
      }))
    );
  }

  render() {
    return (
      <ul>
        {this.state.tarefas.map((t) => (
          <li key={t.id} className={t.feita ? "ok" : ""}>
            {t.titulo} <button onClick={() => this.marcar(t.id)}>feita</button>
          </li>
        ))}
      </ul>
    );
  }
}`]] },
  { ano: 2020, nome: "Hooks e meta-frameworks", curto: "React Hooks + Next (pages)",
    stack: ["React 16.8+ (hooks)", "Next.js (pages/)", "getServerSideProps", "TypeScript chegando", "Vercel"], srv: 45,
    como: "Hooks acabaram com as classes. O Next.js trouxe a renderização no servidor de volta para o React: a página vinha com dados (SSR) e depois era hidratada. API e frontend no mesmo projeto.",
    dores: ["Duas fontes de dados (props do servidor + fetch no cliente)", "Todo componente mandava JS para o navegador, mesmo os estáticos", "Escrever uma API só para o próprio formulário", "Estados de carregamento e erro feitos na mão"],
    fica: "Hooks, o Next como framework padrão e o deploy por git push.",
    arquivos: [["pages/tarefas.jsx", "jsx", `export async function getServerSideProps() {
  const tarefas = await db.query("select * from tarefas");
  return { props: { tarefas } };
}

export default function Pagina({ tarefas: iniciais }) {
  const [tarefas, setTarefas] = useState(iniciais);

  async function marcar(id) {
    await fetch("/api/tarefas/" + id + "/feita", { method: "POST" });
    setTarefas((ts) => ts.map((t) => (t.id === id ? { ...t, feita: true } : t)));
  }

  return (
    <ul>
      {tarefas.map((t) => (
        <li key={t.id} className={t.feita ? "ok" : ""}>
          {t.titulo} <button onClick={() => marcar(t.id)}>feita</button>
        </li>
      ))}
    </ul>
  );
}`], ["pages/api/tarefas/[id]/feita.js", "js", `export default async function handler(req, res) {
  await db.query("update tarefas set feita = true where id = $1", [req.query.id]);
  res.status(200).json({ ok: true });
}`]] },
  { ano: 2026, nome: "Server Components e Actions", curto: "Next 16 + RSC + TS",
    stack: ["Next.js 16 (App Router)", "React 19", "Server Components", "Server Actions", "TypeScript", "Drizzle + Postgres", "Tailwind v4"], srv: 75,
    como: "O círculo se fecha: o componente consulta o banco direto no servidor, como o PHP fazia, mas tipado, seguro (consultas parametrizadas) e componentizado. O botão chama uma Server Action, uma função do servidor, sem você escrever API. Só o que é interativo vai como JS para o navegador.",
    dores: ["Modelo mental novo: o que roda no servidor e o que roda no cliente", "Cache e revalidação exigem atenção", "Muitas opções no ecossistema"],
    fica: "É o ponto de partida desta plataforma. As aulas levam você até aqui, passo a passo.",
    arquivos: [["app/tarefas/page.tsx", "tsx", `// Server Component: roda só no servidor, pode falar com o banco
import { db } from "@/db";
import { tarefas } from "@/db/schema";
import { marcarFeita } from "./actions";

export default async function Page() {
  const lista = await db.select().from(tarefas);

  return (
    <ul className="space-y-2">
      {lista.map((t) => (
        <li key={t.id} className={t.feita ? "text-zinc-400 line-through" : ""}>
          {t.titulo}
          <form action={marcarFeita.bind(null, t.id)} className="inline">
            <button className="ml-2 rounded bg-blue-600 px-2 text-white">feita</button>
          </form>
        </li>
      ))}
    </ul>
  );
}`], ["app/tarefas/actions.ts", "ts", `"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tarefas } from "@/db/schema";

export async function marcarFeita(id: number) {
  // consulta parametrizada: sem SQL injection
  await db.update(tarefas).set({ feita: true }).where(eq(tarefas.id, id));
  revalidatePath("/tarefas"); // a página é refeita com o dado novo
}`]] },
];

/* ================= DICIONÁRIO ANTES → HOJE ================= */
PW.DICIONARIO = [
  ["$(\"#id\") / jQuery", "document.querySelector · React", "O DOM nativo ficou bom; com React você nem procura elementos, descreve a tela.", "js"],
  ["$.ajax / XMLHttpRequest", "fetch + async/await", "Nativo, baseado em Promises, legível de cima para baixo.", "js"],
  ["var", "const / let", "Escopo de bloco e intenção clara (const = não reatribui).", "js"],
  ["callbacks aninhados", "Promises e async/await", "Fim do 'callback hell'; try/catch funciona para erros assíncronos.", "js"],
  ["prototype / funções construtoras", "class · funções e objetos simples", "Sintaxe de classe nativa; em React quase tudo é função.", "js"],
  ["RequireJS / AMD / <script> em ordem", "ES Modules (import/export)", "Módulos nativos no navegador e no Node.", "js"],
  ["Grunt / Gulp", "Vite · Turbopack", "Dev server instantâneo e build otimizado sem configurar quase nada.", "ferramentas"],
  ["Bower / copiar .js para a pasta", "pnpm / npm", "Dependências declaradas no package.json, versões travadas no lockfile.", "ferramentas"],
  ["SVN / pasta _v2_final", "Git + GitHub + pull request", "Histórico, ramos e revisão de código antes de juntar.", "ferramentas"],
  ["FTP na produção", "git push → CI → deploy automático", "Cada push testa e publica; URL de prévia por pull request; rollback em um clique.", "producao"],
  ["<table> para layout · float + clearfix", "Flexbox · Grid", "Layout de verdade, responsivo, sem hacks.", "css"],
  ["Sass só para ter variáveis", "CSS custom properties · nesting nativo", "O próprio CSS ganhou variáveis (que mudam em tempo real) e aninhamento.", "css"],
  ["media queries para tudo", "container queries · clamp()", "O componente se adapta ao espaço que ele tem, não só à tela.", "css"],
  ["hacks para IE / prefixos na mão", "Baseline · Lightning CSS / autoprefixer", "Navegadores atualizam sozinhos; o build cuida da compatibilidade.", "css"],
  ["Bootstrap 3 + jQuery UI", "Tailwind CSS · shadcn/ui · Radix", "Design system próprio, componentes acessíveis cujo código fica no seu projeto.", "ui"],
  ["Templates PHP/ASP/JSP", "Componentes React (JSX)", "Pedaços reutilizáveis com props e estado, testáveis isoladamente.", "react"],
  ["ViewState (WebForms) · dados no DOM", "useState · useReducer · TanStack Query", "Estado explícito; dados do servidor com cache, recarga e estados de carregamento.", "reactpro"],
  ["include('header.php')", "layout.tsx (Next.js)", "Layouts aninhados que não recarregam ao navegar.", "next"],
  ["um .php por página", "rotas por pastas (app/…/page.tsx)", "A estrutura de pastas é o mapa do site.", "next"],
  ["salvar.php recebendo POST", "Server Actions", "Função do servidor chamada direto do formulário, com validação e revalidação.", "next"],
  ["SOAP / WCF / .asmx", "REST + JSON · Route Handlers", "HTTP simples, JSON legível, ferramentas por toda parte.", "backend"],
  ["mysql_query(\"… \" . $_GET['id'])", "ORM / consultas parametrizadas", "Sem SQL injection; com Drizzle/Prisma o resultado ainda vem tipado.", "backend"],
  ["$_SESSION + senha em MD5", "Better Auth / Auth.js · cookie httpOnly · argon2", "Sessões seguras, login social, passkeys e hash de senha adequado.", "backend"],
  ["validação duplicada no JS e no servidor", "Zod (um schema, dos dois lados)", "Um schema valida em tempo de execução e gera o tipo TypeScript.", "backend"],
  ["script de ALTER TABLE na mão", "migrations versionadas", "Mudanças de banco no Git, aplicadas igual em todo ambiente.", "backend"],
  ["testar clicando antes de subir", "Vitest · Testing Library · Playwright", "Testes automáticos rodando no CI a cada pull request.", "testes"],
  ["log do Apache · ‘o cliente ligou’", "Sentry · Core Web Vitals · logs estruturados", "Erros com contexto e performance real dos usuários.", "producao"],
  ["Moment.js", "Intl · Temporal", "Formatação de data e número nativa; Temporal resolve fusos e datas direito.", "js"],
  ["lodash para tudo", "métodos nativos (map, structuredClone, Object.groupBy…)", "A linguagem absorveu a maioria das utilidades.", "js"],
  ["servidor físico no CPD", "serverless · containers · edge", "Escala sozinho e você paga pelo uso.", "producao"],
  ["Stack Overflow e fórum", "assistentes de IA + documentação oficial", "Mais rápido, mas exige revisar e entender o que foi gerado.", "producao"],
];

/* ================= PLANO ================= */
PW.FASES = [
  { n: 0, nome: "Reorientação", objetivo: "Entender o mapa da web moderna e deixar o ambiente pronto. Se você nunca programou, aprender lógica de programação.", mods: ["comece", "logica"],
    projeto: "Ambiente pronto: Node, pnpm, Git e VS Code instalados; um repositório seu no GitHub." },
  { n: 1, nome: "Fundamentos do navegador", objetivo: "HTML, CSS e JavaScript modernos, sem framework, para entender o que os frameworks fazem por você.", mods: ["html", "css", "js"],
    projeto: "Página pessoal responsiva (HTML + CSS + JS puros) publicada no GitHub Pages, com tema claro/escuro e um formulário acessível." },
  { n: 2, nome: "Ferramentas e tipos", objetivo: "TypeScript e o ferramental profissional: pnpm, Vite, Git, lint.", mods: ["ts", "ferramentas"],
    projeto: "Mini-app Vite + TypeScript que consome uma API pública e mostra os dados com filtros. Com ESLint/Prettier e commits organizados." },
  { n: 3, nome: "React", objetivo: "Pensar em componentes, estado e dados; os recursos do React 19.", mods: ["react", "reactpro"],
    projeto: "Painel de tarefas em React (Vite + TS): criar, filtrar, marcar como feita, salvar no localStorage e buscar dados de uma API." },
  { n: 4, nome: "Interface", objetivo: "Tailwind, design system e componentes acessíveis.", mods: ["ui"],
    projeto: "Refazer o painel com Tailwind e shadcn/ui: tema escuro, navegação por teclado e layout responsivo." },
  { n: 5, nome: "Full stack com Next.js", objetivo: "Next.js, Server Components, Server Actions, APIs, Postgres, ORM e autenticação.", mods: ["next", "backend"],
    projeto: "App Next.js com Postgres: CRUD de um assunto que você conhece (ex.: inventário de bancos de dados que você administra), com login." },
  { n: 6, nome: "Qualidade e produção", objetivo: "Testes, CI, deploy, performance, observabilidade e IA no fluxo de trabalho.", mods: ["testes", "producao", "legado"],
    projeto: "Colocar o app da fase 5 em produção: testes no CI, deploy na Vercel, Sentry e Web Vitals verdes." },
  { n: 7, nome: "Projeto final", objetivo: "Construir do zero um app full stack completo, passo a passo, no seu PC.", mods: ["projeto"],
    projeto: "Diário de Estudos full stack publicado, no seu portfólio, com README caprichado." },
];
PW.PERFIS = [
  { id: "exdev", nome: "Já fui dev (tecnologias antigas)", desc: "Sabe lógica e web 'clássica'. Revisa rápido os fundamentos e foca no que mudou.", rapido: ["html", "comece", "logica"], fator: 0.85 },
  { id: "zero", nome: "Começando do zero", desc: "Nunca programou? Começa pela lógica de programação e segue tudo na ordem, sem pular. Mais tempo de prática por aula.", rapido: [], fator: 1.25 },
  { id: "dados", nome: "Venho de banco/backend", desc: "SQL e servidor são terreno conhecido; mais tempo em JS, React e interface.", rapido: ["html", "logica"], fator: 1 },
];
