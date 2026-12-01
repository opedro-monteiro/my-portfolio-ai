---
project: rag
name: "My RAG Profile"
kind: "IA aplicada · Projeto pessoal"
status: "beta"  # produção | beta | pesquisa | descontinuado
period: "2026-11 - atual"
role: "Projetado e construído por mim."
team: "solo"
url: "https://rag.monteirodev.com/"
repo: "https://github.com/opedro-monteiro/my-profile-rag"
stack: ["TypeScript", "Node.js", "Fastify", "LangChain", "LangGraph", "Neo4j", "Transformers.js", "Ollama", "OpenRouter", "Zod", "React", "Vite", "Tailwind CSS", "shadcn/ui", "Docker", "Cloudflare", "npm", "pnpm"]
confidential: false  # true = o chat não cita cliente, valores nem detalhes internos
media:
  - src: /projects/profile-rag/architecture.pt-br.svg
    alt: "Diagrama da arquitetura do My RAG Profile"
    caption: "Arquitetura: a web em React e Vite conversa por HTTP e SSE com uma API Fastify, que executa um agente LangChain com memória MemorySaver. O agente usa um modelo no Ollama ou no OpenRouter e a tool search_profile, que gera embeddings com all-MiniLM-L6-v2 e busca os 10 trechos mais próximos no índice vetorial do Neo4j."
  - src: /projects/profile-rag/cloud.pt-br.svg
    alt: "Diagrama de nuvem e execução local do My RAG Profile"
    caption: "Implantação: o site é servido pela Cloudflare e um Cloudflare Tunnel leva as chamadas até a API no PC desktop do Pedro (AMD Ryzen 7 7800X3D, RTX 5070, 32 GB de RAM, 2 TB), onde rodam a API, o Ollama e o Neo4j em Docker. O OpenRouter é externo e só funciona com token de acesso."
  - src: /projects/profile-rag/rag-pipeline.pt-br.svg
    alt: "Diagrama do pipeline de RAG do My RAG Profile"
    caption: "Pipeline: o PDF do perfil é carregado, dividido em trechos de 1000 caracteres com 200 de sobreposição, transformado em embeddings locais e gravado no Neo4j. Na consulta, o agente escreve a busca em inglês, recupera 10 trechos e responde com base neles."
# Imagens e diagramas (arquivos em public/). A legenda entra na busca; o arquivo aparece no card.
---

<!--
Como preencher:
- Responda abaixo de cada pergunta, no lugar de TODO. As perguntas ficam em comentários HTML
  e devem ser removidas antes de gerar os embeddings.
- Cada seção vira um chunk. Por isso o título repete "My RAG Profile": o chunk continua
  compreensível mesmo isolado. Mantenha cada seção curta (até ~1200 caracteres).
- Escreva só fatos verdadeiros. O chat responde apenas com o que estiver aqui.
- Apague seções que não se aplicam em vez de deixar TODO.
- Imagens e diagramas vão em `media` no frontmatter, nunca no texto. Salve o arquivo em
  public/projects/... e escreva uma `caption` que descreva o que ele mostra: só a legenda
  entra na busca. As imagens aparecem primeiro no card do projeto no chat.
- Valores com ":" precisam de aspas, como já está nos campos acima.
- Depois de editar, rode `pnpm db:seed` (ou `pnpm db:seed --dry-run` para ver os chunks).
-->

# My RAG Profile

## My RAG Profile — Resumo

O My RAG Profile (Profile RAG) é um assistente de IA que responde, em português ou inglês, perguntas sobre minha carreira usando como fonte o meu perfil do LinkedIn. Foi feito para recrutadores e empresas. Tem um agente LangChain com RAG sobre um índice vetorial no Neo4j, uma API Fastify com streaming e uma interface de chat em React. Roda com modelos locais no Ollama ou hospedados no OpenRouter.

## My RAG Profile — Problema e contexto

Um currículo é estático: quem lê precisa procurar a resposta. No My RAG Profile, o visitante pergunta sobre experiência, projetos, skills e resultados e recebe uma resposta baseada no meu perfil. Quando a informação não consta, o assistente é instruído a dizer isso. O projeto também faz parte da minha pós-graduação em Engenharia de IA.

