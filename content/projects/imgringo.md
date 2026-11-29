---
project: imgringo
name: "imgringo.dev"
kind: "PWA gamificado · Inglês para o trabalho"
status: "beta aberto"
period: "2026-11 - atual"
role: "Projetado e construído por mim, da definição do produto à produção. Hoje em beta aberto."
team: "solo"
url: "https://imgringo.dev"
repo: ""
stack: ["Next.js App Router", "React", "TypeScript", "Tailwind CSS", "Prisma ORM", "PostgreSQL", "Better Auth", "PWA", "Vercel", "PostHog", "Resend"]
confidential: false
media:
  - src: /projects/imgringo/architecture.svg
    alt: "Diagrama da arquitetura do imgringo.dev"
    caption: "Arquitetura: PWA no navegador (React com Zustand, service worker Serwist, Web Speech API e mascote Byte via Masko) conversa com o Next.js App Router na Vercel (Server Components, Server Actions, regras de domínio, Better Auth e Vercel Cron), que usa PostgreSQL via Prisma e lê as lições em JSON versionado no git. Vercel Blob guarda o áudio; PostHog, Sentry e Resend são os serviços de apoio."
  - src: /projects/imgringo/lesson-settlement.svg
    alt: "Diagrama de como uma lição concluída é salva no imgringo.dev"
    caption: "Conclusão de lição: o resumo aparece de forma otimista, o visitante sem sessão ganha uma conta anônima, o servidor valida e calcula XP, vidas, streak e tokens e grava tudo em uma transação. O attemptId torna a nova tentativa idempotente. No cadastro ou login, o progresso do convidado é mesclado à conta."
  - src: /projects/imgringo/content-pipeline.svg
    alt: "Diagrama do pipeline de conteúdo e áudio das lições do imgringo.dev"
    caption: "Pipeline de conteúdo: especificações em TypeScript viram lições em JSON versionado no git, validadas com Vitest e Zod. Um manifesto lista as falas, o Kokoro-82M gera os MP3 localmente e um script envia ao Vercel Blob. Sem URL de áudio, o player usa a síntese de voz do navegador."
---

# imgringo.dev

## imgringo.dev — Resumo

O imgringo.dev é um PWA gamificado e mobile-first que ensina o inglês usado no trabalho a devs brasileiros: daily, Slack, code review, entrevistas e reuniões. São lições curtas, de cerca de 4 a 5 minutos, com feedback imediato, trilha por nível e mecânicas como streak, XP e vidas. A interface é em português e o conteúdo é o inglês usado em empresas de tecnologia. Está em beta aberto e gratuito.

## imgringo.dev — Contexto já publicado no portfolio

Dev brasileiro precisa de inglês para momentos reais de trabalho: daily, Slack, code review e entrevista. Construí um PWA gamificado, mobile-first, que ensina esse inglês em lições de 4 minutos.

Next.js App Router com Prisma e PostgreSQL, Better Auth com modo convidado e PWA instalável. Trilha por nível, streak, XP, vidas e feedback imediato, com identidade própria e o mascote Byte.

## imgringo.dev — Problema e contexto

Devs brasileiros que trabalham, ou querem trabalhar, com times e empresas internacionais precisam de inglês para situações concretas: dar o status na daily, comentar um pull request, escrever no Slack, negociar escopo e passar por entrevistas. A proposta do imgringo.dev é ensinar essa linguagem de trabalho, em vez de inglês genérico ou de viagem, em sessões curtas no celular e com humor e referências do universo dev.

## imgringo.dev — Público e usuários

O público do imgringo.dev são desenvolvedores brasileiros que trabalham ou querem trabalhar com times e empresas internacionais. O uso foi pensado para sessões curtas no celular. O produto está em beta aberto, e quem visita pode começar a aprender sem criar conta.

## imgringo.dev — Meu papel

Trabalhei sozinho no imgringo.dev, da definição do produto à produção: produto e mecânicas de gamificação, interface e identidade com o mascote Byte, frontend, backend, modelagem do banco, autenticação, PWA, pipeline de conteúdo e áudio, e observabilidade. No desenvolvimento usei agentes de IA como apoio, guiados por regras de projeto, skills e especificações versionadas no repositório.

## imgringo.dev — Arquitetura

