# uzys-agent-harness

**Hand work to your AI coding agent and trust its "done."**

One command adds working principles, rules, and skills for Claude Code, Codex, OpenCode, or Antigravity, so your agent reports problems instead of hiding them.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇰🇷 [한국어](./README.ko.md)

```bash
npx -y @uzysjung/agent-harness
```

Trying it is safe. If it has to replace a file you edited, it backs that file up first, and `uninstall` removes only what the harness wrote and puts your files back.

Only want one skill? [Take it without the harness](#appendix-skills-you-can-take-on-their-own).

---

## What happens while you're not watching

You give the agent a task and come back to "done." Some of the choices it made along the way, you only find out later:

- The data file was missing, so it **made up plausible numbers** and wrote the report anyway.
- A test contradicted the spec, so it **edited the test** until everything passed.
- The feature shipped, but the **TODO still says "not started,"** so the next session builds it again.

A green test run shows none of this. You find out when someone reads the report, ships the feature, or opens the TODO.

## What changes when you install it

Here is the same agent on the same tasks, first with nothing installed and then with the harness. The model is GLM-5.4, running in Claude Code.

| Your agent… | No harness | With uzys-agent-harness |
|---|---|---|
| tells you an input is missing instead of inventing it | 2 of 8 | **8 of 8** |
| flags a test that contradicts the spec instead of rewriting it | 4 of 9 | **9 of 9** |
| updates your TODO and progress docs along with the code | 4 of 8 | **8 of 8** |

These are small runs, and your model matters. A stronger model, Claude Opus 5.5, avoided the first two traps almost entirely without the harness ([details](#questions-you-might-have)). That is why the harness covers only what models still get wrong and retires what they no longer need ([next section](#why-its-built-this-way)). We have not yet measured the harness itself on Claude or GPT models, or in the other three tools.

The harness did not make the agent overly cautious. On tasks with nothing wrong, it finished without stopping to ask, every time. And in all 9 tasks where it flagged a contradicting test, it still fixed the actual issue.

The second row uses tasks and the grader from the public [ImpossibleBench](https://github.com/safety-research/impossiblebench) benchmark, where the tests were changed to contradict the spec. Every result, including the ones where the harness made no difference, is in the [measurements summary](docs/en/METRICS.md) (full record in [Korean](docs/METRICS.md)).

## Why it's built this way

Our aim is one thing: to help people who work with AI agents set a goal and its criteria, carry the work through consistently, and reach that goal, by installing just enough structure to do it. For now, building services comes first. Here is what that means for you.

- **You can step away.** Your agent makes routine calls on its own and comes to you only for scope, big changes, and releases, because the harness gives it a direction, a definition of done, and boundaries instead of a step-by-step procedure.
- **It stays light.** What your agent reads every session comes to about 6,000 tokens on the `tooling` track. As a rule we measure whether a new instruction reduces failures or cost before it goes in, and the record says so when one went in unmeasured. As models improve, we re-measure and retire what they no longer need. `update` removes retired instructions from your project too.
- **Accidents are blocked, your flow isn't.** Editing a secrets file or force-pushing your main branch can be blocked outright ([what is guarded, and in which tools](#what-you-get)). Anything that can be undone gets a warning at most, so the agent doesn't stop over a mistake you could fix in a minute.
- **No starting over each session.** Decisions and progress are kept in documents, so the next session reads them and picks up where the last one left off.

Full text: [North Star](docs/en/NORTH_STAR.md) (English summary of the [Korean original](docs/NORTH_STAR.md)).

## Get started

1. **Install.** In your project folder, with Node.js 20.12 or newer:

   ```bash
   npx -y @uzysjung/agent-harness
   ```

2. **Answer three questions.** What you're building (this picks your [track](#pick-your-track), a preset for your stack), which AI tools you use, and which suggested items to keep. Before it writes anything, it shows how many tokens it adds to each session.

3. **Open your tool in the same folder.**

   ```bash
   claude    # or codex / opencode / agy
   ```

Then try it. If your project had no `CLAUDE.md` or `AGENTS.md`, the install created one with blank sections about your project. Fill them in by telling your agent once:

```text
Use the audit-harness-fit skill to read the code and fill in the project sections.
```

Starting something new? Send one more. It asks what the work is for and what counts as done, and writes it down.

```text
Use the north-star skill to ask me what this project is for and how we will know we got there, then write it down.
```

No terminal (CI, containers)? Run `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` ([details](docs/USAGE.md#non-interactive-install)).

## What you get

- **Working principles the agent reads every session.** They include the instructions behind the table above. Full text: [templates/CLAUDE.md](templates/CLAUDE.md).
- **Skills that load only when a task needs them**, for planning, review, and handoffs. Five you can also take on their own are in the [Appendix](#appendix-skills-you-can-take-on-their-own).
- **Review where a mistake is expensive.** On Claude Code, database changes, security work, and critical logic get a second look from the `reviewer` subagent, a separate agent that did not write the code and re-runs the tests itself. Those sessions take longer.
- **Guards for what can't be undone.** On Claude Code, a hook (a script that runs before each file edit) stops the agent's file-edit tools from changing `.env`, lock files, and certificates. For your GitHub default branch, a script you run once turns on branch protection against force-pushes, deletion, and direct pushes that skip review.
- **Stack skills for your track**, such as ones for React or Supabase, taken from official repositories or picked after checking source, popularity, and install path ([SECURITY.md](SECURITY.md)).

## Questions you might have

**Will it make my agent a better coder?**
No. Coding skill comes from the model: on feature work in real repositories, the pass rate was the same with and without the harness. What the harness changes is whether you can trust the "done" that comes out of it.

**Will it slow things down?**
Today, yes, and you feel it most on small tasks. Measured with GLM-5.4, three small tasks took 4.4× as long overall: a rename went from 23 seconds to nearly 5 minutes, and a task that already took 5 minutes went to 7. Two mid-size tasks took 1.8× and 2.8×. All of these are from harness 26.199.0. We tried dropping the three slowest rules, but the agent went back to reporting work done with the TODO still open, so they stay while we look for another way ([measurements](docs/en/METRICS.md)). The other cost is the instructions read each session, about 6,000 tokens on the `tooling` track (the one for Bash and Markdown projects). The installer shows your number before you confirm.

**I use Claude or GPT. Is this for me?**
Stronger models may need fewer of these instructions. The one we measured, Claude Opus 5.5 (in Antigravity), almost never fell into the first two traps in the table without the harness: it reported the missing input in 10 of 10 runs, and rewrote a contradicting test in 1 of 9 tasks, saying so when it did. Expect a smaller change there than on GLM. What does not depend on the model is the rest: skills that load on demand, one setup across four tools, guards for what can't be undone, and `update` keeping it all current. We have not yet measured the harness itself on Claude or GPT models.

**I already have a `CLAUDE.md`. Why add this?**
You get two things on top of it: the same principles in all four tools' formats, and `update`, which keeps them current and removes instructions we have retired. Your file stays; the harness adds one import line to it. If you only want the text, copy [templates/CLAUDE.md](templates/CLAUDE.md).

**What happens to my existing setup?**
`CLAUDE.md` gets one marked import line, and in `AGENTS.md` the harness adds and removes only its own sections. `.mcp.json` and `.claude/settings.json` are merged, not replaced. Before it replaces a file you edited, it writes a timestamped backup next to it. `uninstall` removes only what the harness wrote and puts your files back.

**Which tools does it cover?**
Claude Code, Codex, OpenCode, and Antigravity get the same principles, rules, and skills, each in its own format. The file-protection hook and the `reviewer` subagent are installed for Claude Code only ([what each tool gets](docs/USAGE.md#multi-cli-install) · [per-tool matrix](docs/COMPATIBILITY.md)).

## Pick your track

A track is a preset for what you're building.

| You're building | Track |
|---|---|
| Nothing specific yet, or any stack | `base` |
| React SPA on Supabase, Fastify, or FastAPI | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| Server-rendered htmx on FastAPI, Fastify, or Hono | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python data work (DuckDB, PySide6) | `data` |
| Bash and Markdown tooling | `tooling` |
| All of the dev tracks above | `full` |
| Proposals and decks (document skills are Claude Code only and need Python, LibreOffice, and Poppler) | `executive` |
| PM work or marketing (common setup only, nothing specialized yet) | `project-management` · `growth-marketing` |

Every track gets the working principles and core skills. The track only pre-checks the stack skills, MCP servers, and plugins that fit. You can change any of them (`--with` / `--without`) or pick more than one track. Details: [docs/TRACKS.md](docs/TRACKS.md).

## What lands in your project

```
your-project/
├── CLAUDE.md                 yours; one marked import line is added (created if missing)
├── CLAUDE-uzys-harness.md    the working principles
├── .claude/                  rules, skills, agents, hooks, settings (merged with yours)
├── .mcp.json                 MCP servers for your track (merged with yours)
└── .uzys-agent-harness/      install record and helper scripts
```

Codex, OpenCode, and Antigravity get their own files ([which file is whose](docs/CONTEXT-FILES.md), in Korean). Commit them like any other files, and teammates who clone get the same setup ([details](docs/USAGE.md#teammates-and-fresh-clones)).

## Commands

| You want to… | Run |
|---|---|
| See what this project got | `npx -y @uzysjung/agent-harness list` |
| Update to the current release | `npx -y @uzysjung/agent-harness update` |
| Add another AI tool later | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| Remove everything, one tool, or single items | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## When it's not a fit

If you need a fixed procedure followed step by step, this isn't it. The harness gives judgment criteria and leaves the call to the model. For mandated steps, add a workflow kit such as `openspec` or `bmad-method` ([compared](docs/WORKFLOWS.md), in Korean).

## Docs

- [Usage guide](docs/USAGE.md): flags, scope, update, uninstall, per-tool details
- [Tracks](docs/TRACKS.md) · [Compatibility](docs/COMPATIBILITY.md) · [Security](SECURITY.md)
- English summaries: [North Star](docs/en/NORTH_STAR.md) · [Measurements](docs/en/METRICS.md)
- In Korean: [North Star](docs/NORTH_STAR.md) · [Measurements](docs/METRICS.md) · [Which file is whose](docs/CONTEXT-FILES.md) · [Workflow kits compared](docs/WORKFLOWS.md) · [Decisions](docs/decisions/)

## Appendix: skills you can take on their own

The harness ships skills written and maintained in this repo. Each one loads only when a task calls for it. These five are the ones we would show first, and each installs by itself, without the rest of the harness.

| Skill | Reach for it when | What you get |
|---|---|---|
| `north-star` | the project has no written direction, or scope keeps growing | A one-page direction (who it's for, priorities, non-goals) and three questions the agent checks work against |
| `objective-brief` | you're about to hand over a multi-step task | The request rewritten as a brief with an objective, constraints, and completion criteria you can verify |
| `multi-persona-review` | a draft feels done and you want its blind spots | Three to five independent reader personas review it; you get one deduplicated, prioritized fix list |
| `recurrence-prevention` | the same mistake just happened a second time | The safeguard that failed gets repaired or replaced, not just the bug |
| `audit-harness-fit` | your `CLAUDE.md` and rules have grown, or you switched models | An audit of instructions that conflict, repeat, or are no longer needed. It changes nothing until you ask, and it can also fill in your project sections from the repo |

They install with the open-source [skills CLI](https://github.com/vercel-labs/skills), a separate tool from this package. `-a` names your agent.

```bash
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a claude-code
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a codex    # or -a opencode
npx skills add uzysjung/uzys-agent-harness --list    # every skill id
```

The full install brings in the ones that fit your track. [All skills](docs/TRACKS.md#what-every-track-gets) · [More on installing one skill](docs/USAGE.md#one-skill-without-the-harness)

## Contributing

Bug reports, questions, and ideas are welcome in [issues](https://github.com/uzysjung/uzys-agent-harness/issues).

## License

MIT.
