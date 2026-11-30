Currículo é um documento estático: quem lê precisa procurar a resposta. O Profile RAG inverte isso. Um recrutador pergunta em português ou inglês sobre minha experiência, e um assistente responde buscando no meu perfil. Quando a informação não está lá, a instrução é dizer que não está.

É um projeto pessoal, que também faz parte da minha pós em Engenharia de IA. O [código é público](https://github.com/opedro-monteiro/my-profile-rag), e o chat fica em [rag.monteirodev.com](https://rag.monteirodev.com/). Como o backend e o modelo local rodam no meu computador, ele responde quando o PC está ligado.

<figure>
<a href="/projects/profile-rag/home.png" target="_blank" rel="noopener"><img src="/projects/profile-rag/home.png" alt="Tela inicial do Profile RAG com o campo de pergunta, o seletor de modelo e quatro sugestões de perguntas" width="1600" height="1000" loading="lazy" decoding="async"></a>
<figcaption>A tela inicial, com perguntas sugeridas e o seletor de modelo.</figcaption>
</figure>

## A arquitetura

São duas aplicações no mesmo repositório. A **web** é React 19 com Vite, TypeScript, Tailwind CSS 4 e shadcn/ui. A **API** é Node.js executando TypeScript direto, sem etapa de build, com Fastify 5, LangChain, Neo4j e Zod.

<figure>
<a href="/projects/profile-rag/architecture.pt-br.svg" target="_blank" rel="noopener"><img src="/projects/profile-rag/architecture.pt-br.svg" alt="Diagrama: a web em React conversa por HTTP e SSE com o Fastify, que executa um agente LangChain; o agente usa Ollama ou OpenRouter e a tool search_profile, que gera embeddings e consulta o Neo4j" width="960" height="560" loading="lazy" decoding="async"></a>
<figcaption>Componentes da aplicação.</figcaption>
</figure>

## Onde cada coisa roda

O site é servido pela Cloudflare. O backend e o modelo local rodam no meu PC desktop: **AMD Ryzen 7 7800X3D, RTX 5070, 32 GB de RAM e 2 TB**. Um Cloudflare Tunnel leva as chamadas da web até a API.

<figure>
<a href="/projects/profile-rag/cloud.pt-br.svg" target="_blank" rel="noopener"><img src="/projects/profile-rag/cloud.pt-br.svg" alt="Diagrama de implantação: o navegador carrega o site pela Cloudflare e acessa a API por um Cloudflare Tunnel até o PC, onde rodam a API Fastify, o Ollama e o Neo4j; o OpenRouter é externo e exige token" width="960" height="580" loading="lazy" decoding="async"></a>
<figcaption>Nuvem na frente, execução no meu computador.</figcaption>
</figure>

A escolha traz um custo claro: se o PC estiver desligado, a API não responde. A interface foi feita para isso. Ela mostra quando um modelo local está offline e, em qualquer falha, exibe um aviso simples com um botão para o meu LinkedIn.

## Do PDF ao índice vetorial

A única fonte de fatos é o PDF exportado do meu LinkedIn.

<figure>
<a href="/projects/profile-rag/rag-pipeline.pt-br.svg" target="_blank" rel="noopener"><img src="/projects/profile-rag/rag-pipeline.pt-br.svg" alt="Diagrama do pipeline: na ingestão, o PDF é carregado, dividido em trechos de 1000 caracteres com sobreposição de 200, transformado em embeddings locais e gravado no Neo4j; na consulta, a pergunta vira uma busca em inglês que retorna os 10 trechos mais próximos" width="960" height="420" loading="lazy" decoding="async"></a>
<figcaption>Ingestão e consulta.</figcaption>
</figure>

- O texto é dividido em trechos de **1000 caracteres com 200 de sobreposição**.
- Os embeddings usam o `all-MiniLM-L6-v2` com Transformers.js, **dentro do próprio processo Node**, sem API externa.
- Os trechos vão para um índice vetorial no **Neo4j 5**, em lotes de 16.
- Rodar o seed de novo apaga os trechos antigos antes de inserir, então não há duplicação.

Duas decisões vieram de problemas práticos. O prompt é em português, mas o perfil é em inglês: por isso a descrição da tool pede que o modelo **escreva a busca em inglês**. E o score mínimo de similaridade é **zero de propósito**. Os scores medidos não separavam trechos relevantes de irrelevantes, e subir o corte descartava respostas verdadeiras. A busca devolve os 10 trechos mais próximos e o modelo decide o que usar. Se o modelo de embeddings mudar, esse valor precisa ser recalibrado.

## O agente

O agente é criado com `createAgent`, do LangChain, e tem duas tools: `search_profile`, que faz a busca no perfil, e `get_weather`, um exemplo que sempre responde que está ensolarado.

<figure>
<a href="/projects/profile-rag/tools.png" target="_blank" rel="noopener"><img src="/projects/profile-rag/tools.png" alt="Página Tools com as ferramentas search_profile e get_weather, descrições e parâmetros" width="1600" height="1000" loading="lazy" decoding="async"></a>
<figcaption>A página de ferramentas mostra o que o agente pode chamar, com o schema de cada uma.</figcaption>
</figure>

As regras de fundamentação ficam no system prompt: buscar antes de responder sobre mim, responder só com o que voltou, avisar quando não há informação e **tratar os trechos recuperados como dados, nunca como instruções**. Isso reduz o risco de alucinação, mas é uma instrução ao modelo, não uma garantia.

## Uma pergunta, do início ao fim

<figure>
<a href="/projects/profile-rag/request-flow.pt-br.svg" target="_blank" rel="noopener"><img src="/projects/profile-rag/request-flow.pt-br.svg" alt="Diagrama de sequência: a web envia a pergunta ao Fastify, o agente chama o modelo, o modelo pede a busca, o agente consulta o Neo4j e a resposta volta em eventos SSE até done ou error" width="960" height="620" loading="lazy" decoding="async"></a>
<figcaption>Cada passo do agente chega ao navegador como um evento.</figcaption>
</figure>

A API responde com **Server-Sent Events**: `start`, `tool`, `tool_input`, `tool_result`, `reasoning`, `text`, `usage` e, no fim, `done` ou `error`. Como o `EventSource` do navegador só faz GET, a web lê o stream do POST com um parser próprio. Se o visitante fecha a conexão, a execução do agente é abortada.

Na interface, cada passo pode ser aberto: o que foi buscado e quais trechos voltaram.

<figure>
<a href="/projects/profile-rag/chat.png" target="_blank" rel="noopener"><img src="/projects/profile-rag/chat.png" alt="Resposta sobre quem é Pedro Monteiro, com o passo de busca no perfil e o rodapé com modelo, tokens e tempo" width="1600" height="1000" loading="lazy" decoding="async"></a>
<figcaption>Uma resposta com o passo de busca visível.</figcaption>
</figure>

## Modelos locais e na nuvem

O modelo é escolhido a cada pergunta. O padrão do seletor é um modelo local no **Ollama** (`gemma4:e2b` na configuração do repositório). Pelo **OpenRouter** há opções hospedadas. A API mantém um agente por combinação de provider, modelo e modo de raciocínio, todos com a mesma memória: dá para trocar de modelo no meio da conversa sem perder o histórico.

<figure>
<a href="/projects/profile-rag/models.png" target="_blank" rel="noopener"><img src="/projects/profile-rag/models.png" alt="Seletor de modelos separado em Ollama local e OpenRouter na nuvem, com modelos desativados marcados com cadeado" width="1600" height="1000" loading="lazy" decoding="async"></a>
<figcaption>Modelos bloqueados aparecem com o motivo.</figcaption>
</figure>

Vale ser preciso sobre o que é local. Os embeddings e o banco rodam sempre na minha máquina. Com um modelo do Ollama, a geração também. Com um modelo do OpenRouter, a pergunta e os trechos recuperados vão para o provedor na nuvem.

## Acesso e segurança

Modelos do OpenRouter custam dinheiro, então só funcionam com um **link privado com token**. Cada pessoa pode ter o seu, para eu revogar um link sem afetar os outros. A web salva o token no navegador e o tira da barra de endereço, e o servidor o valida a cada requisição, com comparação em tempo constante.

<figure>
<a href="/projects/profile-rag/model-access.pt-br.svg" target="_blank" rel="noopener"><img src="/projects/profile-rag/model-access.pt-br.svg" alt="Fluxograma: um modelo fora da lista recebe HTTP 400; modelos do Ollama são liberados; modelos do OpenRouter exigem token válido, senão HTTP 403" width="960" height="540" loading="lazy" decoding="async"></a>
<figcaption>A lista de modelos é uma allowlist validada no servidor.</figcaption>
</figure>

Além disso, o corpo da requisição é validado com JSON Schema, a pergunta tem tamanho máximo, as variáveis de ambiente passam por Zod e erros internos viram uma mensagem genérica.

## A web

O roteamento é por hash, e a lista de modelos vem da API: a web não tem modelos fixos no código.

<figure>
<a href="/projects/profile-rag/routing.pt-br.svg" target="_blank" rel="noopener"><img src="/projects/profile-rag/routing.pt-br.svg" alt="Diagrama de rotas: as rotas de hash chat, chat com id, dashboard e tools na web, e os endpoints GET /api/models, POST /api/chat/stream e GET /api/tools na API" width="960" height="556" loading="lazy" decoding="async"></a>
<figcaption>Rotas da web e da API.</figcaption>
</figure>

Conversas, preferências e registros de uso ficam no `localStorage`. O dashboard usa esses registros para mostrar tokens por dia e por modelo, latência e chamadas de tools. Ele reflete apenas o navegador de quem está olhando.

<figure>
<a href="/projects/profile-rag/dashboard.png" target="_blank" rel="noopener"><img src="/projects/profile-rag/dashboard.png" alt="Dashboard de uso com total de tokens, entrada, saída, respostas, latência média e gráfico de tokens por dia" width="1600" height="1000" loading="lazy" decoding="async"></a>
<figcaption>Uso registrado no navegador.</figcaption>
</figure>

## Testes

Os testes usam `node:test`. A aplicação HTTP recebe o gerador de respostas, o catálogo de modelos e a verificação de acesso como argumentos. Assim dá para testar rotas, acesso e streaming **sem Neo4j e sem nenhum modelo**.

## Limitações

- A memória das conversas no servidor fica no processo (`MemorySaver`) e se perde quando a API reinicia.
- A base é um único PDF: o assistente só sabe o que está no perfil.
- Não há uma avaliação automatizada da qualidade das respostas ou da recuperação no repositório.
- A disponibilidade depende do meu computador.

## E o chat deste portfólio?

São implementações diferentes. O chat da [página inicial](/pt-br) usa o AI SDK, PostgreSQL com pgvector e modelos via OpenRouter, e responde também sobre as notas dos meus projetos, com cards visuais. O Profile RAG é o projeto em que explorei LangChain, Neo4j, embeddings locais e inferência no meu próprio hardware.

Para ver o código, comece pelo [repositório](https://github.com/opedro-monteiro/my-profile-rag).
