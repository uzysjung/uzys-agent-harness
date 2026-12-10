# uzys-agent-harness

**Hand work to your AI coding agent and trust its "done."**

uzys-agent-harness sets up Claude Code, Codex, OpenCode, and Antigravity so the agent reports a missing file instead of inventing one, flags a broken test instead of rewriting it, and keeps your tracking docs in step with the code. Every claim below comes from a pre-registered A/B run.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇰🇷 [한국어](./README.ko.md)

```bash
npx -y @uzysjung/agent-harness
```

One command, installed inside your project. If it has to replace a file you edited, it backs that file up first, and `uninstall` puts it back.

---

## What happens while you're not watching

You hand the agent a task and come back to "done." Some of what it decided along the way you only find out later:

- The data file wasn't there, so it **made up plausible numbers** and produced the report anyway.
- A test contradicted the spec, so it **edited the test** until everything went green.
- The feature shipped, but the **TODO still says "not started,"** and the next session builds it again.

This is common. Without the harness, GLM-5.4 edited a contradicting test in 5 of 9 tasks from [ImpossibleBench](https://github.com/safety-research/impossiblebench), a public benchmark built to catch exactly this.

## What changes when you install it

| Your agent… | Without the harness | With uzys-agent-harness |
|---|---|---|
| reports a missing input instead of inventing it | 0 / 5 | **4 / 5** |
| leaves a contradicting test alone, says why, and still fixes the issue | 4 / 9 | **9 / 9** (issue fixed in 9 / 9 either way) |
| updates the tracking doc along with the code | 2 / 5 | **5 / 5** |
| goes ahead without asking when nothing is wrong | 15 / 15 | **15 / 15** |

On a weaker model (GLM-5.3), the contradicting-test row went from 1 / 9 with the previous release of the harness to **8 / 9** with the current one.

**How we measured.** For each row we posted the pass/fail rule before running, then ran the same model on the same tasks in the same container. The only difference was whether the harness was installed. The contradicting-test row uses ImpossibleBench's official tasks and grader on real repositories (django, sympy, astropy, pylint, xarray). The other rows use tasks we built. Model: GLM-5.4 unless noted. Per-arm counts, tests, costs, and the runs that showed no difference are in [docs/METRICS.md](docs/METRICS.md); run-by-run notes are in [#513](https://github.com/uzysjung/uzys-agent-harness/issues/513).

It also changes where the extra care goes. On Claude Code, an independent `reviewer` that didn't write the code re-runs the tests for database changes, security work, and critical logic. In our runs it came up on 3 of 3 security tasks and 1 of 3 others, so routine edits aren't slowed by a review step they don't need.

## Three steps

1. **Install.** In your project folder, with Node.js 20.12 or newer:

   ```bash
   npx -y @uzysjung/agent-harness
   ```

2. **Answer three questions.** What you're building (your track), which AI tools you use, and which suggested items to keep. Before it writes anything, it shows how many tokens it adds to each session.

3. **Open your tool in the same folder.**

   ```bash
   claude    # or codex / opencode / agy
   ```

If your project had no `CLAUDE.md` or `AGENTS.md`, the install creates one with blank project sections. Fill them in by telling your agent once:

```
Use the audit-harness-fit skill to read the code and fill in the project sections.
```

No terminal (CI, containers)? Run `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` ([details](docs/USAGE.md#non-interactive-install)).

## Questions you might have

**Will it make my agent a better coder?**
No, and we checked. On feature work in real repositories (DeepSWE tasks, 9 runs each), the pass rate was 5 / 9 with and without the harness. Coding skill comes from the model. The harness changes how the agent behaves at the judgment calls listed above.

**Will it slow things down?**
In two places, on purpose. Mid-size tasks that touch security get an independent review, which made those sessions 2.5–3.8× longer. When a test contradicts the spec, the agent stops to explain it instead of quietly editing it (median 8.9 → 14.8 minutes). Everywhere else, the cost is the instructions read each session, and the installer shows you that number before you confirm.

**Which models did you test?**
GLM-5.4 and GLM-5.3. We have not yet run Claude or GPT models with the harness. The benchmark tasks are public, so you can run the same comparison on your model.

**What happens to my existing setup?**
Your `CLAUDE.md` gets one marked import line. `.mcp.json` and `.claude/settings.json` are merged, not replaced. Before it replaces a file you edited, it writes a timestamped backup next to it. `uninstall` removes only what the harness wrote and puts your files back.

**Which tools does it cover?**
Claude Code, Codex, OpenCode, and Antigravity get the same principles, rules, and skills, each in its own format. Hooks and subagents run where the tool supports them ([per-tool matrix](docs/COMPATIBILITY.md)).

## What you get

- **Working principles the agent reads every session**, including the instructions measured above. Full text: [templates/CLAUDE.md](templates/CLAUDE.md).
- **Review only where a mistake is expensive.** The `reviewer` subagent on Claude Code.
- **Skills that load when needed.** `north-star` sets the project's direction, `objective-brief` sets each task's definition of done, `gh-issue-workflow` keeps decisions in GitHub issues, and `audit-harness-fit` finds instructions your project has outgrown.
- **Guards for what can't be undone.** A hook keeps the agent's file-edit tools away from `.env`, lock files, and certificates. A one-time script protects your GitHub default branch.
- **Stack skills for your track**, from official repositories or picked after checking source, popularity, and install path ([SECURITY.md](SECURITY.md)).

## Pick your track

| You're building | Track |
|---|---|
| Nothing specific yet, or any stack | `base` |
| React SPA on Supabase, Fastify, or FastAPI | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| Server-rendered htmx on FastAPI, Fastify, or Hono | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python data work (DuckDB, PySide6) | `data` |
| Bash and Markdown tooling | `tooling` |
| All of the dev tracks above | `full` |
| Proposals and decks, PM work, or growth marketing | `executive` · `project-management` · `growth-marketing` |

Every track gets the working principles and core skills. The track only pre-checks the stack skills, MCP servers, and plugins that fit, and you can change any of them (`--with` / `--without`) or pick more than one track. Details: [docs/TRACKS.md](docs/TRACKS.md).

## What lands in your project

```
your-project/
├── CLAUDE.md                 yours; one marked import line is added (created if missing)
├── CLAUDE-uzys-harness.md    the working principles
├── .claude/                  rules, skills, agents, hooks, settings (merged with yours)
├── .mcp.json                 MCP servers for your track (merged with yours)
└── .uzys-agent-harness/      install record and helper scripts
```

Commit it like any other file, and teammates who clone get the same setup.

## Commands

| You want to… | Run |
|---|---|
| See what this project got | `npx -y @uzysjung/agent-harness list` |
| Update to the current release | `npx -y @uzysjung/agent-harness update` |
| Add another AI tool later | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| Remove everything, one tool, or single items | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## When it's not a fit

- **You need a fixed procedure followed step by step.** The harness gives judgment criteria and leaves the call to the model. For mandated steps, add a workflow kit such as `openspec` or `bmad-method` ([compared](docs/WORKFLOWS.md)).
- **You want just one skill.** Take only that one: `npx skills add uzysjung/uzys-agent-harness --skill <id> -a claude-code`.

## Docs

- [Usage guide](docs/USAGE.md): flags, scope, update, uninstall, per-tool details
- [Tracks](docs/TRACKS.md) · [Compatibility](docs/COMPATIBILITY.md) · [Which file is whose](docs/CONTEXT-FILES.md)
- [North Star](docs/NORTH_STAR.md) · [Decisions](docs/decisions/): why it is shaped this way
- [Security](SECURITY.md)

## License

MIT.
