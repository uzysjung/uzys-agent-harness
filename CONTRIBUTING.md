# Contributing to uzys-agent-harness

Thanks for your interest. This project follows a minimal contribution model — small, surgical changes preferred over big refactors.

## Before you start

1. Read [README.md](./README.md) and [docs/REFERENCE.md](./docs/REFERENCE.md)
2. Check existing [issues](https://github.com/uzysjung/uzys-agent-harness/issues) and [tags](https://github.com/uzysjung/uzys-agent-harness/tags)
3. For non-trivial changes: open an issue first to discuss scope

## Development setup

```bash
git clone https://github.com/uzysjung/uzys-agent-harness.git
cd uzys-agent-harness
npm ci

npm test            # unit tests (vitest) — fast feedback while you work
npm run ci          # typecheck + lint + tests with coverage + build — run this before you open a PR
```

`npm test` alone skips the coverage gate (`vitest.config.ts`, branches 86%), so a change can pass it and still fail CI.
Use `npm run ci` before a PR.

To see a full install end to end, use the Docker scenarios. Installing or running the real AI CLIs (Claude Code, Codex,
OpenCode, Antigravity) and trying installs happen only inside containers, so your own machine's settings stay untouched:

```bash
bash test/docker/run.sh smoke        # build the image and run the smoke scenario
```

The other scenarios are listed at the top of `test/docker/run.sh`.

`templates/` is what ships to users. `.claude/` is this repo's own development copy. Files with the same name in the two
places differ on purpose — edit the one you mean.

## Adding a new Track

1. Add the id to `TRACKS` in `src/types.ts`.
2. Run `npm run typecheck`. Every per-track table is a `Record<Track, …>`, so the compiler lists each place that needs
   an entry (for example `TRACK_RULES` in `src/manifest.ts` and `TRACK_LABELS` in `src/prompts.ts`).
3. Optional MCP servers for the track: add a row to `templates/track-mcp-map.tsv`:
   ```
   <mcp_name>	<track_pattern>	<command>	<args_json>
   my-mcp	mytrack|full	npx	["-y", "@org/my-mcp"]
   ```
4. Run `npm run cost:baseline` so the new track has a context-cost baseline (the context-cost test fails without one).
5. Update [docs/TRACKS.md](./docs/TRACKS.md) and the track tables in both README files.

## Adding a Rule

Rules live in `templates/rules/*.md`. Every installed rule is read by the agent in every session, so the bar is high:
a rule goes in only when measurement shows it reduces failures or cost for installers (see the priority rules in
[docs/NORTH_STAR.md](./docs/NORTH_STAR.md)). Don't add anything the model already does or a linter catches.

1. Create `templates/rules/your-rule.md`.
2. Wire it in `src/manifest.ts`: `COMMON_RULES` (every track), `DEV_RULES` (development tracks), `UI_RULES`
   (React UI tracks), or the track's entry in `TRACK_RULES`.
3. Run `npm run cost:report` to see the per-session cost. If the context-cost test fails, the new rule raised it past the
   recorded baseline: refresh it with `npm run cost:baseline` and give the reason in the commit body.
4. Run `npm run ci`.

**Anti-patterns** (don't add):
- "Use `const` instead of `let`" → the linter does this
- "Use spread to avoid mutation" → the model already knows it

## Adding a Skill

Bundled skills live in `templates/skills/<id>/` (a `SKILL.md` plus optional `references/`). Register the id in
`INTERNAL_BUNDLED_SKILL_IDS` in `src/external-assets.ts`. Only the skill's `description` is read every session; keep it
to when the skill applies, and put the method in the body.

## Adding a Hook

Hooks live in `templates/hooks/*.sh`. Two types:

**Auto-registered** (PreToolUse/PostToolUse/SessionStart in `templates/settings.json`):
- Must be **fast** (<10s for async, <2s for blocking)
- Block via `exit 2` + clear stderr message
- Pass via `exit 0` (no output)
- jq fallback required (some users won't have jq)
- Block only what cannot be undone. Anything reversible gets a warning at most.

**On-demand utilities** (called explicitly by commands):
- Documented in `docs/REFERENCE.md`
- Not registered in `settings.json`

After adding:
- Register it in `src/manifest.ts` (`ALWAYS_HOOKS` for every install, or the relevant opt-in list)
- Add a unit test covering both the pass and the block path

## Upstream cherry-picks — none since v26.159.0

Skills copied from upstream repos (ECC and others) were retired in ADR-093 (#492): what they carried was
general knowledge the model already has, or a verification procedure fixed in advance. Every bundled skill is
now written and maintained in this repo (`templates/skills/`). If you want to bring an upstream file in again,
prefer a catalog entry (`src/external-assets.ts`, installed from the source at install time) over a copy — a
copy needs a sync mechanism, and the last one rotted with no members.

## Commit conventions

Conventional Commits format:
```
<type>: <description>

<optional body explaining "why">
```

Types: `feat` / `fix` / `refactor` / `docs` / `test` / `chore` / `perf` / `ci`

**Focus on "why" in the body.** The "what" is in the diff.

Example:
```
fix(update): keep a file the user edited when its asset is retired

Why: update removed retired assets by path, so a file the user had
changed was deleted with it. Now it is backed up first and the
screen says where.

Closes #123
```

## Pull Request checklist

- [ ] `npm run ci` passes
- [ ] New behavior has a test that fails without your change
- [ ] Docs updated for any new or changed asset (`docs/REFERENCE.md`, `docs/TRACKS.md`, README tables)
- [ ] If the change deletes, overwrites, or backs up files on an installer's disk (`update`, `uninstall`), say so in the
      PR description — those changes get an independent review before merge
- [ ] PR body says `Closes #N` for the issue it resolves
- [ ] Commit message follows the conventions above

## Security policy

- **Never commit secrets.** `.env` is gitignored; `.claude/settings.local.json` is gitignored.
- **Run the security check** before opening a PR that touches hooks/agents/settings:
  ```bash
  npm run security
  ```
- **Reporting a vulnerability:** see [SECURITY.md](SECURITY.md) — private reporting via GitHub
  Security Advisories, supported versions, and the harness-code vs curated-asset scope.

## Code style

TypeScript: `npm run lint` (Biome) checks `src` and `tests`; `npm run lint:fix` applies fixes.

Bash: see `templates/rules/cli-development.md`:
- BSD/GNU compatibility (macOS + Linux)
- Hook stdin JSON format with jq fallback
- `mktemp` for temp files (no `/tmp/fixed-name`)
- shellcheck must pass

## Out-of-scope contributions

The harness is intentionally **lean**. PRs likely to be declined:
- Adding rules/hooks for things a linter or the security check already catches
- Track abstractions for stacks with no real user
- Mocking convenience features for tests when real environment works
- "Universal" wrappers around things that already work

## License

By contributing, you agree your contributions will be licensed under the MIT License.
