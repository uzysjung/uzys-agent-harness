# uzys skills

[한국어](../SKILLS.md)

These are the skills we wrote ourselves and ship in uzys-agent-harness. You don't need to memorize the names. Ask in your own words and the agent picks the right one. In Claude Code you can also call one directly, like `/north-star`.

Dev tracks come with 15 of them pre-checked (`ui-visual-review` is added on the React and Next.js tracks only). Leave out any you don't need on the install screen or with `--without <id>`. The `executive` track gets six: `north-star`, `objective-brief`, `gh-issue-workflow`, `multi-persona-review`, `compaction-handoff`, and `audit-harness-fit`.

## Setting direction and handing over work

| Skill | What it does | Try saying |
|---|---|---|
| `north-star` | Asks who it's for, what to achieve and how you'll know, and what not to do, then puts it on one page in `docs/NORTH_STAR.md`. Checks the work against that page at design time, midway, and at the end. | "Let's set the north star", "Does this feature fit our direction?" |
| `market-ready` | Takes a service to its first launch in eight steps. It finds what successful services share, gets your approval on a clickable prototype and the launch criteria, then builds. Also for adding a feature after launch, re-planning when direction changes, and checking screens and copy before you see them. | "Let's get ready to launch", "Let's add this feature", "Check this screen" |
| `objective-brief` | Turns a request into a brief: goal, context, what's in and out of scope, and what counts as done. Separates what the agent decides from what it should ask. Not for one-line questions or small edits. | "Turn this into a brief" |
| `gh-issue-workflow` | Splits work into GitHub issues, groups them, and puts them in order. Decisions stay in the issue body with the reason. It creates or edits issues only when you ask. | "File this as an issue", "Let's reprioritize" |

## Deciding and reviewing

| Skill | What it does | Try saying |
|---|---|---|
| `user-centered-explanation` | Explains problems and choices as what the user goes through, not as code. Shows the context, the problem, the options, and a recommendation with reasons. When a screen changes, it shows before and after side by side. When there's a lot to decide, it gives you one page to pick answers and add notes. | "Explain it simply", "What changes for users?" |
| `audit-service-gaps` | Finds how far the service is from its north star, along with bugs and rough edges. Checks how similar services solved the same problem before proposing a fix. | "Run a gap analysis", "What are we missing?" |
| `multi-persona-review` | Reviews a piece of writing or a plan separately through the eyes of 3 to 5 different users. Merges overlapping findings and ranks them by urgency. | "Review this from several angles" |
| `multi-model-debate` | Has 2 or 3 different AI models answer on their own. Only the differences that would change the decision are checked against sources, calculations, or tests. | "Have the models debate this" |
| `external-model-consult` | Asks Gemini or Codex for Korean phrasing, a second opinion, a tighter rewrite, or an image. That tool has to be installed and signed in. | "Get Gemini's opinion too" |

## Carrying work through to the end

| Skill | What it does | Try saying |
|---|---|---|
| `compaction-handoff` | Before a long conversation is compacted or work moves to a new session, writes where things stand and what comes next in `.handoff/CURRENT.md`. | "Prepare a handoff" |
| `recurrence-prevention` | Confirms from the record that a mistake really is a repeat, then repairs or replaces whatever failed to prevent it. | "This happened again" |
| `model-orchestration` | Decides which model to use and how hard it should think, and whether to do the work directly or split it. | "Which model fits this task?" |
| `audit-harness-fit` | Finds instructions that conflict or are no longer needed in what your agent reads. Also reads the code and fills in the project sections of `CLAUDE.md` and `AGENTS.md`. In Claude Code, a full check starts with `/doctor` for the setup. | "Check our agent instructions" |
| `self-hosted-github-runner` | When GitHub Actions stops because of billing, usage limits, or an outage, runs the same workflows in Docker on your machine. | "CI is down" |

## Polishing text and screens

| Skill | What it does | Try saying |
|---|---|---|
| `natural-korean` | Writes Korean that reads naturally, without translationese or clichés, keeping the meaning. If you never write Korean, drop it with `--without natural-korean`. | "번역투 고쳐 줘" |
| `ui-visual-review` | Captures the main screens, compares them with the previous ones, and tells you what changed. React and Next.js tracks only. | "What changed on screen?" |

## Skills you add yourself

These aren't installed by default. Pick them on the install screen or add them with `--with <id>`.

| Skill | What it does | Try saying |
|---|---|---|
| `gemini-delegate` · `chatgpt-delegate` · `genspark-delegate` | Hands work to Gemini, ChatGPT, or Genspark through your own logged-in Chrome and brings the answer back. Needs a browser tool. | "Ask ChatGPT" |
| `benchmark-checklist` | Before anyone talks about speed, checks the baseline, errors, matching conditions, and repeated runs from real output. | "Measure whether it's really faster" |

## Taking just one skill

You can install a skill without the harness. This uses the open-source [skills CLI](https://github.com/vercel-labs/skills); `-a` names your agent ([details](../USAGE.md#one-skill-without-the-harness)).

```bash
npx skills add uzysjung/uzys-agent-harness --skill north-star -a claude-code
```
