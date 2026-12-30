# uzys-agent-harness

**When your AI agent says "done," you can believe it.**

It adds working standards to the agent you already use: Claude Code, Codex, OpenCode, or Antigravity. One command does it.

```bash
npx -y @uzysjung/agent-harness
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/how-en-dark.svg">
  <img src="docs/assets/readme/how-en-light.svg" width="840" alt="One command adds working principles, skills, independent review, and guards to the agent you use. After that the agent tells you when an input is missing, flags a wrong test instead of rewriting it, and keeps your TODO in step with the code.">
</picture>

Files you edited are backed up before they change. `uninstall` removes only what the harness wrote and puts your files back.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)
· [한국어](./README.ko.md)

## What changes

Three things agents often get wrong when they work alone. We gave the same tasks 8 or 9 times without the harness and with it. Each dot is one run.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/proof-en-dark.svg">
  <img src="docs/assets/readme/proof-en-light.svg" width="840" alt="Results without and with the harness. Reports a missing input instead of inventing it: 2 of 8, then 8 of 8. Flags a test that contradicts the spec instead of rewriting it: 4 of 9, then 9 of 9. Updates the TODO along with the code: 4 of 8, then 8 of 8.">
</picture>

These are small runs with GLM-5.4 in Claude Code. A stronger model, Claude Opus 5.5, rarely got the first two wrong even without the harness, so expect a smaller difference there. Every result, including the ones where nothing changed, is in the [measurements](docs/en/METRICS.md).

## What you get

Just enough, and no more. When models improve and an instruction is no longer needed, `update` takes it out.

| | When | What it does |
|---|---|---|
| **Working principles** | Every session | Set the goal, the finish line, and the limits. They don't prescribe steps; the agent makes routine calls itself |
| **Skills** | When a task needs one | Help with planning, review, and handoffs. Skills for your stack (React, Supabase, and others) come along |
| **Independent review** \* | Database, security, or critical logic changes | A separate agent that didn't write the code re-runs the tests itself |
| **Guards** \* | Right before a file edit | Stop the agent's edit tools from changing `.env`, lock files, and certificates |

\* Claude Code only. To block force-pushes and deletion on your GitHub default branch, run `bash .uzys-agent-harness/protect-branch.sh` once.

## Get started

1. Run the command above in your project folder. You need Node.js 20.12 or newer.
2. Answer three questions: what you're building, which tools you use, and which suggested items to keep.
3. Open your agent in the same folder and send this. It reads the code and fills in your project description.

   ```text
   Use the audit-harness-fit skill to read the code and fill in the project sections.
   ```

Starting something new? Send this too. It asks what the work is for and what counts as done, then writes it down.

```text
Use the north-star skill to ask me what this project is for and how we will know we got there, then write it down.
```

## Know before you install

- **It's slower.** With GLM-5.4, small tasks took 4.4× as long, and two mid-size tasks took 1.8× and 2.8×. We're working on it.
- **Coding skill stays the same.** On feature work in real repositories, the pass rate didn't change. What changes is whether you can believe the "done."
- **It adds reading.** About 6,000 tokens per session on the `tooling` track. You see the number for your setup before anything is installed.
- **It doesn't enforce a procedure.** If you need fixed steps, add `openspec` or `bmad-method` ([compared](docs/WORKFLOWS.md), in Korean).

## Commands

| You want to… | Run |
|---|---|
| See what's installed | `npx -y @uzysjung/agent-harness list` |
| Get the latest | `npx -y @uzysjung/agent-harness update` |
| Add another tool | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| Remove it | `npx -y @uzysjung/agent-harness uninstall` |

In CI, where nobody can answer questions, [install it this way](docs/USAGE.md#non-interactive-install).

<details>
<summary><b>Which track should I pick?</b></summary>

A track is a preset for what you're building. The working principles and core skills are the same in every track. You can pick more than one and change items later ([details](docs/TRACKS.md)).

| You're building | Track |
|---|---|
| Nothing specific yet, or any stack | `base` |
| React SPA (Supabase, Fastify, FastAPI) | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| Server-rendered htmx (FastAPI, Fastify, Hono) | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python data work (DuckDB, PySide6) | `data` |
| Bash and Markdown tooling | `tooling` |
| All of the dev tracks above | `full` |
| Proposals, decks, and other non-development work | `executive` |

The document skills in `executive` are Claude Code only and need Python, LibreOffice, and Poppler.

</details>

<details>
<summary><b>What happens to my files and settings?</b></summary>

```
your-project/
├── CLAUDE.md                 yours; one marked import line is added (created if missing)
├── CLAUDE-uzys-harness.md    the working principles
├── .claude/                  rules, skills, agents, hooks, settings (merged with yours)
├── .mcp.json                 MCP servers for your track (merged with yours)
└── .uzys-agent-harness/      install record and helper scripts
```

In `AGENTS.md`, the harness adds and removes only its own sections. [Which file is whose](docs/CONTEXT-FILES.md) (in Korean) covers the other tools. Commit the files and your teammates get the same setup ([details](docs/USAGE.md#teammates-and-fresh-clones)).

</details>

<details>
<summary><b>Can I take just one skill?</b></summary>

Yes, without the rest of the harness. These are the five we'd suggest.

| Skill | Reach for it when |
|---|---|
| `north-star` | the project has no written direction, or scope keeps growing |
| `objective-brief` | you're about to hand over a multi-step task |
| `multi-persona-review` | you want the blind spots in a draft |
| `recurrence-prevention` | the same mistake just happened a second time |
| `audit-harness-fit` | your `CLAUDE.md` and rules have grown, or you switched models |

```bash
npx skills add uzysjung/uzys-agent-harness --skill north-star -a claude-code
npx skills add uzysjung/uzys-agent-harness --list    # see them all
```

This uses the open-source [skills CLI](https://github.com/vercel-labs/skills). `-a` names your agent ([details](docs/USAGE.md#one-skill-without-the-harness)).

</details>

## More

[Usage](docs/USAGE.md) · [Tool support](docs/COMPATIBILITY.md) · [Security](SECURITY.md) · [North Star](docs/en/NORTH_STAR.md) · [Measurements](docs/en/METRICS.md) · [Decisions](docs/decisions/) (in Korean)

Bug reports and ideas are welcome in [issues](https://github.com/uzysjung/uzys-agent-harness/issues). MIT licensed.