## My RAG Profile — Público e usuários

O público são recrutadores e empresas. O acesso aos modelos hospedados é compartilhado por links privados.

## My RAG Profile — Meu papel

Projetei e construí o projeto: ingestão e recuperação, agente, API, interface de chat, controle de acesso aos modelos e a execução no meu próprio computador.

## My RAG Profile — Arquitetura

O repositório tem duas aplicações. A API (Node.js executando TypeScript sem build) usa Fastify 5, LangChain, Neo4j e Zod. A web usa React 19, Vite, TypeScript, Tailwind CSS 4 e shadcn/ui.

Uma pergunta vai da web para POST /api/chat/stream. A API valida o corpo, o modelo e o acesso e executa o agente. O agente chama a tool search_profile, que busca no Neo4j, e o modelo responde com os trechos recuperados. Tudo volta por Server-Sent Events: start, tool, tool_input, tool_result, reasoning, text, usage e done ou error. Se o cliente desconecta, a execução é abortada.

## My RAG Profile — Infraestrutura e execução local

O site em rag.monteirodev.com é servido pela Cloudflare, e um Cloudflare Tunnel leva as chamadas até a API.

O backend e o modelo local rodam no meu PC desktop: AMD Ryzen 7 7800X3D, placa de vídeo RTX 5070, 32 GB de RAM e 2 TB de armazenamento. O Neo4j roda em Docker, o Ollama serve o modelo local e os embeddings são gerados dentro do processo Node.

Como depende do meu computador, o chat só responde quando ele está ligado. A interface mostra quando o modelo local está offline e, em caso de falha, exibe um aviso com link para o meu LinkedIn.

## My RAG Profile — APIs e rotas

Endpoints da API:
- POST /api/chat/stream: recebe mensagem, threadId opcional e modelo; responde em SSE.
- GET /api/models: lista os modelos permitidos e o motivo de cada bloqueio (desativado, exige token, sem chave, fora do OpenRouter ou Ollama offline).
- GET /api/tools: lista as tools do agente com JSON Schema.

Rotas da web, por hash: #/chat, #/chat/<id>, #/dashboard e #/tools.

APIs externas: OpenRouter (modelos hospedados e catálogo de modelos) e a API do Ollama, no próprio computador.

## My RAG Profile — Tecnologias da web

React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui sobre Radix UI, Tabler Icons, Sonner, Motion para animações, react-markdown com remark-gfm, Shiki para blocos de código e Recharts para gráficos. O estado fica em React context e no localStorage, sem biblioteca de estado. A leitura do stream SSE do POST usa um parser próprio, porque o EventSource só faz GET.

A interface permite escolher o modelo, ativar o modo de raciocínio quando há suporte, abrir os passos do agente, acompanhar o uso de contexto, tokens e tempo, parar ou repetir respostas e usar tema claro, escuro ou do sistema. O dashboard mostra o uso registrado no navegador.

## My RAG Profile — Pipeline de RAG

A única fonte é o PDF do perfil do LinkedIn. Ele é lido com pdf-parse e dividido com RecursiveCharacterTextSplitter em trechos de 1000 caracteres com 200 de sobreposição. Os embeddings usam Xenova/all-MiniLM-L6-v2 via Transformers.js, localmente. Os trechos são gravados no Neo4j 5 em lotes de 16. Rodar o seed de novo apaga os trechos antigos antes de inserir, sem duplicar.

A busca é por similaridade no índice vetorial e retorna os 10 trechos mais próximos, sem reranking. O score mínimo é zero de propósito: os scores medidos não separavam trechos relevantes de irrelevantes, e um corte maior descartava respostas corretas.

## My RAG Profile — Ferramentas (tool calling)

O agente tem duas tools, com schemas Zod:
- search_profile: busca no perfil. É usada em qualquer pergunta sobre mim. A descrição pede que a busca seja escrita em inglês, porque o perfil está em inglês.
- get_weather: um exemplo que sempre responde que o dia está ensolarado.

A página Tools da interface mostra as duas com seus parâmetros.

## My RAG Profile — IA no projeto