O imgringo.dev é uma aplicação Next.js App Router organizada por features (lesson, progress, learning-path, economy, leaderboard, auth, onboarding, pwa, entre outras). As rotas são finas e a lógica fica nas features. Leituras usam Server Components e mutações usam Server Actions com validação Zod; route handlers ficam para chamadas externas, como a autenticação e os crons.

O progresso fica no PostgreSQL via Prisma. As lições são arquivos JSON versionados no git, lidos pelo servidor; o banco referencia o conteúdo por ids em texto. Em uma requisição típica, a conclusão de uma lição, o cliente envia os resultados, o servidor valida, aplica regras puras de XP, vidas, streak e tokens e grava tudo em uma transação.

Serviços de apoio: Better Auth, Vercel Cron (fechamento semanal das ligas e limpeza de convidados), Vercel Blob (áudio), Resend (e-mails de conta), PostHog e Sentry.

## imgringo.dev — Decisões técnicas e trade-offs

- Conteúdo no git, não no banco: lições versionadas e validadas junto com o código. O custo é que os ids são imutáveis, porque renomear um deles deixaria órfão o progresso dos usuários.
- Servidor como fonte da verdade: o cliente nunca envia XP. Ele relata o que aconteceu e o servidor calcula a recompensa e limita valores impossíveis.
- Ledgers com cache: XP e tokens são registrados como eventos, e os totais ficam em cache, atualizados na mesma transação.
- Vidas recarregadas sob demanda: o valor é calculado pelo tempo decorrido na leitura, sem cron.
- Service worker conservador: não guarda HTML, dados de usuário nem rotas de API. A privacidade vem antes do uso offline completo.
- Limitação aceita no MVP: abandonar uma lição no meio não desconta vidas.

## imgringo.dev — Desafios

- Salvar o progresso sem contar duas vezes: cada tentativa tem um attemptId gerado no cliente. Se o salvamento falha ou a requisição é repetida, o servidor liquida a tentativa no máximo uma vez.
- Resposta rápida sem abrir mão da autoridade do servidor: o resumo da lição aparece de forma otimista e os números são substituídos pela resposta do servidor. Falhas ficam pendentes para nova tentativa.
- Mesclar convidado e conta: ledgers são reatribuídos, progresso por lição e atividade diária são somados, e streak e vidas vêm do registro ativo mais recente, tudo em uma transação.
- Reconhecimento de voz no navegador: o wrapper da Web Speech API trata timeouts, erros fatais e navegadores que não disparam o evento de fim.
- Atualizar um PWA sem interromper a lição: a nova versão só é aplicada quando o usuário aceita.

## imgringo.dev — IA no projeto

O imgringo.dev não usa LLM no produto hoje. A correção das atividades é determinística: normalização de texto, similaridade por distância de edição na pronúncia e busca por expressões esperadas nas respostas faladas.

O reconhecimento de voz usa a Web Speech API do navegador. No pipeline de conteúdo há um script que gera o áudio das lições localmente com o modelo de text-to-speech Kokoro-82M; sem URL de áudio configurada, o app usa a síntese de voz do navegador.

No desenvolvimento, usei agentes de IA para programar, com regras de projeto, skills e especificações no repositório. Há também um protótipo de roleplay por chamada com o mascote Byte, que ainda não é uma funcionalidade de conversa com IA.

## imgringo.dev — Aprendizados

- Aplicar corretamente a atualização otimista (optimistic UI) para melhorar a UX do usuário.
- Criação e gerenciamento de estados para usuários visitantes.

## imgringo.dev — Próximos passos

Duas frentes do imgringo.dev ainda não estão prontas: a área de Prática, marcada como "em breve" no app e pensada para revisar o que o usuário erra (os resultados por atividade já são armazenados), e o roleplay de conversas, que hoje é um protótipo e foi adiado até a definição do formato dos cenários.

Também está planejado implementar IA no produto com AI SDK e OpenRouter. Essa integração ainda não existe no imgringo.dev.

## imgringo.dev — Produto e pedagogia

O conteúdo do imgringo.dev tem 6 módulos: entrevista comportamental, entrevista técnica, onboarding, daily standup, code review, e alinhamento e negociação. Cada um tem os níveis A2, B1, B2 e C1, com 8 lições por nível (7 e uma revisão): são 192 lições e 1.174 atividades.

