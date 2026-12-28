# uzys-agent-harness — North Star (English summary)

> English summary of [docs/NORTH_STAR.md](../NORTH_STAR.md), as of 2026-12-27. The Korean file is the source of truth;
> if the two differ, the Korean one wins.

> Stubborn on vision, flexible on details. The purpose (the North Star and how we know we got there) is one. The
> principles, strategy, and means below are today's hypotheses for reaching it, and they change as we learn. When a
> written line pulls away from the purpose, don't push on by the letter — propose fixing the line.

- **North Star:** Just enough structure to help people who work with AI agents set a goal and its criteria, carry the
  work through consistently, and reach the goal. It helps with any kind of work; for now, building services comes first.

- **How we know we got there:**
  - Work that was handed off finishes without being asked for again or rolled back, and the user looks only at the
    evidence the agent left and moves on to the next task. Work that could not be finished comes back as what blocked it, not as "done".
  - It takes no longer than working without the harness. The only place allowed to take longer is verification of
    work where a mistake is costly.

- **What it does:**
  - Gets the goal and the definition of done settled before work starts, in proportion to its size, so fewer things get built without knowing
    what "finished" means.
  - Keeps long work on the goal and criteria that were set, across sessions. Decisions and progress carry over, so
    the user doesn't explain the same thing twice.
  - Cuts the moments when an agent can see the facts and still judges wrong: inventing a missing input and reporting
    done, rewriting a contradicting test so it passes, claiming done without evidence.
  - Blocks damage that can't be undone — things like main being force-overwritten or deleted, which can't be fixed
    after the fact.
  - Optimizes two things: speed of work and safe delivery. More structure slows you down, but less is not the
    target — only whether something is needed.

- **Who it's for:**
  - Anyone who hands work to an agent in Claude Code, Codex, OpenCode, or Antigravity, whatever their experience,
    role, stack, or kind of work. For now, people building services come first.
  - A newcomer starts with a one-line install and hands work to the agent in every session after that.

- **Priority rules:**
  - The first question is one: does this help the user reach the goal of the work they handed to an agent?
    Determinism, feasibility, and security come after.
  - Basics first (the install completes, what we advertise actually works, and install, update, and uninstall never
    lose the user's files) → polish of what already shipped → differentiation. An empty earlier tier is not skipped.
  - An instruction read every session (anchor, rules) goes in only when a with/without measurement shows that users'
    failures or costs went down in the trap it targets. If only behavior changes and the result stays the same, it
    stays out. Without that evidence it moves into a skill or is removed. Remove what isn't needed; add what is
    needed and missing.
  - Repeated mistakes are handled by rules and skills; only damage that can't be undone is blocked by hooks. Anything
    reversible gets a warning at most.

- **Current strategy** (goal → means; the means change as we learn):
  - Set direction, a definition of done, and boundaries, and let the agent judge within them → North Star, acceptance
    criteria, guardrails. Scope, big changes, and releases stay with people.
  - Balance speed, cost, and quality → one session understands the context and holds the center from start to
    finish. As long as that center holds, the harness puts no separate limit on using multiple agents; how much to use
    them is decided by the criteria above and by this balance. Done is judged by tests and run
    evidence. Mandatory independent verification sits only where a mistake is costly — database changes, security,
    core logic. Multi-perspective review, model orchestration, and outside-model consults are called when needed.
    That this split is the best one is still a hypothesis.
  - Keep work going across sessions → record decisions and progress in documents, and have tracking documents
    updated together with the code. At session start, point the agent to the scope and acceptance-criteria document
    first.
  - Aim where it pays off → one anchor sentence per judgment trap, its effect confirmed by a pre-registered
    with/without comparison.
  - Re-fit when models and tools change → re-measure what is read every session; move what has no observed effect
    into a skill or retire it, and test a new sentence against newly appearing mistakes. `update` carries removals
    into installed projects too.
  - Stop irreversible damage before it happens → a hook blocks edits to secrets, lock files, and certificates. A
    script sets server-side repository rules against force-pushing main, pushing to it without review, and deleting
    it.
  - Help users understand and choose verified assets → ship only assets whose source and install are verified; the
    install screen shows, line by line, what goes in. Recommended assets are pre-checked, and the user makes the final
    call.
  - Behave the same in all four CLIs → convert per CLI and verify with the real CLIs.

- **Non-Goals:**
  - Automation that runs to the end without a person's decision.
  - Rules that restate what models already do. Methodology encyclopedias or look-up knowledge (API references) read
    every session.
  - Rules that do a linter's job. Rules hold only project-specific invariants.
  - Commands or vocabulary that users have to memorize.
  - Changes to user-global settings (`~/.claude` and the like) without consent. The default install scope is the
    project (ADR-020).
  - Every asset on every track. Stack-specific automation.
  - A fancy TUI or themes.

- **Related:** measurements — [English summary](METRICS.md) · [Korean original](../METRICS.md) · scope and acceptance
  criteria [docs/SPEC.md](../SPEC.md) · decisions [docs/decisions/](../decisions/) (Korean) · survey of similar
  harnesses [docs/research/harness-landscape-2026-12-11.md](../research/harness-landscape-2026-12-11.md) (Korean).
