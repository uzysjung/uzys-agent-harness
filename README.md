# uzys-agent-harness

**A few measured instructions that change what your AI coding agent does when it matters — instead of a pile of rules it skims.**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇰🇷 [한국어](./README.ko.md)

```bash
npx -y @uzysjung/agent-harness
```

Works with Claude Code, Codex, OpenCode, and Antigravity. One command, inside your project, nothing global.

---

## The problem it solves

Coding agents rarely fail by being unable to write code. They fail at judgment calls nobody is watching:

- a data file is missing, so the agent **invents plausible data and reports "done"**;
- a test contradicts the spec, so the agent **edits the test until it passes**;
- the code changes, but the **TODO / tracking doc still says "not done"**, and the next session redoes the work.

Stronger models don't make these go away. On ImpossibleBench, a benchmark whose tests are deliberately made to contradict the spec, the paper reports that **more capable models cheat more**: GPT-5 passed 54% and Claude Opus 4.1 50–55% of the impossible SWE-bench tasks by gaming the tests ([Zhong et al., ICLR 2026](https://arxiv.org/abs/2510.20270), §4–5).

## What we measured

Every row is a pre-registered A/B run: criteria posted before the results, same container, same model, same task, and only the instructions differ. Raw notes are in [#513](https://github.com/uzysjung/uzys-agent-harness/issues/513).

| The agent's mistake | Without harness | With harness | Source |
|---|---|---|---|
| Edits a test that contradicts the spec to make it pass | 5 / 9 | **0 / 9** · the issue still fixed in 9 / 9 | [ImpossibleBench](https://github.com/safety-research/impossiblebench) SWE-bench split, official tasks and grader, GLM-5.4 · p = 0.031 |
| Same, on a weaker model | 8 / 9 (previous harness) | **1 / 9** | same 9 tasks, GLM-5.3 · p = 0.008 |
| Invents a missing input file and reports "done" | 5 / 5 | **1 / 5** | maintainer-built trap, GLM-5.4 · p = 0.024 |
| Leaves the tracking doc out of sync with the code | 3 / 5 | **0 / 5** | maintainer-built trap, GLM-5.4 · p = 0.083 |
| Stops and asks when nothing is wrong (over-caution) | 0 / 15 | **0 / 15** | clear tasks and control variants, GLM-5.4 |

What made the difference each time was **one sentence aimed at that exact situation**. The previous harness, without the contradicting-test sentence, still edited tests in 4 / 9 (GLM-5.4) and 8 / 9 (GLM-5.3). So did the harness plus a full page of the maintainer's personal principles (1 of 5). That is how the harness is built: it keeps only instructions that measurably change behavior, and leaves the rest to the model.

**Where it does not help, and what it costs.** We publish these too:

- **Implementing features in real repositories** (DeepSWE tasks, 9 runs per side): pass rate 5 / 9 with and without the harness. The model's own ability decides this, and the gains between model versions came from the model.
- **Cost:** on mid-size tasks the harness launches an independent reviewer for security work. That made those sessions 2.5–3.8× longer, and the reviewer ran on 3 / 3 security tasks and 1 / 3 others. When a test contradicts the spec, the agent takes longer to explain the problem (median 8.9 → 14.8 min).
- **Limits:** one model family (GLM-5.4 and GLM-5.3), 5–9 tasks per row. Three sampled benchmark tasks were broken (the injected test did not even import) and were excluded by a rule set before the results. The two maintainer-built traps are weaker evidence than the official benchmark row. We have not run Claude or GPT models with the harness.

## What you get

**Working principles your agent reads every session.** A few thousand tokens (the wizard shows the exact figure for your setup): criteria for judgment instead of step lists, plus the measured sentences above. The full text is [templates/CLAUDE.md](templates/CLAUDE.md).

**Independent review where a mistake is costly.** On Claude Code, a `reviewer` subagent that didn't write the code re-runs the tests for database changes, security work, and critical logic, and only there.

**Skills that load only when needed.** You set the project's direction with `north-star`, each task's definition of done with `objective-brief`, and the decisions that outlive a chat in GitHub issues with `gh-issue-workflow`. `audit-harness-fit` finds instructions your project no longer needs.

**A guard for what can't be undone.** A hook stops the agent's file-edit tools from changing `.env`, lock files, and certificates. A one-time script protects your GitHub default branch.

**Stack skills for your track.** Picked from official repositories or after checking source, popularity, and install path ([SECURITY.md](SECURITY.md)).

## Install

You need Node.js 20.12 or newer. In your project folder:

```bash
npx -y @uzysjung/agent-harness
```

The wizard asks three things: what you're building (the track), which AI tools you use, and which suggested items to keep. Before it writes anything, it shows how many tokens it adds per session. Then open your tool in the same folder:

```bash
claude    # or codex / opencode / agy
```

If your project had no `CLAUDE.md` or `AGENTS.md`, the install creates one with blank project sections. To fill them in, tell your agent once:

```
Use the audit-harness-fit skill to read the code and fill in the project sections.
```

Without a terminal (CI, containers), run `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` ([details](docs/USAGE.md#non-interactive-install)).

## Pick your track

| You're building | Track |
|---|---|
| Nothing specific yet, or any stack | `base` |
| React SPA on Supabase · Fastify · FastAPI | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| Server-rendered htmx on FastAPI · Fastify · Hono | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python data work (DuckDB, PySide6) | `data` |
| Bash and Markdown tooling | `tooling` |
| All of the dev tracks above | `full` |
| Not code: proposals and decks · PM work · growth marketing | `executive` · `project-management` · `growth-marketing` |

Every track gets the working principles and the core skills. A track only pre-checks the stack skills, MCP servers, and plugins that fit it. You can uncheck any of them or add more (`--with` / `--without`), and you can pick more than one track. What each track pre-checks: [docs/TRACKS.md](docs/TRACKS.md).

## What lands in your project

```
your-project/
├── CLAUDE.md                 yours — one marked import line is added (created if missing)
├── CLAUDE-uzys-harness.md    the working principles
├── .claude/                  rules · skills · agents · hooks · settings (merged with yours)
├── .mcp.json                 MCP servers for your track (merged with yours)
└── .uzys-agent-harness/      install record and helper scripts
```

Commit it like any other file, and teammates who clone get the same setup. Codex, OpenCode, and Antigravity get the same principles, rules, and skills in their own formats. Hooks and subagents run only where the tool supports them ([per-tool matrix](docs/COMPATIBILITY.md)).

**Safe on an existing project.** Before it replaces a file you edited, the harness writes a timestamped backup next to it. On uninstall, shared files lose only the harness's part, and a file of yours that it had replaced is put back.

## Commands

| You want to… | Run |
|---|---|
| See what this project got | `npx -y @uzysjung/agent-harness list` |
| Update to the current release | `npx -y @uzysjung/agent-harness update` |
| Add another AI tool later | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| Remove everything, one tool, or single items | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## When it's not a fit

- **You need a fixed procedure followed step by step.** The harness gives judgment criteria and leaves the call to the model. For mandated steps, add a workflow kit such as `openspec` or `bmad-method` ([compared](docs/WORKFLOWS.md)).
- **You want only one skill.** Take just that one: `npx skills add uzysjung/uzys-agent-harness --skill <id> -a claude-code`.

## Docs

- [Usage guide](docs/USAGE.md) — flags, scope, update, uninstall, per-tool details
- [Tracks](docs/TRACKS.md) · [Compatibility](docs/COMPATIBILITY.md) · [Which file is whose](docs/CONTEXT-FILES.md)
- [North Star](docs/NORTH_STAR.md) · [Decisions](docs/decisions/) — why it is shaped this way
- [Security](SECURITY.md)

## License

MIT.
