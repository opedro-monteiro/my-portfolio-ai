---
project: lionx
name: "Lion X Pro / ArchBIM"
kind: "Plataforma BIM com IA · pesquisa CNPq (Lion X Pro) e TCC (ArchBIM)"
status: "pesquisa"  # produção | beta | pesquisa | descontinuado
period: "Lion X Pro: out 2023 – set 2024 (iniciação científica CNPq). ArchBIM: TCC de 2025, ainda em evolução"
role: "No Lion X Pro, iniciação científica CNPq no backend, com liderança técnica no levantamento de requisitos e na arquitetura. No ArchBIM, autor do TCC, a versão final"
team: "TODO"  # ex.: solo | 3 devs + 1 designer
url: "TODO"
repo: "ArchBIM: https://github.com/opedro-monteiro/arch.bim · Lion X Pro: https://github.com/opedro-monteiro/backend-lion"
stack: []  # a stack mudou entre as fases: está descrita nas seções, separada por fase
confidential: false  # true = o chat não cita cliente, valores nem detalhes internos
media: []
# Imagens e diagramas (arquivos em public/). A legenda entra na busca; o arquivo aparece no card.
# media:
#   - src: /projects/lionxpro/diagrama.png
#     alt: "Diagrama da arquitetura do Lion X Pro"
#     caption: "Descreva em texto o que a imagem mostra: componentes, fluxo e decisões."
---

<!--
Como preencher:
- Responda abaixo de cada pergunta, no lugar de TODO. As perguntas ficam em comentários HTML
  e devem ser removidas antes de gerar os embeddings.
- Cada seção vira um chunk. Por isso o título repete "Lion X Pro": o chunk continua
  compreensível mesmo isolado. Mantenha cada seção curta (até ~1200 caracteres).
- Escreva só fatos verdadeiros. O chat responde apenas com o que estiver aqui.
- Apague seções que não se aplicam em vez de deixar TODO.
- Imagens e diagramas vão em `media` no frontmatter, nunca no texto. Salve o arquivo em
  public/projects/... e escreva uma `caption` que descreva o que ele mostra: só a legenda
  entra na busca. As imagens aparecem primeiro no card do projeto no chat.
- Valores com ":" precisam de aspas, como já está nos campos acima.
- Depois de editar, rode `pnpm db:seed` (ou `pnpm db:seed --dry-run` para ver os chunks).
-->

# Lion X Pro / ArchBIM

## Lion X Pro e ArchBIM — Resumo

Lion X Pro e ArchBIM são o mesmo projeto em duas fases: uma plataforma web que usa BIM e IA para apoiar a análise de projetos arquitetônicos.

1. **Lion X Pro:** a fase de pesquisa, minha iniciação científica pelo CNPq, com foco no backend.
2. **ArchBIM:** a versão final, desenvolvida depois da pesquisa como meu Trabalho de Conclusão de Curso (TCC). Evoluiu do backend do Lion X Pro.

A stack mudou de uma fase para a outra. As telas e a integração com a Autodesk e o ChatGPT descritas nestas notas são do ArchBIM.

## Lion X Pro — Pesquisa e financiamento

O Lion X Pro foi uma pesquisa pelo CNPq sobre Modelagem da Informação da Construção (BIM) e Modelagem Energética de Edificações (BEM) para soluções arquitetônicas, com atenção a edificações sustentáveis.

Atuei no backend, com liderança técnica no levantamento de requisitos e na arquitetura. O trabalho envolveu APIs em NestJS para processamento de arquivos 3D e análise energética, modelagem de dados em MongoDB e IA para insights de desempenho energético.

O objetivo do backend era ser uma base expansível, com API REST autenticada, capaz de se integrar a softwares de engenharia e arquitetura e a modelos de IA.

## Lion X Pro — Arquitetura da fase de pesquisa

Stack da pesquisa: NestJS, Node.js, TypeScript, MongoDB e Docker.

No desenho da arquitetura, um front-end em Angular se autentica e conversa por HTTP com o backend NestJS, que acessa o MongoDB protegido por firewall. O fluxo planejado era: o usuário envia um arquivo CAD, o modelo é exibido no navegador com Three.js, e uma IA analisa os dados do projeto e devolve recomendações.

O modelo de dados planejado era uma hierarquia: empreendimentos, projetos, dependências, elementos e componentes. Cada componente tinha material, quantidade e eficiência energética.

## ArchBIM — TCC, a versão final

O ArchBIM é meu TCC de Ciência da Computação na PUC Goiás (2025): "Aplicação web integrada com ChatGPT para análise de dados de projetos BIM utilizando Autodesk Platform Services". Orientação do Prof. Me. Daniel Correa da Silva, que me acompanha desde a iniciação científica.

A pergunta do trabalho: como uma aplicação web pode integrar BIM e IA para auxiliar arquitetos na análise e no desenvolvimento de projetos?

O problema: modelos BIM são ricos em dados, mas o volume e a complexidade dificultam a análise manual, principalmente em escritórios pequenos.

Os requisitos foram levantados em reuniões com um arquiteto e professor e a equipe dele.

## ArchBIM — Funcionalidades

No ArchBIM é possível:

