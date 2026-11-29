---
project: smartvidros
name: "SmartVidros"
kind: "SaaS multi-tenant · Indústria de vidros"
status: "produção"  # produção | beta | pesquisa | descontinuado
period: "TODO"  # ex.: 2024-03 – atual
role: "Construído de ponta a ponta por mim, da primeira venda à produção."
team: "TODO"  # ex.: solo | 3 devs + 1 designer
url: "https://www.smartvidros.com.br"
repo: "TODO"  # vazio se for privado
stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "Prisma ORM", "PostgreSQL", "Docker", "GitHub Actions", "Vercel", "NextAuth", "AbacatePay", "Stripe (antes)", "Sentry"]
confidential: false  # true = o chat não cita cliente, valores nem detalhes internos
media: []
# Imagens e diagramas (arquivos em public/). A legenda entra na busca; o arquivo aparece no card.
# media:
#   - src: /projects/smartvidros/diagrama.png
#     alt: "Diagrama da arquitetura do SmartVidros"
#     caption: "Descreva em texto o que a imagem mostra: componentes, fluxo e decisões."
---

<!--
Como preencher:
- Responda abaixo de cada pergunta, no lugar de TODO. As perguntas ficam em comentários HTML
  e devem ser removidas antes de gerar os embeddings.
- Cada seção vira um chunk. Por isso o título repete "SmartVidros": o chunk continua
  compreensível mesmo isolado. Mantenha cada seção curta (até ~1200 caracteres).
- Escreva só fatos verdadeiros. O chat responde apenas com o que estiver aqui.
- Apague seções que não se aplicam em vez de deixar TODO.
- Imagens e diagramas vão em `media` no frontmatter, nunca no texto. Salve o arquivo em
  public/projects/... e escreva uma `caption` que descreva o que ele mostra: só a legenda
  entra na busca. As imagens aparecem primeiro no card do projeto no chat.
- Valores com ":" precisam de aspas, como já está nos campos acima.
- Depois de editar, rode `pnpm db:seed` (ou `pnpm db:seed --dry-run` para ver os chunks).
-->

# SmartVidros

## SmartVidros — Resumo

<!-- Em 2 ou 3 frases: o que é o SmartVidros, para quem é e qual resultado entrega? -->

TODO

## SmartVidros — Contexto já publicado no portfolio

Eu tinha vendido um software desktop de orçamentos para uma vidraçaria e vi que precisava ir além. Então construí um SaaS multi-tenant que automatiza orçamentos e vai mais longe: controle de estoque, PDF de orçamento, recálculo de preços e edição.

Arquitetura multi-tenant sobre Prisma e PostgreSQL, com CI/CD publicando na Vercel. Fluxo guiado de orçamento (produto, resumo, finalização) e painel gerencial.

## SmartVidros — Problema e contexto

<!-- Que problema real o SmartVidros resolve? Como as pessoas resolviam antes? -->
<!-- Por que você decidiu construir isso? -->

TODO

## SmartVidros — Público e usuários

<!-- Quem usa o SmartVidros? Quantos usuários ou clientes existem hoje? -->

TODO

## SmartVidros — Meu papel

<!-- O que exatamente você fez no SmartVidros? (produto, design, frontend, backend, infra, IA) -->
<!-- Trabalhou sozinho ou em equipe? Se em equipe, qual era sua responsabilidade? -->

TODO

## SmartVidros — Arquitetura

<!-- Como o SmartVidros está organizado (frontend, backend, banco, serviços externos)? -->
<!-- Por onde passa uma requisição típica, de ponta a ponta? -->

TODO

## SmartVidros — Decisões técnicas e trade-offs

<!-- Quais foram as 2 ou 3 decisões técnicas mais importantes e por que você as tomou? -->
<!-- Que alternativas considerou e descartou? -->

TODO

## SmartVidros — Desafios

<!-- Qual foi o problema técnico mais difícil e como você resolveu? -->

TODO

## SmartVidros — Resultados e métricas

<!-- Que números mostram o impacto (usuários, tempo economizado, receita, performance, Lighthouse)? -->

TODO

## SmartVidros — IA no projeto

<!-- Onde a IA aparece no SmartVidros (no produto ou no desenvolvimento)? Que modelos e ferramentas? -->
<!-- Se não usa IA, escreva "O SmartVidros não usa IA no produto." -->

TODO

## SmartVidros — Aprendizados

<!-- O que você aprendeu construindo o SmartVidros? O que faria diferente hoje? -->

TODO

## SmartVidros — Próximos passos

<!-- O que vem a seguir no SmartVidros? -->

TODO

## SmartVidros — Multi-tenancy

<!-- Como cada vidraçaria (tenant) é isolada no banco? (coluna tenantId, schema por tenant, RLS…) -->
<!-- Como evitou vazamento de dados entre tenants? -->

TODO

## SmartVidros — Cálculo de orçamento

<!-- Como funciona o cálculo de preço de vidro (m², espessura, ferragens, perdas)? -->
<!-- Como é feito o recálculo quando o preço de um insumo muda? -->

TODO

## SmartVidros — Pagamentos

<!-- Por que migrou de Stripe para AbacatePay? (Pix, taxas, público brasileiro…) -->
<!-- Como funciona a cobrança: assinatura, planos, período de teste? -->

TODO

## SmartVidros — Clientes e negócio

<!-- Quantas vidraçarias usam? Qual foi a primeira venda e como aconteceu? -->
<!-- Qual problema o cliente tinha antes (planilha, papel, software desktop)? -->

TODO

## SmartVidros — Perguntas frequentes

<!-- Perguntas que um recrutador ou cliente faria. Responda cada uma em 1 ou 2 frases. -->

**Qual stack o SmartVidros usa e por quê?**

TODO

**O SmartVidros está em produção? Onde posso ver?**

TODO

**Quanto tempo levou para construir o SmartVidros?**

TODO

**Qual parte do SmartVidros você mais se orgulha?**

TODO
