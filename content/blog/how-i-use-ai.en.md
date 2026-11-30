AI doesn't replace engineering work; it changes where my time goes. I write less code by hand and spend more time setting up context, discussing decisions and reviewing what gets delivered. This post walks through the workflow I use every day, names the tools, and points out where it still breaks.

The running example is this portfolio's RAG chat — the AI on the home page that answers questions about my projects.

## 1. Prepare the ground

Before the first line of code, I set up the codebase so the agent works inside the project's rules, not the ones it imagines. The starting point depends on the project:

- **New project:** I choose the stack, the libraries and the methodology — DDD, Clean Architecture or a simple modular structure, depending on how large the domain is and how many people will touch the code.
- **Existing project:** the agent first maps what's already there (structure, conventions, component patterns), and the rules are written from that, not against it.

Either way, the ground is made of four pieces:

- **Rules:** a versioned `AGENTS.md` with the product vision, visual identity, content rules and engineering standards. The project's `CLAUDE.md` just points to it. In this portfolio, for example, `AGENTS.md` makes the agent read the docs for the installed Next.js version before writing any code.
- **Skills:** packaged instructions for recurring tasks. Some belong to the project (here, the GSAP skills); others are mine and follow me to every repository: `react-patterns`, `clean-code-typescript` and `conventional-commits`.
- **MCPs:** the external tools the agent can use — a browser, GitHub, a database — matching what the project needs.
- **Agents:** specialised sub-agents for tasks that keep coming back in the same shape.

The standards scale with the team: a personal project can live with light conventions; a product with several developers needs explicit rules, because the agent will repeat whatever pattern it finds everywhere.

## 2. Understand the business, then get grilled

The part AI doesn't do for me happens before the editor: talking to the PO, the manager and the design team to understand the business rules — what needs to exist, for whom and why. Code is a translation of those rules; if the rule is wrong, the agent just gets it wrong faster.

With that information, I open a **grill** session. The [`grill-me`](https://github.com/mattpocock/skills) skill flips the usual roles: instead of me giving instructions, the AI interviews me. It builds a decision tree and asks, round by round, everything that is still undecided, always with a recommendation. It only stops when no branch is left silently assumed.

The outcome is a shared understanding of what will be built and how I want it built. This post came out of one of those sessions. On new projects I use the `grill-with-docs` variant, which records ADRs and a glossary as the conversation goes.

## 3. From specs to tickets

After the grill, two skills turn the conversation into executable work:

- **`/to-spec`** synthesises the discussion into a spec, with no second interview.
- **`/to-tickets`** breaks the spec into GitHub Issues.

The tickets are *tracer-bullet* slices: each one cuts through every layer it needs (schema, API, UI, tests) and can be demoed on its own. Each ticket also declares which tickets block it. That matters in the next step, because it decides what can run in parallel.

For the portfolio chat, the work was split like this: the pgvector embeddings schema and seed, then the RAG chat endpoint with the generative UI tools, then the dialog with its cards. The commit history follows that order.

These skills, along with `grill-me`, come from [Matt Pocock's](https://github.com/mattpocock/skills) package.

## 4. One orchestrator, several workers

Execution runs on two tiers of model:

- **Orchestrator:** Opus 5.5 at high effort, in the main session. It holds the context from the grill and the spec, hands out tickets and validates what comes back.
- **Workers:** Sonnet 5.5 sub-agents. Each one takes a ticket and works in its own worktree.

Only tickets with no pending blockers run in parallel. While implementing, a sub-agent talks to the orchestrator to clear doubts, report progress and confirm acceptance criteria instead of guessing. When it finishes, the result is checked against the main context: the spec, the project rules and the ticket's criteria.

It's the same logic as a team: whoever sees the whole picture decides and reviews; whoever executes gets a closed scope and asks when the scope doesn't answer.

## 5. Review like a team

Every agent's delivery gets reviewed, and the format depends on the size:

- **Large PR:** I ask for it to be split into stacked sub-PRs, each based on the previous one, with a clear description of what it delivers. That way each PR answers a single question, and it's easy to check whether it did.
- **Small PR:** I review it directly on GitHub.

When I find a problem, I leave comments on the PR itself. The agent reads the reviews and goes back to iterate. If the fix is a pattern I don't want to see again, I ask it to save it to memory: project patterns go to `AGENTS.md`; my own preferences go to the global `CLAUDE.md`. A real example: an `if` with a single statement goes without braces. I corrected it once and it became a rule for every project.

For UI tickets, the sub-agent uses the **Playwright MCP** before opening the PR: it opens the browser, walks through the flow and checks whether the UX/UI and workflow requirements are met. Then I review and run it again. The agent's check comes first; mine comes last.

In this portfolio, which is a solo project, steps 1 to 4 happened as described and the commits went straight to `main`. Step 5 is how I work on team projects.

## Where it still breaks

- **Cost.** A strong model at high effort is expensive. That's why Opus only orchestrates and execution goes to Sonnet.
- **Sub-agents drift from the patterns.** Without rules and memory, every agent reinvents conventions. Much of the step 1 groundwork exists to prevent that.
- **Tickets that are too big.** If a ticket doesn't fit in a fresh context, the agent loses its way halfway through. Slice size is an engineering decision, not a detail.
- **Not everything is worth delegating.** Small fixes, exploratory UI and product decisions I do or decide myself. Setting up the whole flow would cost more than the task.

## How to replicate it

1. Write an `AGENTS.md` with the product, the standards and the content rules — and point `CLAUDE.md` to it.
2. Install the skills you'll use and write your own for whatever repeats.
3. Understand the business rules with the right people before you open the agent.
4. `grill-me` → `/to-spec` → `/to-tickets`.
5. A strong orchestrator, simpler workers, tickets with declared blockers.
6. Review on GitHub, split large PRs and turn repeated corrections into memory.

Want to know more about a project where I used this workflow? Ask the AI on the [home page](/en) — it answers from my project notes.