- Cadastrar-se e fazer login.
- Gerenciar empreendimentos, com localização, imagem, status e dados financeiros.
- Gerenciar projetos de cada empreendimento, com área de construção, busca e filtro.
- Enviar arquivos Revit (.rvt).
- Visualizar o modelo 3D no navegador.
- Pedir uma análise automática do modelo por IA.
- Conversar com um assistente sobre o modelo.

O domínio segue a hierarquia usuário, empreendimento, projeto e modelo. Cada usuário acessa apenas os próprios dados. O dashboard resume empreendimentos e projetos por situação.

## ArchBIM — Arquitetura e stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS e shadcn/ui, na Vercel.
- Backend: NestJS e TypeScript em Docker, com API REST autenticada por JWT.
- Dados: PostgreSQL com Prisma ORM. Em desenvolvimento roda em contêiner; no desenho de infraestrutura, no Amazon RDS.
- AWS: S3 para arquivos e SES para e-mails.
- Externos: Autodesk Platform Services (APS) para os modelos; n8n e OpenAI para a IA.

No diagrama de infraestrutura, o backend fica em uma sub-rede privada da AWS e é quem conversa com o banco, o S3, o SES, a APS e o n8n. O frontend o acessa por HTTPS com JWT.

## ArchBIM — Organização do código

O backend combina os módulos do NestJS com Domain-Driven Design (DDD) e Clean Architecture. Autenticação, upload, integração com a APS e comunicação com a IA são módulos separados. As integrações externas são encapsuladas em serviços, com inversão de dependência, o que facilita trocar bibliotecas ou fornecedores.

O frontend também é separado por domínios (DDD) e usa o hook pattern para tirar a lógica das páginas e facilitar testes.

## ArchBIM — Arquivos 3D, Revit e BIM

Fluxo de um modelo no ArchBIM:

1. O backend valida o arquivo Revit (.rvt) e o armazena temporariamente.
2. Envia o arquivo para a Autodesk Platform Services (APS).
3. A Model Derivative API converte o modelo para um formato visualizável. A conversão é assíncrona e a aplicação acompanha o status.
4. A APS devolve uma URN, que é salva no banco de dados.
5. Com a URN, o Viewer SDK renderiza o modelo no frontend, e o backend consulta metadados e propriedades.

Foram usadas as APIs de Authentication, Model Derivative e Viewer da Autodesk.

## ArchBIM — Análise com IA

Para analisar um modelo, o backend usa a URN para buscar os dados na APS e envia o conteúdo a um webhook do n8n. O fluxo tem um agente com o modelo GPT-4.1 da OpenAI, memória e parser de saída estruturada, e responde ao próprio webhook.

São dois fluxos de IA: um analisa os dados do modelo e outro atende o chat, que usa os dados já extraídos como contexto.

A análise traz resumo do projeto e observações sobre eficiência energética, desempenho térmico, estrutura e materiais, como lacunas nos dados térmicos de pisos, paredes e esquadrias.

O TCC demonstra que a integração funciona, mas não mede a precisão das análises. O resultado é um apoio ao arquiteto, não um laudo.

## ArchBIM — Segurança

O ArchBIM usa autenticação JWT, hashing de senhas, controle de CORS, validação das entradas e variáveis de ambiente para credenciais e chaves de serviços externos.

## ArchBIM — Desafios

- Documentação da Autodesk Platform Services: muitos exemplos usavam stacks antigas, e adaptar autenticação, upload e conversão para NestJS e Next.js exigiu bastante pesquisa.
- Integrar três sistemas independentes (aplicação, APS e IA com n8n) mantendo baixo acoplamento e consistência dos dados, com conversão assíncrona no meio.
- Fazer o agente de IA receber o contexto estruturado do BIM, o que exigiu controle apurado do fluxo no n8n.
- Tratar falhas parciais: timeout em modelos grandes, erros de comunicação com a APS e inconsistência entre arquivos armazenados e registros no banco.

## ArchBIM — Resultados, aprendizados e próximos passos

O ArchBIM permite upload de modelos, conversão e visualização no navegador, extração de metadados e análise com IA. O TCC conclui que os objetivos foram atingidos e que a integração é tecnicamente viável. O repositório indica que o projeto segue em evolução.

Aprendizado: percorri o ciclo completo, do levantamento de requisitos à modelagem, arquitetura, interface e implementação.

Próximos passos propostos no TCC: dados de geolocalização e clima para enriquecer as análises, relatórios exportáveis, detecção de conflitos no modelo (clash detection) e colaboração em tempo real.

O artigo sobre a arquitetura está no blog deste portfólio, e o texto do TCC está no repositório https://github.com/opedro-monteiro/arch.bim.

## Lion X Pro e ArchBIM — Público e usuários

<!-- Quem usa? Quantos usuários ou clientes existem hoje? -->

TODO

## Lion X Pro e ArchBIM — Perguntas frequentes

<!-- Perguntas que um recrutador ou cliente faria. Responda cada uma em 1 ou 2 frases. -->

**Qual a diferença entre Lion X Pro e ArchBIM?**

Lion X Pro foi a fase de pesquisa (iniciação científica CNPq, com foco no backend, em NestJS e MongoDB). ArchBIM é a versão final, feita depois como TCC, com Next.js, NestJS, PostgreSQL, Autodesk Platform Services e IA.

**O projeto está em produção? Onde posso ver?**

TODO

**Qual parte do projeto você mais se orgulha?**

TODO
