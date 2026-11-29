# MonteiroDev --- Project Context & Agent Instructions

> **Purpose:** This file gives AI coding agents the product cont
> design direction, engineering standards, and working rules for the
> MonteiroDev personal developer portfolio. **Primary audience:**
> Recruiters, engineering leaders, potential clients, and other
> developers. **Owner:** Pedro Monteiro.

---

## 1. Product vision

MonteiroDev is a personal portfolio for Pedro Monteiro, a software
engineer focused on end-to-end product development and applied AI.

This is **not a generic developer portfolio, a resume template, or a
collection of technology logos**. It should feel like a carefully
art-directed digital product: distinctive, technically credible,
polished, and memorable.

The website must communicate that Pedro can:

- Understand real problems and turn them into useful digital products.
- Build complete web applications, from frontend experiences to
  backend services.
- Make sound engineering decisions around architecture, performance,
  maintainability, and user experience.
- Integrate AI capabilities into practical products, including
  LLM-powered workflows, RAG, and agents.
- Take ownership and deliver working software, not just isolated UI
  components.

### Positioning

Use this positioning as the guiding idea:

**Product Engineer building intelligent software experiences.**

Pedro's profile sits at the intersection of: - Product-minded software
engineering. - Frontend and full-stack development. - Applied AI and
AI-enabled product experiences.

Do not position him as an AI researcher or claim deep expertise in areas
that are not demonstrated by his actual work. Prefer concrete
engineering evidence over inflated labels.

---

## 2. Primary goals

Every design and implementation decision should support these goals, in
priority order:

1.  **Create a memorable first impression.** The site should look
    intentional and differentiated, not like a prebuilt portfolio
    template.
2.  **Build credibility through evidence.** Show real projects,
    technical decisions, responsibilities, and verifiable outcomes.
3.  **Tell a coherent professional story.** Connect Pedro's journey,
    product mindset, engineering skills, and applied AI work.
4.  **Make exploration effortless.** Visitors should quickly find
    projects, experience, skills, and contact information.
5.  **Convert interest into action.** Make it easy to contact Pedro,
    visit GitHub/LinkedIn, or access his résumé.

The portfolio is primarily a professional positioning and
opportunity-generation tool. Do not optimize it for visual novelty at
the expense of clarity, usability, performance, or credibility.

---

## 3. Audience and language

### Audience

- Technical recruiters.
- Engineering managers and tech leads.
- Product companies hiring software/product engineers.
- Teams looking for engineers who can build full-stack products and
  integrate AI.

### Language

- The interface should support Portuguese and English if the existing
  implementation includes the PT/EN selector.
- Keep translations natural and equivalent in meaning; do not
  translate word-for-word when it sounds unnatural.
- Use concise, confident language. Avoid exaggerated marketing copy,
  buzzword stuffing, and generic claims.
- Preserve the selected language across navigation when the current
  architecture supports it.

Do not remove or replace an existing language implementation without
inspecting how it works.

---

## 4. Visual direction

The current Hero Section is the visual source of truth. Extend its
design language consistently across the entire site.

### Core aesthetic

- Dark, premium, editorial, technical.
- Near-black backgrounds, subtle borders, restrained surfaces, and
  generous negative space.
- Warm yellow/gold as the primary accent.
- White or near-white for primary text; muted gray for secondary text.
- Small green status indicators may be used for availability or system
  status, but should remain occasional.
- Technology brand colors may appear in small logos/icons where
  meaningful, not as a source of random section colors.

### Design principles

- Strong typography and clear hierarchy.
- Large, intentional headlines.
- Asymmetric layouts where they improve composition.
- Varied section structures: editorial layouts, project showcases,
  timelines, metrics, and compact technology groupings.
- Subtle gradients, glows, grid details, and motion only when they
  support the content.
- Consistent spacing, alignment, borders, radii, and interaction
  states.
- Use visual rhythm: do not make every section a grid of identical
  cards.
- Do not turn every piece of content into a card.
- Avoid excessive glassmorphism, glowing borders, gradients, floating
  blobs, and decorative elements without purpose.
- Avoid a wall of technology logos or skill progress bars.

### Color guidance

Use the existing design tokens if present. If tokens are not yet
defined, establish a small coherent palette based on: - Background:
near-black. - Elevated surface: a subtly lighter charcoal. - Primary
text: warm white. - Secondary text: neutral gray. - Primary accent: warm
yellow/gold. - Borders: low-contrast neutral gray.

