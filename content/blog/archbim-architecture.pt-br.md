Um modelo BIM não é só um desenho 3D: cada parede, piso e esquadria carrega dados. O problema é que o volume e a complexidade dessas informações dificultam a análise manual, principalmente em escritórios pequenos. O ArchBIM nasceu dessa pergunta: **como uma aplicação web pode integrar BIM e IA para ajudar arquitetos a analisar e desenvolver projetos?**

Ele é o meu Trabalho de Conclusão de Curso em Ciência da Computação na PUC Goiás (2025), orientado pelo Prof. Me. Daniel Correa da Silva, que me acompanha desde a iniciação científica. A plataforma evoluiu do backend do Lion X Pro, e o [repositório](https://github.com/opedro-monteiro/arch.bim) reúne o README, as imagens e o texto do TCC. O projeto segue em evolução.

<figure>
<a href="/projects/lionxpro/render-3d-model.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/render-3d-model.png" alt="Modelo 3D de uma casa aberto no viewer do ArchBIM, com o botão Analisar Modelo no canto superior esquerdo" width="1891" height="957" loading="lazy" decoding="async"></a>
<figcaption>Um modelo Revit no navegador. O botão “Analisar Modelo” envia os dados do projeto para o agente de IA.</figcaption>
</figure>

## O que a plataforma faz

O domínio é uma hierarquia curta: **usuário → empreendimento → projeto → modelo**. Um projeto só existe dentro de um empreendimento, um modelo só existe dentro de um projeto, e cada usuário acessa apenas os próprios dados.

Em cima disso há cadastro e login, gestão de empreendimentos e projetos, upload de arquivos Revit (`.rvt`), visualização 3D no navegador, análise automática do modelo e um chat para perguntar sobre ele.

<figure>
<a href="/projects/lionxpro/dashboard.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/dashboard.png" alt="Dashboard do ArchBIM com contadores de empreendimentos e projetos e o cartão de um empreendimento em planejamento" width="1918" height="962" loading="lazy" decoding="async"></a>
<figcaption>O dashboard resume empreendimentos e projetos por situação.</figcaption>
</figure>

<figure>
<a href="/projects/lionxpro/view-enterprise.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/view-enterprise.png" alt="Tela de detalhe de um empreendimento com imagem, descrição, localização, status e valor" width="1918" height="962" loading="lazy" decoding="async"></a>
<figcaption>O empreendimento agrupa os projetos e guarda localização, status e dados financeiros.</figcaption>
</figure>

<figure>
<a href="/projects/lionxpro/project-manager.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/project-manager.png" alt="Tabela de gerenciamento de projetos com busca, filtro por empreendimento, área de construção e ações" width="1918" height="962" loading="lazy" decoding="async"></a>
<figcaption>A gestão de projetos, com busca e filtro por empreendimento.</figcaption>
</figure>

O levantamento de requisitos foi feito em reuniões com um arquiteto e professor e a equipe dele. Foi daí que saíram os requisitos funcionais e não funcionais que guiaram a implementação.

## A arquitetura em um diagrama

São três blocos independentes: a aplicação (frontend e backend), a Autodesk Platform Services e o fluxo de IA. O backend fica no meio e é o único que conversa com todos.

<figure>
<a href="/projects/lionxpro/infra.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/infra.png" alt="Diagrama de infraestrutura: Next.js na Vercel chama o backend NestJS por HTTPS com JWT; o backend, em uma sub-rede privada da AWS, usa RDS, S3 e SES e faz requisições autenticadas para a Autodesk APS e para o n8n, que chama a OpenAI" width="930" height="514" loading="lazy" decoding="async"></a>
<figcaption>Infraestrutura simplificada. Credenciais e integrações ficam no backend.</figcaption>
</figure>

- **Frontend:** Next.js e React, com Tailwind CSS e shadcn/ui, na Vercel.
- **Backend:** NestJS e TypeScript em contêiner Docker, expondo uma API REST autenticada com JWT.
- **Dados:** PostgreSQL com Prisma ORM. No desenvolvimento, o banco roda em contêiner; no desenho de infraestrutura, no Amazon RDS.
- **Serviços AWS:** S3 para arquivos e SES para e-mails.
- **Serviços externos:** Autodesk APS para os modelos; n8n e OpenAI para a IA.

## Backend e frontend organizados por domínio

No backend, usei a modularização do NestJS junto com Domain-Driven Design e Clean Architecture. Autenticação, upload, integração com a APS e comunicação com a IA são módulos separados. As integrações externas ficam encapsuladas em serviços, com inversão de dependência, para que trocar uma biblioteca ou um fornecedor não se espalhe pelo resto do código.

No frontend, a separação também é por domínios. Nas telas, usei o *hook pattern* para tirar a lógica da página e facilitar os testes.

<figure>
<div class="blog-figure-pair">
<a href="/projects/lionxpro/back-end-folders-organization.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/back-end-folders-organization.png" alt="Árvore de pastas do backend, com prisma, src com modules, types, utils e constants, test e Dockerfile" width="339" height="722" loading="lazy" decoding="async"></a>
<a href="/projects/lionxpro/front-end-folders-organization.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/front-end-folders-organization.png" alt="Árvore de pastas do frontend, com src dividido em app, components, domains, hooks, lib e providers" width="273" height="630" loading="lazy" decoding="async"></a>
</div>
<figcaption>Estrutura de pastas do backend (à esquerda) e do frontend (à direita).</figcaption>
</figure>

O custo dessa escolha é mais arquivos e mais indireção do que um CRUD simples pediria. O que justifica é a quantidade de dependências externas: Autodesk, AWS, n8n e OpenAI.

## Do arquivo Revit ao viewer

1. O backend valida o arquivo e o armazena temporariamente.
2. O arquivo é enviado para a Autodesk Platform Services.
3. A Model Derivative API converte o modelo para um formato visualizável. A conversão é assíncrona, e a aplicação acompanha o status.
4. A APS devolve uma **URN**, que é registrada no banco.
5. Com a URN, o Viewer SDK renderiza o modelo no frontend, e o backend consulta metadados e propriedades.

A URN é a peça que liga tudo: o banco não precisa interpretar o modelo, só guardar a referência que serve tanto para a visualização quanto para a extração de dados.

## A camada de IA

Para analisar um modelo, o backend usa a URN para buscar os dados na APS e os envia para um webhook no **n8n**. O fluxo entrega esses dados a um agente com o modelo **GPT-4.1** da OpenAI, com memória e um *parser* de saída estruturada, e responde ao próprio webhook.

<figure>
<a href="/projects/lionxpro/automation-for-read-3d-metadata.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/automation-for-read-3d-metadata.png" alt="Fluxo no n8n: um webhook recebe a requisição, um agente com modelo da OpenAI, memória e parser de saída estruturada processa os dados, e outro nó responde ao webhook" width="933" height="502" loading="lazy" decoding="async"></a>
<figcaption>O fluxo de análise no n8n.</figcaption>
</figure>

São dois fluxos distintos: um analisa os dados do modelo, o outro atende o chat. No chat, as respostas usam como contexto os dados que já foram extraídos e analisados.

<figure>
<a href="/projects/lionxpro/IA-analyze.png" target="_blank" rel="noopener"><img src="/projects/lionxpro/IA-analyze.png" alt="Janela do Assistente de Análise 3D com um resumo da análise e uma seção sobre eficiência energética" width="717" height="757" loading="lazy" decoding="async"></a>
<figcaption>Uma análise gerada pelo assistente: resumo do projeto, depois eficiência energética.</figcaption>
</figure>

No exemplo acima, o assistente aponta lacunas e inconsistências nos dados de desempenho térmico de pisos, paredes e esquadrias. Vale a ressalva: o TCC demonstra que a integração funciona, mas **não mede a precisão das análises**. A saída é um apoio para o arquiteto investigar, não um laudo.

Usar o n8n separou a orquestração da IA do código da aplicação. Em troca, entrou mais um sistema no caminho, e controlar o fluxo para que o agente recebesse o contexto certo foi um dos pontos trabalhosos.

## Segurança

A API usa JWT para autenticação, com *hashing* de senhas, controle de CORS, validação das entradas e credenciais em variáveis de ambiente. Chaves e tokens dos serviços externos ficam do lado do servidor.

## O que deu trabalho

- **Documentação da APS.** Boa parte dos exemplos e tutoriais usava stacks antigas. Adaptar autenticação, upload e conversão para NestJS e Next.js exigiu bastante pesquisa.
- **Três sistemas, um fluxo.** Aplicação, APS e IA são independentes. Manter o baixo acoplamento e a consistência dos dados entre eles pediu planejamento, principalmente com a conversão assíncrona no meio.
- **Falhas parciais.** Timeout em modelos grandes, erro de comunicação com a APS ou um arquivo armazenado sem o registro correspondente no banco. Em um sistema distribuído, tratar esses casos faz parte da funcionalidade.

## Próximos passos

Entre as evoluções que o trabalho propõe estão: dados de geolocalização e clima para enriquecer as análises, geração de relatórios exportáveis, detecção de conflitos no modelo (*clash detection*) e colaboração em tempo real.

O principal aprendizado foi percorrer o ciclo inteiro: levantar requisitos, modelar o domínio, definir a arquitetura, desenhar a interface e implementar. A parte de IA só é útil porque o caminho até ela, do upload aos metadados, está bem resolvido.

Quer ver mais? As imagens e o TCC estão no [repositório do ArchBIM](https://github.com/opedro-monteiro/arch.bim).
