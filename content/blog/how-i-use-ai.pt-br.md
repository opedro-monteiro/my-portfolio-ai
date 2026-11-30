IA não substitui o trabalho de engenharia: ela muda onde eu gasto o meu tempo. Hoje eu escrevo menos código à mão e gasto mais tempo definindo contexto, discutindo decisões e revisando entregas. Este post descreve o fluxo que eu uso no dia a dia, com as ferramentas pelo nome, e onde ele ainda falha.

Uso como exemplo o chat com RAG deste portfólio — a IA que responde perguntas sobre os meus projetos na página inicial.

## 1. Preparar o terreno

Antes da primeira linha de código, eu preparo a codebase para que o agente trabalhe dentro das regras do projeto, e não das regras que ele imagina. O que muda é o ponto de partida:

- **Projeto novo:** defino stack, bibliotecas e metodologia — DDD, Clean Architecture ou uma estrutura modular simples, dependendo do tamanho do domínio e de quantas pessoas vão mexer no código.
- **Projeto existente:** primeiro o agente mapeia o que já existe (estrutura, convenções, padrões de componentes), e as regras são escritas a partir disso, não contra isso.

Nos dois casos, o terreno é feito de quatro peças:

- **Rules:** um `AGENTS.md` versionado com a visão do produto, a identidade visual, as regras de conteúdo e os padrões de engenharia. O `CLAUDE.md` do projeto só aponta para ele. Neste portfólio, por exemplo, o `AGENTS.md` obriga o agente a ler a documentação da versão instalada do Next.js antes de escrever código.
- **Skills:** instruções empacotadas para tarefas recorrentes. Algumas são do projeto (aqui, as skills de GSAP), outras são minhas e vão comigo para qualquer repositório: `react-patterns`, `clean-code-typescript` e `conventional-commits`.
- **MCPs:** as ferramentas externas que o agente pode usar — browser, GitHub, banco de dados — de acordo com o que o projeto precisa.
- **Agents:** sub-agentes especializados quando uma tarefa se repete com o mesmo formato.

Os padrões mudam conforme o time e a necessidade de escala: um projeto pessoal aceita convenções mais leves; um produto com vários devs precisa de regras explícitas, porque o agente vai repetir em todo lugar o padrão que encontrar.

## 2. Entender o negócio e fazer o grill

A parte que a IA não faz por mim vem antes do editor: conversar com PO, manager e time de design para entender a regra de negócio — o que precisa existir, para quem e por quê. Código é a tradução dessas regras; se a regra está errada, o agente só erra mais rápido.

Com essas informações, eu abro uma sessão de **grill**. A skill [`grill-me`](https://github.com/mattpocock/skills) inverte o papel de sempre: em vez de eu dar instruções, a IA me entrevista. Ela monta uma árvore de decisões e pergunta, rodada por rodada, tudo o que ainda não está decidido, sempre com uma recomendação. Só termina quando não sobra nenhum ramo assumido em silêncio.

O resultado é um entendimento compartilhado do que vai ser feito e de como eu quero que seja feito. Este post, aliás, saiu de uma sessão assim. Em projeto novo eu uso a variante `grill-with-docs`, que já registra ADRs e glossário durante a conversa.

## 3. De specs para tickets

Depois do grill, duas skills transformam a conversa em trabalho executável:

- **`/to-spec`** sintetiza a discussão em uma spec, sem nova entrevista.
- **`/to-tickets`** quebra a spec em tickets no GitHub Issues.

Os tickets são fatias *tracer bullet*: cada um atravessa todas as camadas necessárias (schema, API, UI, testes) e pode ser demonstrado sozinho. Cada ticket também declara quais tickets o bloqueiam. Isso importa na próxima etapa, porque é o que define o que pode rodar em paralelo.

No chat do portfólio, o trabalho foi dividido assim: schema de embeddings com pgvector e seed, depois o endpoint de chat com RAG e as ferramentas de UI generativa, depois o diálogo com os cards. O histórico de commits segue essa ordem.

Essas skills, junto com o `grill-me`, são do pacote do [Matt Pocock](https://github.com/mattpocock/skills).

## 4. Um orquestrador e vários executores

A execução tem dois níveis de modelo:

- **Orquestrador:** o Opus 5.5, com esforço alto, na sessão principal. Ele guarda o contexto do grill e da spec, distribui os tickets e valida as entregas.
- **Executores:** sub-agentes com Sonnet 5.5. Cada um recebe um ticket e trabalha em uma worktree própria.

Só rodam em paralelo os tickets que não têm bloqueio pendente. Durante a implementação, o sub-agente conversa com o orquestrador para tirar dúvidas, reportar progresso e confirmar critérios de aceite, em vez de adivinhar. Ao terminar, o resultado é conferido contra o contexto principal: a spec, as rules do projeto e os critérios do ticket.

A lógica é a mesma de um time: quem tem a visão do todo decide e revisa; quem executa recebe um escopo fechado e pergunta quando o escopo não responde.

## 5. Revisar como em um time

A entrega de cada agente passa por revisão, e o formato depende do tamanho:

- **PR grande:** peço para dividir em sub-PRs empilhados, cada um com base no anterior e com uma descrição clara do que entrega. Assim cada PR responde a uma pergunta só, e fica fácil validar se ela foi respondida.
- **PR pequeno:** reviso direto no GitHub.

Quando encontro um problema, deixo comentários no próprio PR. O agente lê os reviews e volta para a iteração. Se a correção é um padrão que eu não quero repetir, peço para ele salvar na memória: padrões do projeto vão para o `AGENTS.md`; preferências minhas vão para o `CLAUDE.md` global. Um exemplo real: `if` com uma única instrução vai sem chaves. Corrigi isso uma vez e virou regra para todos os projetos.

Para tickets de UI, o sub-agente usa o **Playwright MCP** antes de abrir o PR: abre o browser, percorre o fluxo e confere se os requisitos de UX/UI e de workflow foram cumpridos. Depois eu reviso e rodo de novo. A verificação do agente vem primeiro, a minha vem por último.

Neste portfólio, que é um projeto só meu, as etapas 1 a 4 aconteceram como descrito e os commits foram direto para a `main`. A etapa 5 é como eu trabalho em projetos de time.

## Onde o fluxo ainda falha

- **Custo.** Um modelo forte em esforço alto é caro. Por isso o Opus fica só na orquestração e a execução vai para o Sonnet.
- **Sub-agentes saem do padrão.** Sem rules e memória, cada agente reinventa convenções. Boa parte do terreno da etapa 1 existe para isso.
- **Ticket grande demais.** Se um ticket não cabe em um contexto novo, o agente se perde no meio. O tamanho da fatia é uma decisão de engenharia, não um detalhe.
- **Nem tudo vale delegar.** Fix pequeno, UI exploratória e decisão de produto eu faço ou decido direto. Montar o fluxo inteiro custaria mais do que a tarefa.

## Como replicar

1. Escreva um `AGENTS.md` com produto, padrões e regras de conteúdo — e faça o `CLAUDE.md` apontar para ele.
2. Instale as skills que você vai usar e crie as suas para o que se repete.
3. Entenda a regra de negócio com as pessoas certas antes de abrir o agente.
4. `grill-me` → `/to-spec` → `/to-tickets`.
5. Orquestrador forte, executores mais simples, tickets com bloqueios declarados.
6. Revise no GitHub, divida PRs grandes e transforme correções repetidas em memória.

Quer saber mais sobre algum projeto em que eu usei esse fluxo? Pergunte à IA na [página inicial](/pt-br) — ela responde a partir das notas dos meus projetos.
