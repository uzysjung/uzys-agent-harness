# uzys-agent-harness

**Set the goal with your AI agent, and keep the work on it until you get there.**

One command adds two sets of skills to the agent you already use (Claude Code, Codex, OpenCode, or Antigravity): one settles the goal, context, responsibility, and done criteria; the other fits your tech stack. The work leaves a record as it goes.

```bash
npx -y @uzysjung/agent-harness
```

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/uzysjung/uzys-agent-harness/main/docs/assets/readme/how-en-dark.svg">
  <img src="https://raw.githubusercontent.com/uzysjung/uzys-agent-harness/main/docs/assets/readme/how-en-light.svg" width="720" alt="Four things are settled, and each leaves a record. Goal: a goal document. Context: a handoff note. Responsibility: issues and decisions. Done criteria: test results. Skills for React, Next.js, Supabase, htmx, Python, and documents come along with your stack.">
</picture>
</p>

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)
· [한국어](./README.ko.md)

## uzys skills

The aim: you hand over work, it doesn't come back to be redone or rolled back, and you move on after reading the evidence. So skills we wrote and refined in our own work step in at the moments that matter, from start to finish. You don't need to memorize the names; the agent calls the one that fits.

| When | How it helps |
|---|---|
| **You're setting direction** | Asks who it's for, what to achieve, and what not to do, and puts it on one page. Checks the work against that page along the way. (`north-star`) |
| **You're heading for launch** | Takes the work through eight steps: what similar services share, a prototype, launch criteria, milestones, and the build. It checks with you at each key step. (`market-ready`) |
| **You're handing over a task** | Turns it into a brief: goal, context, what's in and out of scope, and what counts as done. Separates what the agent decides from what it should ask you. (`objective-brief`) |
| **The to-do list grows** | Splits it into GitHub issues and puts them in order. Decisions and their reasons stay on record. (`gh-issue-workflow`) |
| **You have to decide** | Explains in plain words what would change, what the options are, and which one it recommends. (`user-centered-explanation`) |
| **You wonder what's missing** | Compares with similar services and reviews through the eyes of several users and several AI models. (`audit-service-gaps` · `multi-persona-review` · `multi-model-debate`) |
| **You need to know it's done** | Judges by tests and real output. In Claude Code, when the database, security, or critical logic changes, a separate agent that didn't write the code checks again. (`reviewer`) |
| **The session changes** | Passes on where things stand and what comes next, so you don't explain it all again. (`compaction-handoff`) |
| **The same mistake comes back** | Confirms it really is a repeat, then fixes whatever was supposed to prevent it. (`recurrence-prevention`) |
| **Instructions piled up, or you switched models** | Finds the ones that conflict or are no longer needed. (`audit-harness-fit`) |

What each skill does and how to ask for it is in the [uzys skills guide](docs/en/SKILLS.md).

## What each stack gets

Choose what you're building at install, and the setup follows. **Always** items can't be left out. **Recommended** items are pre-checked, and you can uncheck them.

| Stack | Always | Recommended |
|---|---|---|
| **Common**<br>`base` | Working principles, 5 rules (Git, change management, docs, testing, release), builder and reviewer agents\*, no edits to `.env`, lock files, or certificates\* | 15 uzys skills, current library docs (`context7`), GitHub Actions templates |
| **React + Supabase**<br>`csr-supabase` | Common + a rule to build and lint UI with shadcn/ui | React patterns, shadcn/ui, UI design, before/after screen comparison, Supabase and Postgres skills\*, connections (Supabase, Railway, Chrome) |
| **React + Fastify or FastAPI**<br>`csr-fastify`<br>`csr-fastapi` | Common + a rule to build and lint UI with shadcn/ui | React patterns, shadcn/ui, UI design, before/after screen comparison, connections (Railway, Chrome) |
| **Next.js**<br>`ssr-nextjs` | Common + a rule to build and lint UI with shadcn/ui | React patterns, shadcn/ui, UI design, before/after screen comparison, connection (Chrome) |
| **htmx + FastAPI, Fastify, or Hono**<br>`ssr-htmx`<br>`ssr-htmx-fastify`<br>`ssr-htmx-hono` | Common + an htmx and daisyUI rule for your backend | UI design, connections (Railway, Chrome) |
| **Python data**<br>`data` | Common + a data analyst agent\* | Visualization and SQL exploration skills\* |
| **CLI and scripts**<br>`tooling` | Common + a rule for scripts that run on both macOS and Linux | Same as common |
| **Proposals and decks**<br>`executive` | Working principles, 3 rules (Git, change management, docs), reviewer agent\*, protected files\* | 6 uzys skills, `context7`, pptx, docx, xlsx, and pdf skills\* |

