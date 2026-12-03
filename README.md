# MonteiroDev Portfolio ![Status](https://img.shields.io/badge/status-live-green)

Portfólio pessoal de Pedro Monteiro, Product Engineer focado em desenvolvimento end-to-end e IA aplicada, com um assistente de IA (RAG) que responde perguntas sobre carreira, projetos e skills.

🔗 [monteirodev.com](https://monteirodev.com)

## Tech Stack

![Technologies](https://skillicons.dev/icons?i=typescript,nextjs,react,tailwind,postgres,nodejs,pnpm,docker,vercel)

> Next.js · React · TypeScript · Tailwind · PostgreSQL + pgvector · Drizzle ORM · Vercel AI SDK · OpenRouter · next-intl · GSAP · Lenis · Resend

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Contact](#contact)

---

## Overview

MonteiroDev é um portfólio one-page com direção de arte própria que permite:

- Conhecer a trajetória, os projetos e a forma de trabalhar do Pedro
- Conversar com um assistente de IA que responde a partir do currículo, do perfil do LinkedIn e das notas de projetos
- Navegar em português ou inglês, com tema claro e escuro
- Entrar em contato direto por formulário

---

## Features

- **Hero** — Posicionamento, disponibilidade, CTAs e assinatura das áreas técnicas
- **About / Beyond the Code** — Como o Pedro pensa e trabalha
- **Projects** — Showcase de projetos selecionados (SmartVidros, Lion X Pro, My RAG Profile, ImGringo) com contexto, papel, abordagem, stack e galeria
- **Experience** — Timeline horizontal estilo "commit history" com formação, trabalhos e entregas
- **Skills** — Tecnologias agrupadas por área
- **Blog** — Artigos em Markdown (PT/EN) sobre engenharia e IA aplicada
- **Contact** — Formulário com Server Action e envio de e-mail via Resend
- **Chat IA** — Assistente RAG com streaming e Generative UI: tools buscam trechos no pgvector e renderizam cards de projeto, skills, experiência e contato
- **i18n** — Rotas `/en` e `/pt-br` com next-intl
- **Motion** — Intro animada, smooth scroll (Lenis) e animações com GSAP

---

## Architecture

```
my-portfolio-ai/
├── content/
│   ├── blog/            # Posts em Markdown (.en.md / .pt-br.md)
│   └── projects/        # Notas de projetos (fonte do RAG)
├── drizzle/             # Migrations (resources, pgvector, embeddings)
├── messages/            # Traduções next-intl (en, pt-br)
├── public/              # Imagens, ícones, currículo e PDF do LinkedIn
├── src/
│   ├── app/
│   │   ├── [locale]/    # Páginas (home, blog) por idioma
│   │   └── api/chat/    # Route handler do chat (streaming)
│   ├── components/      # Seções da página + ai-chat
│   ├── drizzle/         # Schema, client e seed de embeddings
│   ├── i18n/            # Routing e request config
│   └── lib/
│       ├── ai/          # Prompt, tools, guard, embeddings, OpenRouter
│       └── content/     # Loaders de blog e notas de projetos
└── package.json
```

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Frontend   | Next.js 16 (App Router) + React 19 + Tailwind CSS v4    |
| Backend    | Route Handlers + Server Actions                         |
| Database   | PostgreSQL + pgvector (HNSW, cosine) via Drizzle ORM    |
| AI         | Vercel AI SDK + OpenRouter (`gpt-4.1-mini`, `text-embedding-3-small`) |
| i18n       | next-intl (en, pt-br)                                   |
| E-mail     | Resend                                                  |
| Infra      | Vercel · pnpm                                           |

### Como o RAG funciona

1. `pnpm db:seed` lê o currículo e o perfil do LinkedIn (PDF) e as notas em `content/projects/`
2. O texto é dividido em chunks com sobreposição e transformado em embeddings (1536 dimensões)
3. Os vetores são gravados no PostgreSQL com índice HNSW
4. No chat, a tool `getInformation` busca os trechos mais próximos e o modelo responde com base neles; as tools `showProject`, `showSkills`, `showExperience` e `showContact` renderizam cards na conversa

O endpoint do chat valida o payload com Zod, reconstrói o histórico só com partes de texto, limita tamanho de mensagens e aplica rate limit por cliente.

---

## Screenshots

### Hero
![Hero](public/screenshots/hero.png)

### Projects
![Projects](public/screenshots/projects.png)

### Experience
![Experience](public/screenshots/experience.png)

### Chat
![Chat](public/screenshots/chat.png)

### Blog
![Blog](public/screenshots/blog.png)

---

## Getting Started

### Pré-requisitos

- [Node.js](https://nodejs.org/) 22+ e [pnpm](https://pnpm.io/) 10+
- [Docker](https://www.docker.com/) para o PostgreSQL com pgvector
- Chave [OpenRouter](https://openrouter.ai/) para o chat e os embeddings
- Chave [Resend](https://resend.com/) para o formulário de contato (opcional)

### Instalação

```bash
pnpm install
```

### Banco de dados

Crie `postgres-password.txt` na raiz com a senha do banco e suba o container:

```bash
docker run --name postgres-portfolio -d \
  -p 127.0.0.1:5432:5432 \
  -v postgres-data:/var/lib/postgresql \
  -v "$PWD/postgres-password.txt:/run/secrets/postgres-password:ro" \
  -e POSTGRES_PASSWORD_FILE=/run/secrets/postgres-password \
  pgvector/pgvector:pg18
```

### Variáveis de ambiente

```bash
# Crie .env.local com:
DATABASE_URL=postgres://postgres:<senha>@localhost:5432/postgres
OPENROUTER_API_KEY=
CONTACT_RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=
```

> Sem a chave Resend o site funciona, mas o formulário de contato não envia e-mails.

### Migrations e embeddings

```bash
pnpm db:migrate
pnpm db:seed
```

> Use `pnpm db:seed --dry-run` para ver os chunks sem gravar. Rode o seed de novo sempre que editar `content/projects/` ou os PDFs.

### Desenvolvimento

```bash
pnpm dev
```

> O app ficará disponível em `http://localhost:3000`.

---

## 📬 Contact

[![LinkedIn](https://img.shields.io/badge/LinkedIn-%230077B5.svg?&style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/opedro-monteiro/)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:pedro.oliveira@monteirodev.com)