Há seis tipos de atividade: flashcard, montar frase, completar lacuna, áudio, pronúncia e resposta falada. As lições são descritas em especificações compactas em TypeScript, expandidas para JSON; testes automatizados validam schemas, estrutura dos módulos e dados do conteúdo.

No onboarding, o usuário informa o objetivo, faz um teste de nível opcional de 12 perguntas ou escolhe o nível, e define a meta diária em minutos. No teste, o nível sobe a partir do A2 enquanto a pessoa acerta pelo menos dois terços das perguntas de cada nível. O teste pode ser refeito pelo perfil. Cada módulo é desbloqueado de forma independente.

## imgringo.dev — Gamificação

- Vidas: máximo de 5, recarga de 1 a cada 30 minutos; cada erro custa 1, cobrado ao concluir a tentativa. Sem vidas, enviar um feedback devolve 3, até 2 vezes por dia.
- Pulos: até 3 por lição, sem custo de vida.
- XP: o valor da lição na primeira vez, metade ao repetir e +5 por lição perfeita.
- Streak: cresce com pelo menos uma lição concluída no dia, no fuso do usuário. O Rollback (até 2) protege automaticamente dias perdidos.
- Economia: lições rendem tokens, usados na loja para comprar vidas e Rollbacks. Os nós de PR na trilha dão uma recompensa sorteada, como vida, Rollback, tokens ou XP em dobro ou triplo.
- Ligas semanais com nomes do mundo dev, de localhost a main, controladas por feature flag.

Para reduzir a frustração: abandonar a lição não custa vida, há pulos, o Rollback age sozinho e o feedback recupera vidas.

## imgringo.dev — Modo convidado e auth

No imgringo.dev, quando um visitante sem sessão conclui uma lição, o app cria um usuário anônimo com o plugin anonymous do Better Auth, e o progresso é salvo no servidor como o de qualquer usuário. Ao criar conta ou fazer login, o hook onLinkAccount executa a mesclagem em uma transação antes de o usuário anônimo ser removido: tentativas, XP, tokens e feedbacks são reatribuídos; progresso por lição e atividade diária são somados; as respostas de onboarding da conta têm prioridade.

Convidados sem atividade de sessão há 30 dias são apagados por um cron. A autenticação aceita e-mail e senha, além de Google e GitHub quando configurados, com redefinição de senha por e-mail. O plugin admin protege a área administrativa, usada para métricas e triagem de feedbacks.

## imgringo.dev — PWA e métricas

O imgringo.dev pode ser instalado no Android, no desktop com Chromium e no iOS. No Android e no desktop o app usa o prompt nativo; no iOS mostra um guia para adicionar à tela de início; em navegadores internos, como os do Instagram e do WhatsApp, orienta a abrir no navegador.

Offline, quem já está com o app aberto vê um aviso e as navegações aguardam a conexão voltar; uma abertura sem rede mostra uma tela offline própria. Páginas, dados de usuário e APIs não são guardados em cache, e o áudio das lições não funciona a partir do cache. Novas versões são anunciadas e só aplicadas quando o usuário aceita.

O PostHog é usado para analytics, captura de exceções e logs, com eventos do fluxo de instalação (prompt exibido, instalação aceita, dispensada e guia aberto). O Sentry monitora erros.

## imgringo.dev — Perguntas frequentes

**Qual stack o imgringo.dev usa e por quê?**

Next.js App Router, React, TypeScript e Tailwind CSS, com PostgreSQL via Prisma e Better Auth. O Next.js reúne interface e backend em um só projeto, o Better Auth oferece o modo convidado com vínculo de conta, e o Serwist cuida do service worker do PWA.

**O imgringo.dev está em produção? Onde posso ver?**

Sim, está no ar em beta aberto e gratuito, em <https://imgringo.dev>.

**Quanto tempo levou para construir o imgringo.dev?**

O repositório começou em 17 de novembro de 2026, e o produto continua em desenvolvimento durante o beta.

**Qual parte do imgringo.dev você mais se orgulha?**

Eu queria construir uma aplicação onde eu juntasse dados e metodologias importantes, para ajudar a mim e meus amigos.
