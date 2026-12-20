# uzys-agent-harness — North Star (English summary)

> English summary of [docs/NORTH_STAR.md](../NORTH_STAR.md), as of 2026-12-20. The Korean file is the source of truth;
> if the two differ, the Korean one wins.

> Stubborn on vision, flexible on details. The purpose (the North Star) is one. The principles, strategy, and means
> below are today's hypotheses for reaching it, and they change as we learn. When a written line pulls away from the
> purpose, don't push on by the letter — propose fixing the line.

- **North Star:** A harness that installs only the structure that is actually needed, so people who work with AI coding
  agents ship faster and more safely.

- **What it does:**
  - Cuts the moments when an agent can see the facts and still judges wrong: inventing a missing input and reporting
    done, rewriting a contradicting test so it passes, claiming done without evidence.
  - Blocks damage that can't be undone. A hook blocks edits to secrets, lock files, and certificates. A script sets
    server-side repository rules against force-pushing main, pushing to it without review, and deleting it.
  - Carries decisions and progress in documents, so a new session doesn't need the same explanation again.
  - Optimizes two things: development speed and safe delivery. More structure slows you down, but less is not the
    target — only whether something is needed.

- **Who it's for:**
  - Anyone building their own project with Claude Code, Codex, OpenCode, or Antigravity, whatever their experience,
    role, or stack.
  - A newcomer starts with a one-line install and hands work to the agent in every session after that.

- **Priority rules:**
  - The first question is one: does this make the user better at developing with AI coding tools? Determinism,
    feasibility, and security come after.
  - Basics first (the install completes and what we advertise actually works) → polish of what already shipped →
    differentiation. An empty earlier tier is not skipped.
  - An instruction read every session (anchor, rules) goes in only when a with/without measurement shows that
    installers' failures or costs went down in the trap it targets. If only behavior changes and the result stays the
    same, it stays out. Without that evidence it moves into a skill or is removed. Remove what isn't needed; add what is
    needed and missing.
  - Repeated mistakes are handled by rules and skills; only damage that can't be undone is blocked by hooks. Anything
    reversible gets a warning at most.

- **Current strategy** (goal → means; the means change as we learn):
  - Aim where it pays off → one anchor sentence per judgment trap, its effect confirmed by a pre-registered
    with/without comparison.
  - Take things out as models improve → re-measure what is read every session; move what has no observed effect into a
    skill or retire it. `update` carries those removals into installed projects too.
  - Set direction, a definition of done, and boundaries, and let the agent judge within them → North Star, acceptance
    criteria, guardrails. Scope, big changes, and releases stay with people.
  - Split work across agents to balance speed, cost, and quality → separate verification so the builder doesn't judge
    its own work; multi-perspective review, model orchestration, outside-model consults. That this balance is the best
    one is still a hypothesis.
  - Help users understand and choose verified assets → ship only assets whose source and install are verified; the
    install screen shows, line by line, what goes in. Recommended assets are pre-checked, and the user makes the final
    call.
  - Behave the same in all four CLIs → convert per CLI and verify with the real CLIs.

- **Non-Goals:**
  - Fully automated hand-off to agents.
  - Rules that restate what models already do. Methodology encyclopedias or look-up knowledge (API references) read
    every session.
  - Rules that do a linter's job. Rules hold only project-specific invariants.
  - Commands or vocabulary that users have to memorize.
  - Changes to user-global settings (`~/.claude` and the like) without consent. The default install scope is the
    project (ADR-020).
  - Every asset on every track. Stack-specific automation.
  - A fancy TUI or themes.

- **Related:** measurements — [English summary](METRICS.md) · [Korean original](../METRICS.md) · scope and acceptance
  criteria [docs/SPEC.md](../SPEC.md) · decisions [docs/decisions/](../decisions/) (Korean).