A IA é o centro do produto. O agente é criado com createAgent do LangChain e usa MemorySaver do LangGraph para manter cada conversa. O modelo é escolhido a cada pergunta. O padrão do seletor é local no Ollama (gemma4:e2b na configuração do repositório). Pelo OpenRouter há modelos hospedados de vários provedores, definidos em uma allowlist. Todos os agentes compartilham a memória, então trocar de modelo não perde o histórico. A temperatura é zero.

Embeddings e banco rodam sempre localmente. Com um modelo do OpenRouter, a pergunta e os trechos recuperados são enviados ao provedor na nuvem.

## My RAG Profile — Decisões técnicas e trade-offs

- Rodar no meu hardware: o modelo local não depende de um provedor na nuvem, mas a disponibilidade depende do meu PC.
- Embeddings locais: sem API externa para indexar ou buscar.
- Allowlist de modelos em um único arquivo, validada no servidor.
- Um agente por modelo com memória compartilhada, para trocar de modelo no meio da conversa.
- A API recebe suas dependências como argumentos, o que permite testar HTTP, acesso e streaming sem Neo4j nem modelo.
- Memória no próprio processo: simples, mas as conversas no servidor se perdem ao reiniciar.

## My RAG Profile — Desafios

Um desafio da recuperação foi o corte de similaridade: os scores não separavam trechos relevantes de irrelevantes, então um limite maior removia respostas corretas, e o score mínimo ficou em zero. Outro foi o idioma: o perfil está em inglês e os visitantes podem perguntar em português, resolvido pedindo na descrição da tool que o modelo traduza a busca para inglês.

## My RAG Profile — Qualidade e segurança

Contra alucinação, o system prompt exige buscar no perfil antes de responder sobre mim, responder só com o que voltou e dizer quando a informação não consta. É uma instrução ao modelo, não uma garantia, e o repositório não tem avaliação automatizada de qualidade.

Contra prompt injection, os trechos recuperados são tratados como dados, não como instruções.

O acesso ao OpenRouter exige token em link privado, um por pessoa, validado no servidor com comparação em tempo constante e removido da barra de endereço. A API valida o corpo com JSON Schema, limita a pergunta a 4000 caracteres, aceita só modelos da allowlist e não expõe erros internos. Há testes com node:test.

## My RAG Profile — Aprendizados

A recuperação precisa ser medida com os próprios dados: um score mínimo que parece razoável pode descartar respostas corretas. Em um projeto que roda em casa, o estado offline faz parte do produto e precisa aparecer na interface.

## My RAG Profile — Relação com este portfolio

São implementações diferentes. O chat do portfolio MonteiroDev usa o AI SDK, PostgreSQL com pgvector, embeddings e modelos via OpenRouter, com currículo, LinkedIn e notas de projetos como fontes e cards visuais nas respostas. O My RAG Profile usa LangChain, Neo4j, embeddings locais e permite rodar o modelo no meu próprio computador, tendo o perfil do LinkedIn como fonte.

## My RAG Profile — Resultados e métricas

<!-- Há números medidos (uso, tempo de resposta no seu PC, tokens por segundo)? -->

TODO

## My RAG Profile — Próximos passos

<!-- O que vem a seguir no My RAG Profile? -->

TODO

## My RAG Profile — Perguntas frequentes

<!-- Perguntas que um recrutador ou cliente faria. Responda cada uma em 1 ou 2 frases. -->

**Qual stack o My RAG Profile usa e por quê?**

TypeScript nas duas pontas. LangChain para o agente, Neo4j para o índice vetorial, Transformers.js para embeddings locais, Ollama ou OpenRouter para os modelos, Fastify para a API com streaming e React com Vite na interface.

**O My RAG Profile está em produção? Onde posso ver?**

Está publicado em https://rag.monteirodev.com/. O backend roda no meu computador, então o chat responde quando ele está ligado. Os modelos hospedados exigem um link de acesso.

**Quanto tempo levou para construir o My RAG Profile?**

Os commits do repositório vão de 1 a 26 de novembro de 2026.

**Qual parte do My RAG Profile você mais se orgulha?**

TODO