Do not introduce multiple competing accent colors. Do not assign a
different bright color to every metric, card, or section.

### Reference hierarchy

1.  Existing Hero Section implementation and assets.
2.  Existing design tokens and components.
3.  This document.
4.  New visual ideas, only when they fit the established system.

Do not redesign the Hero Section casually. Treat it as the foundation
unless Pedro explicitly requests changes.

---

## 5. Information architecture

The intended one-page experience follows this narrative order. Inspect
the current implementation before changing section order or names.

### 1. Hero

Purpose: establish identity, positioning, availability, and a clear next
action.

The current hero includes: - MonteiroDev identity and navigation. -
Availability status. - Main positioning statement. - Pedro's portrait. -
Short introduction. - CTA to talk with the AI / explore projects. - A
compact technology-area signature.

Keep the hero focused. Do not overload it with a full résumé.

### 2. Beyond the Code / About the approach

Purpose: explain how Pedro thinks and works, not merely list personal
attributes.

Potential pillars: - Product Mindset --- understand the problem and
deliver useful products. - Engineering Excellence --- architecture,
performance, maintainability, and quality. - AI Innovation --- apply AI
where it creates real user or business value.

Avoid generic claims such as "passionate about technology" unless
supported by a specific point of view or example.

### 3. Selected Projects

Purpose: provide the strongest evidence of engineering ability.

Prioritize a small number of meaningful projects over a large gallery.
Potential projects include: - **SmartVidros:** multi-tenant SaaS for
glass businesses, covering quotes, products, sales, work orders, and
business workflows. - **My RAG Profile:** an AI-powered
portfolio/profile experience that answers questions using a
retrieval-augmented knowledge base. - **Agentix / AI Platform work:**
enterprise AI-agent and workflow experiences. Respect confidentiality
and only disclose approved details. - **Lion X Pro:** product work
involving web development and integrations.

For each project, show only facts that are accurate and safe to
disclose: - Problem or context. - Pedro's role and contribution. -
Product/technical approach. - Relevant architecture or engineering
challenge. - Verifiable outcome, if available. - Stack, demo,
repository, or case-study link when public and permitted.

Do not invent customers, users, revenue, performance numbers,
responsibilities, or project outcomes. Do not expose private source
code, internal screenshots, customer data, confidential architecture, or
proprietary business details.

### 4. Engineering in Numbers

Purpose: make impact tangible with a few defensible metrics.

Potential examples from existing project context: - Quote creation time
reduced from approximately 20 minutes to under 5 minutes in
SmartVidros. - Financial report errors reduced by approximately 80% in
the relevant workflow. - A performance improvement from 56 ms to 16 ms
in a specific implementation.

Before publishing a metric, verify its context, measurement method, and
attribution. Add a short explanation so the number is not misleading.
Never use a metric merely because it looks impressive.

### 5. Engineering Journey / Experience

Purpose: show professional growth and increasing responsibility.

Use a timeline or editorial chronology rather than copying a résumé into
the page. Emphasize: - What Pedro worked on. - What responsibilities he
held. - What he learned or delivered. - How the work connects to product
engineering and applied AI.

Verify dates, job titles, and public descriptions against the current
résumé or information provided by Pedro. Do not infer missing dates or
inflate seniority.

### 6. Tech Ecosystem

Purpose: communicate technical breadth and how technologies work
together.

Group technologies by engineering domain instead of showing a long logo
wall. Possible groups: - Frontend Engineering: React, Next.js,
TypeScript. - Backend Engineering: Node.js, NestJS, Fastify. - Applied
AI: Python, LangChain, RAG, LangGraph, LLM integrations. - Data &
Infrastructure: PostgreSQL, Redis, AWS, Docker.

Only list technologies that are genuinely relevant to Pedro's
experience. Avoid arbitrary skill percentages or proficiency bars.

### 7. Personal Lab / Experiments

Purpose: show curiosity, initiative, and continuous learning through
real experiments.

Potential subjects: - Local LLM experiments with Ollama. - RAG
architectures and evaluation. - AI agents and tool integrations. -
MCP-based workflows. - Experiments in AI-first product experiences.

Clearly distinguish experiments, prototypes, and production systems. Do
not present a prototype as a production product.

### 8. Personal side / About Pedro