\* Claude Code only. You can pick more than one stack. `full`, which installs the dev stacks at once, and everything you can add are in the [track guide](docs/TRACKS.md).

## How much changes

We measured three things agents often get wrong when they work alone. We gave the same tasks 8 or 9 times without the harness and with it. Each dot is one run.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/uzysjung/uzys-agent-harness/main/docs/assets/readme/proof-en-dark.svg">
  <img src="https://raw.githubusercontent.com/uzysjung/uzys-agent-harness/main/docs/assets/readme/proof-en-light.svg" width="720" alt="Results without and with the harness. Reports a missing input instead of inventing it: 2 of 8, then 8 of 8. Flags a test that contradicts the spec instead of rewriting it: 4 of 9, then 9 of 9. Updates the TODO along with the code: 4 of 8, then 8 of 8.">
</picture>
</p>

These are small runs with GLM-5.4 in Claude Code. Results vary by model. The [measurements](docs/en/METRICS.md) list them for each one.

The trade-off is time. Small tasks took 4.4× as long, and two mid-size tasks took 1.8× and 2.8×. We're working on it.

## Get started

1. Run the command above in your project folder. You need Node.js 20.12 or newer.
2. Answer three questions: what you're building, which tools you use, and which suggested items to keep.
3. Open your agent in the same folder and send this. It reads the code and fills in your project description.

   ```text
   Use the audit-harness-fit skill to read the code and fill in the project sections.
   ```

Starting something new? Send this too. It asks what the work is for and what counts as done, then writes it down.

```text
Use the north-star skill to ask me what this project is for and when it's done, then write it down.
```

## Commands

| You want to… | Run |
|---|---|
| See what's installed | `npx -y @uzysjung/agent-harness list` |
| Get the latest | `npx -y @uzysjung/agent-harness update` |
| Add another tool | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| Remove it | `npx -y @uzysjung/agent-harness uninstall` |

In CI, where nobody can answer questions, [install it this way](docs/USAGE.md#non-interactive-install).

<details>
<summary><b>Will it write better code?</b></summary>

Coding skill comes from the model. On feature work in real repositories, the pass rate was the same with and without the harness. What changes is how the agent works.

</details>

<details>
<summary><b>How much more does it read each session?</b></summary>

About 6,000 tokens on the `tooling` track. You see the number for your setup before anything is installed. When models improve and an instruction is no longer needed, `update` takes it out.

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

Files you edited are backed up before they change. `uninstall` removes only what the harness wrote and puts your files back. In `AGENTS.md`, the harness adds and removes only its own sections. [Which file is whose](docs/CONTEXT-FILES.md) (in Korean) covers the other tools. Commit the files and your teammates get the same setup ([details](docs/USAGE.md#teammates-and-fresh-clones)).

</details>

<details>
<summary><b>Can I take just one skill?</b></summary>

Yes. Any skill in the table above installs without the rest of the harness.

```bash
npx skills add uzysjung/uzys-agent-harness --skill north-star -a claude-code
npx skills add uzysjung/uzys-agent-harness --list    # see them all
```

This uses the open-source [skills CLI](https://github.com/vercel-labs/skills). `-a` names your agent ([details](docs/USAGE.md#one-skill-without-the-harness)).

</details>

## More

[uzys skills](docs/en/SKILLS.md) · [Usage](docs/USAGE.md) · [Tool support](docs/COMPATIBILITY.md) · [Security](SECURITY.md) · [North Star](docs/en/NORTH_STAR.md) · [Measurements](docs/en/METRICS.md) · [Compared with other workflows](docs/WORKFLOWS.md) (in Korean) · [Decisions](docs/decisions/) (in Korean)

Bug reports and ideas are welcome in [issues](https://github.com/uzysjung/uzys-agent-harness/issues). MIT licensed.