Purpose: humanize the portfolio without distracting from the
professional narrative.

Keep it brief and authentic. Use personal photos or interests only when
Pedro has supplied or approved the assets and content. Do not invent
personal details.

### 9. Contact

Purpose: make the next step obvious.

Include relevant contact paths such as: - Email. - LinkedIn. - GitHub. -
Résumé. - A clear contact CTA.

Use real destinations already configured in the project. Never fabricate
profile URLs or contact details.

---

## 6. Content and copywriting rules

- Write like a thoughtful engineer, not a marketing agency.
- Prefer specific statements over vague superlatives.
- Explain what was built, why it mattered, and what Pedro contributed.
- Keep headings concise and memorable.
- Avoid repeated phrases across sections.
- Avoid unsupported claims such as "expert", "world-class",
  "revolutionary", or "industry-leading".
- Do not claim that Pedro led, architected, or owned something unless
  the source information supports it.
- Distinguish personal projects from professional/company work.
- For company work, describe Pedro's contribution without revealing
  confidential information.
- Do not fabricate testimonials, client logos, awards, certifications,
  or statistics.

---

## 7. UX, responsive design, and accessibility

The portfolio must work well on desktop, tablet, and mobile.

### Responsive behavior

- Preserve the visual hierarchy on small screens.
- Recompose asymmetric desktop layouts intentionally; do not simply
  shrink them.
- Ensure the portrait does not obscure hero copy or CTAs.
- Prevent horizontal overflow.
- Make navigation usable on touch devices.
- Keep project descriptions and buttons readable without hover.
- Use responsive typography and spacing rather than fixed desktop
  dimensions.

### Accessibility

- Use semantic HTML landmarks and a logical heading hierarchy.
- Provide meaningful alt text for informative images; use empty alt
  text for purely decorative images.
- Ensure keyboard navigation and visible focus states.
- Maintain sufficient text/background contrast.
- Do not communicate status through color alone.
- Respect `prefers-reduced-motion`.
- Use accessible names for icon-only buttons and controls.
- Ensure language switching is announced and understandable to
  assistive technology.

### Interaction

- Motion should reinforce hierarchy or provide feedback, not become a
  distraction.
- Prefer subtle transitions and purposeful scroll reveals.
- Avoid scroll-jacking and excessive parallax.
- Every interactive element must have a clear hover, focus, active,
  and disabled state where applicable.
- Do not make essential content dependent on animation or hover.

---

## 8. Engineering standards

### First, inspect the repository

Before making changes: 1. Inspect the existing folder structure and
relevant components. 2. Read `package.json` and identify the actual
framework and dependency versions. 3. Inspect existing design tokens,
styling conventions, routing, and component patterns. 4. Reuse existing
abstractions when appropriate. 5. Identify the smallest coherent change
that solves the task.

Do not assume the project structure or APIs based on memory.

### Next.js version-specific rule

```{=html}
<!-- BEGIN:nextjs-agent-rules -->
```

# This is NOT the Next.js you know

This version has breaking changes --- APIs, conventions, and file
structure may all differ from your training data. Read the relevant
guide in `node_modules/next/dist/docs/` (resolved from this file's
directory; in monorepos the `next` package may not be visible from the
repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` --- verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it
from a diff only re-creates the uncommitted change; committing it with
the work keeps the tree clean.

```{=html}
<!-- END:nextjs-agent-rules -->
```

Additional rule: verify the installed Next.js version before using an
API, configuration option, routing convention, or component. Do not rely
on remembered behavior if the installed documentation is available.

### TypeScript

- Use TypeScript for application code where the project is configured
  for it.
- Avoid `any`. Prefer explicit domain types, generics, discriminated
  unions, and `unknown` with safe narrowing.
- Do not silence type errors with broad casts or `@ts-ignore` unless
  there is a documented, unavoidable reason.
- Keep component props and data models explicit.
- Avoid unnecessary abstractions and overengineering.

### React and components

- Prefer small, cohesive components with clear responsibilities.
- Keep reusable UI primitives separate from page-specific composition
  when that improves maintainability.
- Avoid creating abstractions for one-off elements without a clear
  benefit.
- Keep state as local as possible.
- Use stable keys and semantic elements.
- Avoid unnecessary client components; use the framework's recommended
  rendering model for the installed version.
- Do not add a library for a small interaction that can be implemented
  cleanly with existing tools.

### Styling

- Follow the styling system already present in the repository.
- Reuse design tokens and shared primitives.
- Avoid inline styles when the project convention uses classes or
  tokens.
- Do not introduce a second styling system.
- Keep responsive rules close to the relevant component or follow the
  existing organization.
- Do not use arbitrary one-off values when a shared token is
  appropriate.

### Dependencies

- Do not add a dependency for convenience without checking whether the
  project already has an equivalent capability.
- Explain the benefit and tradeoff before introducing a significant
  dependency.
- Avoid replacing working libraries or configuration without a
  concrete reason.

### Quality

- Keep changes focused and easy to review.
- Run the relevant lint, type-check, test, and build commands when
  available.
- Fix errors introduced by the change.
- Do not claim checks passed unless they were actually run.
- Do not remove existing functionality to make a build pass without
  explaining the impact.

---

## 9. Performance and SEO

Treat performance as part of the product experience.

- Optimize images and use the framework's recommended image handling
  for the installed version.
- Avoid shipping large assets or libraries unnecessarily.
- Prevent layout shifts; reserve space for images and dynamic content.
- Lazy-load below-the-fold media when appropriate.
- Avoid excessive animation work and expensive scroll listeners.
- Keep font loading intentional and minimize unnecessary font weights.
- Use meaningful page title, meta description, canonical URL if
  configured, and social sharing metadata.
- Use semantic structure that makes the page understandable to search
  engines.
- Add structured data only when accurate and useful.
- Do not sacrifice accessibility or visual quality for marginal
  performance gains.

---

## 10. AI agent behavior and workflow

When Pedro asks for a change:

1.  **Understand the goal.** Identify the visitor problem or product
    outcome behind the request.
2.  **Inspect before editing.** Read the relevant components, styles,
    assets, and framework documentation.
3.  **Plan briefly.** For multi-file or architectural work, state the
    intended approach and files likely to change.
4.  **Preserve the visual identity.** Use the existing hero as the
    design reference.
5.  **Implement the complete experience.** Include responsive states,
    accessibility, loading/error/empty states where relevant.
6.  **Validate.** Run appropriate checks and inspect the result if a
    browser or screenshot workflow is available.
7.  **Summarize honestly.** State what changed, what was validated, and
    any remaining limitations.

### When requirements are ambiguous

- Make a conservative decision consistent with this document and the
  existing codebase.
- Ask Pedro only when a missing decision materially affects the
  result.
- Do not invent factual portfolio content. Use a clearly marked
  placeholder or ask for confirmation.

### When proposing design changes

Explain the reasoning in terms of hierarchy, readability,
differentiation, conversion, and consistency---not personal taste alone.

### Do not

- Rebuild the whole site when a focused change is requested.
- Replace the established visual language with a generic SaaS
  template.
- add colorful gradients or cards to make a section look "more
  modern".
- Add fake metrics, fake projects, fake testimonials, or invented
  professional claims.
- expose confidential company or customer information.
- use `any` in TypeScript.
- ignore the installed Next.js documentation.
- claim to have tested code that was not executed.

---

## 11. Definition of done

A change is complete when: - It supports the portfolio's positioning and
intended audience. - It matches the existing visual language. - It works
at relevant desktop and mobile breakpoints. - It is keyboard accessible
and has appropriate semantic structure. - It does not introduce
avoidable performance or layout problems. - It uses accurate, approved
content. - It follows the repository's conventions and installed
framework documentation. - Relevant checks have been run, or unrun
checks are clearly disclosed.

---

## 12. Guiding principle

**The portfolio should prove engineering ability through the quality of
the experience and the substance of the work---not through decoration,
buzzwords, or a long list of technologies.**

When in doubt, choose clarity, evidence, restraint, and craftsmanship.

## 13. Structured order

| Ordem | Seção | Objetivo |
| --- | --- | --- |
| 01 | Hero | Capturar atenção |
| 02 | Beyond the Code | Posicionamento e diferencial |
| 03 | Selected Projects | Demonstrar capacidade |
| 04 | Engineering in Numbers | Comprovar resultados |
| 05 | My Engineering Journey | Demonstrar evolução |
| 06 | My Tech Ecosystem | Demonstrar conhecimento técnico |
| 07 | Personal Lab | Demonstrar curiosidade e iniciativa |
| 08 | About Me | Humanizar |
| 09 | Contact | Converter visitantes em oportunidades |