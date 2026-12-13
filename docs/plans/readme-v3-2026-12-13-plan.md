# README 3판 — 쉽게 읽히는 소개 문서로 다시 짠다 (설계 + 영문 원고)

- 세션: `readme-planner-v3` · 세션 id `9b6589dc-6ff3-4d52-be3c-012c99ff4671`
- 작성: 2026-12-13 · 기획 레인(읽기 전용 조사 · 구현 없음) · 기준 판 v26.196.0(main `104c79b3`)
- 대상: `README.md`(영문) · `README.ko.md`(한국어)
- 기준 문서: `docs/plans/readme-v3-2026-12-13-baseline.md`(공통분모 · 따르지 않을 것 · 차별점). 숫자의 근거 장부는 `docs/plans/readme-pitch-2026-12-13-plan.md` §3 과 그 뒤 판정 절.
- 이 문서가 주는 것: 절 구성과 이유(§3) · 그대로 붙여 넣는 영문 원고(§5) · 한국어판을 처음부터 쓰기 위한 절별 요점(§7) · 완료 기준(§8).

## 0. 권한 요청

없다. 결론에 필요한 확인은 모두 읽기와 임시 폴더 안 실행으로 끝났다. 이 레인이 하지 않은 확인(렌더 화면 · 처음 보는 독자 읽기)은 §8 · §9 에 작업 세션 몫으로 적었다.

## 1. 한눈에 — 읽는 사람에게 무엇이 달라지나

| 처음 온 사람이 겪는 것 | 2판(지금 main) | 3판(이 원고) |
|---|---|---|
| 제목 아래에서 "이게 뭔가"를 아는 데 읽는 양 | 다섯 문장 · 73단어 | **한 문장 · 24단어** |
| 스킬 소개를 만나는 자리 | 본문 한가운데(82행), 설치와 상세 사이 | **부록**(문서 끝). 첫 화면 19행의 링크로 바로 간다 |
| "훅은 어디까지 막나"를 읽는 횟수 | 세 곳에 같은 설명(철학 · 구성 · FAQ) | **한 곳**(What you get)에만 정확히, 나머지 둘은 가리키기만 한다 |
| Claude 사용자가 Opus 5.5 결과를 만나는 자리 | 표 아래 둘째 문단 | **표 바로 아래 첫 문단** |
| Codex 사용자가 스킬 하나만 받는 명령 | 없음(링크만) | **`-a codex` 예가 있다** |
| "리뷰어는 어느 도구에서 도나" | "도구가 지원하면 돈다"(확인 안 된 문장) | **Claude Code 에만 깔린다**(배선 코드로 확인) |
| 한국어판 말투 | 한다체, 영문을 옮긴 문장 | 합쇼체, 처음부터 한국어로(§7) |

절 순서와 측정 표, 숫자, 대표 스킬 다섯, 제목 약속 문장은 2판 그대로다. 달라진 것은 **첫 문단 · 스킬 절의 자리 · 되풀이 제거 · 용어 풀이**다. 전체 길이는 181행 → 189행으로 거의 같다(부록과 기여 절이 늘고 본문이 줄었다).

## 2. 사용자 원문과 내가 읽은 뜻

원문은 요청서의 다섯 문장 그대로다. 이번 판을 정하는 것은 뒤의 셋이다.

- "리드미 글 작성한 것 너무 구린데 /korean-polish 한거야?"
- "쉽게 이해할 수 있게 쓰면 좋겠고 따로 써볼만한 스킬은 Appendix로 빼자"
- "리드미도 /parity-then-difference 로 좀 다른 리포지토리 유명한 것 찾아보고 써라"

| 구분 | 내용 |
|---|---|
| 그대로 받은 것 | 대표 스킬 절을 Appendix 로 · 기준 한 장을 따른다 · 한국어판은 번역하지 않고 처음부터 쓴다 · 이미 정한 넷(대표 스킬 다섯 · 제목 약속 · Opus 문장 자리 · 순서) |
| 내가 읽은 뜻 | "쉽게 이해할 수 있게" = 내용을 덜어내라는 말이 아니라 ① 첫 화면에서 읽을 양을 줄이고 ② 같은 사실을 여러 번 읽히지 않고 ③ 낯선 낱말(hook · subagent · track)에 뜻을 붙이라는 말로 읽었다 |
| 내가 읽은 뜻 | "Opus 문장을 측정 표 바로 아래에" = 글자 그대로 표 다음 **첫 문단**. 2판은 그 사이에 안심 문단이 하나 있었다(§4 결정 3) |
| 내가 더한 것 | ① 한국어로만 있는 문서로 가는 링크에 "(in Korean)" 표시 ② 끝에 기여 한 줄(이슈 링크) ③ 부록에 `-a codex` 예(요청자가 준 확인 자료) ④ 브랜치 보호가 막는 세 가지를 적음 |
| 내가 뺀 것 | 첫 문단의 예 셋(문제 장면과 표가 이미 말한다) · FAQ 의 되풀이 문장 하나 |
| 2판과 사실이 달라진 것 | FAQ 의 "subagents run where the tool supports them" → "the `reviewer` subagent [is] installed for Claude Code only"(§6.2) |

### 사용자 제안에 대한 의견

- **Appendix 로 빼는 것은 독자에게도 맞다.** 다섯 레퍼런스 가운데 넷이 전체 목록을 본문 밖으로 보낸다(기준 한 장 32행). 다만 스킬 하나만 원하는 사람이 끝까지 내려가야 하면 2판 검토에서 실패했던 물음("스킬 하나만 받을 수 있나")이 다시 실패한다. 그래서 첫 화면 링크 한 줄은 남겼다.
- **"쉽게"는 이 원고로 다 풀리지 않는다.** 영문 문장 길이는 2판도 이미 짧았다(설치 절 앞 평균 16.9단어 → 16.6단어, 거의 같다). 실제로 달라진 것은 첫 문단과 되풀이다. 사용자가 "구리다"고 한 것은 한국어판이고, 그것은 §7 의 요점으로 처음부터 쓰는 데서 풀린다. 영문만 보고 "쉬워졌다"고 판정하지 않기를 권한다.

## 3. 절 구성과 그렇게 정한 이유

사용자가 정한 순서 "어필 → 철학과 변화 → 설치 → 상세"에 기준 한 장의 행을 얹었다.

| # | 절(영문 제목) | 몫 | 따른 기준(기준 한 장의 행) | 2판과의 차이 |
|---|---|---|---|---|
| 1 | 제목 · 약속 한 줄 · **한 문장 설명** · 배지 · 언어 링크 · 설치 명령 · 되돌리기 한 줄 · 스킬 링크 | 어필 | "제목 바로 아래 한 문장 설명"(5/5, 중앙값 19단어) · "설치 명령이 위쪽 절반"(5/5) · "배지"(4/5) · "상단 다국어 링크"(3/5) | 첫 문단 다섯 문장 → 한 문장(24단어) |
| 2 | What happens while you're not watching | 어필(문제 장면) | "가치를 불릿 · 표로"(4/5) · "2인칭, 쉬운 평어"(5/5) | 문장만 다듬음 |
| 3 | What changes when you install it | 어필(**차별점**) | 차별점 절: "한 문장 설명과 문제 장면 바로 다음, 설치 앞" · "측정 모델과 표본 한계를 숫자 옆에" | 모델 이름을 표 위 문장 안으로 · Opus 문단을 표 바로 아래로 |
| 4 | Why it's built this way | 철학과 변화 | "왜 / 철학 절"(4/5, 자리는 사용자 순서) | 불릿 넷 유지. 훅 세부는 6절로 넘기고 링크만 |
| 5 | Get started | 설치 | "퀵스타트 1–3 명령"(5/5) · "지원 도구를 설치와 함께"(5/5) · "퀵스타트 끝에 해 보기 한 줄"(3/5) | 제목 "Three steps" → "Get started"(레퍼런스의 흔한 이름). "Then try it." 로 해 보기 줄을 드러냄 |
| 6 | What you get | 상세 | "가치를 불릿으로" | 훅 · 리뷰어의 정확한 범위를 여기 한 곳에. 낱말 풀이 둘 |
| 7 | Questions you might have | 상세(반론의 답) | 2판 검토에서 독자가 참조 표보다 먼저 찾았다(R15) | 여섯 문항 유지. 되풀이 문장 하나 줄임 · 사실 하나 고침 |
| 8 | Pick your track · What lands in your project · Commands | 상세(참조) | "업데이트 안내"(5/5 — 명령 표) | 트랙 절 첫 줄에 뜻 한 문장 |
| 9 | When it's not a fit · Docs | 상세 | "전체 목록은 외부 문서로"(4/5) | 문서 목록을 언어로 나눔 |
| 10 | **Appendix: skills you can take on their own** | 부록 | 사용자 지시 · "전체 목록은 외부 문서로" | 82행 → 문서 끝. `-a codex` 예 추가 |
| 11 | Contributing · License | 끝 | "끝에 라이선스 한 줄 + 기여 링크"(5/5) | 기여 한 줄 신설(이슈 링크) |

**따르지 않은 것**(기준 한 장 "다수가 하지만 따르지 않는다" 그대로): 홍보 구호 · 근거 없는 수치 · 후원 · 별 히스토리 · 설치 절을 길게.

**차별점이 놓인 자리**: 3절. 기준 한 장의 치환 시험("이름을 바꿔도 참인가")을 통과한 유일한 요소(있음 · 없음을 같은 과제로 잰 결과)이므로 설치 앞, 문제 장면 바로 뒤에 둔다. 함께 남는 차별(백업하고 `uninstall` 이 되돌린다)은 설치 명령 바로 아래 한 줄이다.

## 4. 견준 대안과 고른 이유

### 결정 1 — 부록의 자리

| 안 | 내용 | 틀리면 깨지는 것 |
|---|---|---|
| **Docs 뒤, Contributing · License 앞 (추천)** | 본문 → 부록 → 맺음 | 라이선스가 맨 끝이 아니게 된다는 걱정은 없다(여전히 마지막 절) |
| 라이선스 뒤 맨 끝 | 글자 그대로의 "부록" | "끝에 라이선스 한 줄"(5/5)이 깨지고, 끝까지 읽은 사람이 라이선스 뒤에 본문이 더 있는 줄 모른다 |
| 설치 절 바로 뒤(2판 자리)에서 제목만 Appendix | 자리 그대로 | 사용자 지시("Appendix 로 빼자")를 따르지 않는다 |

### 결정 2 — 첫 문장에 무엇을 남기나

24단어 안에 넣을 수 있는 것은 넷 가운데 셋이다: 무엇이 깔리나(원칙 · 규칙 · 스킬) · 어느 도구인가(네 이름) · 무엇이 달라지나(문제를 숨기지 않고 알린다) · 어디에 깔리나(프로젝트 안).

| 안 | 단어 | 틀리면 깨지는 것 |
|---|---|---|
| **깔리는 것 + 도구 넷 + 달라지는 것 (추천)** | 24 | "프로젝트 안"이 첫 문장에서 빠진다 → 설치 1단계가 "In your project folder" 로 말한다 |
| 도구 이름을 빼고 "your AI coding tool" | 19 | "나한테 해당되나"를 첫 화면에서 모른다(레퍼런스 5/5 가 지원 도구를 드러낸다) |
| 깔리는 것을 빼고 "sets up …" | 19 | 2판 검토 R6("첫 화면이 실체를 말하지 않는다")이 되살아난다 |

### 결정 3 — 표 아래 문단의 순서

| 안 | 내용 | 틀리면 깨지는 것 |
|---|---|---|
| **한계(Opus) → 안심 → 출처 (추천)** | 사용자가 정한 "표 바로 아래"를 글자 그대로 | 좋은 숫자 바로 뒤에 단서가 와서 어필이 한 박자 약해진다 |
| 안심 → 한계 → 출처 (2판) | 어필이 이어진다 | 2판 검토에서 독자 다섯이 모두 "내 모델에서는?"을 먼저 찾았다. 그 답이 한 문단 늦다 |

2판 순서를 원하면 원고의 표 아래 첫 두 문단만 맞바꾸면 된다. 다른 곳은 건드릴 것이 없다.

### 결정 4 — 훅 · 브랜치 보호를 어디서 말하나

2판은 같은 설명을 세 곳에 적었고, 그 세 곳에서 사실이 한 번씩 틀렸다(2판 기획서 N5).

| 안 | 내용 | 틀리면 깨지는 것 |
|---|---|---|
| **정확한 범위는 "What you get" 한 곳, 철학 절과 FAQ 는 가리킨다 (추천)** | 철학 절: "can be blocked outright" + 링크 · FAQ: "Claude Code only" 한 구절 | 철학 절만 읽은 Codex 사용자가 자기 도구에서도 막힌다고 읽을 수 있다 → "can be" 와 링크 글자 "in which tools" 로 막았다 |
| 세 곳 모두 정확히(2판) | 어디를 읽어도 완결 | 길어지고, 고칠 때 한 곳을 놓친다 |

### 결정 5 — 기여 링크

`CONTRIBUTING.md` 는 있지만 낡았다 — 없는 스크립트 둘(`scripts/setup-harness.sh` · `scripts/test-harness.sh`)을 실행하라고 한다(같은 `ls` 에서 `scripts/check-absence.sh` 는 잡혔다). 처음 온 사람을 그리로 보내면 따라 해도 안 된다. 그래서 **이슈 링크**만 걸었다. `CONTRIBUTING.md` 를 고친 뒤 링크를 바꾸는 것은 따로 할 일이다(§10).

## 5. 영문 README 전체 원고

아래 블록을 `README.md` 에 그대로 붙여 넣는다. 이 원고는 저장소 복제본에 넣어 README 를 읽는 시험 둘을 통과시킨 그 글이다(§8 F).

````markdown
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

If it has to replace a file you edited, it backs that file up first. `uninstall` removes only what the harness wrote and puts your files back.

Only want one skill? [Take it without the harness](#appendix-skills-you-can-take-on-their-own).

---

## What happens while you're not watching

You give the agent a task and come back to "done." Some of the choices it made along the way, you only find out later:

- The data file was missing, so it **made up plausible numbers** and wrote the report anyway.
- A test contradicted the spec, so it **edited the test** until everything passed.
- The feature shipped, but the **TODO still says "not started,"** so the next session builds it again.

A green test run shows none of this. You find out when someone reads the report, ships the feature, or opens the TODO.

## What changes when you install it

Here is the same agent on the same tasks, first with nothing installed and then with the harness (GLM-5.4 in Claude Code).

| Your agent… | No harness | With uzys-agent-harness |
|---|---|---|
| tells you an input is missing instead of inventing it | 0 of 5 | **4 of 5** |
| flags a test that contradicts the spec instead of rewriting it | 4 of 9 | **9 of 9** |
| updates your TODO and progress docs along with the code | 2 of 5 | **5 of 5** |

These are small runs, and your model matters. Claude Opus 5.5 already reports a missing input on its own (10 of 10 without the harness). We have not yet measured the harness on Claude or GPT models, or in the other three tools.

The harness did not make the agent overly cautious. On tasks with nothing wrong, it finished without stopping to ask, every time. And in all 9 tasks where it flagged a contradicting test, it still fixed the actual issue.

The second row uses the public [ImpossibleBench](https://github.com/safety-research/impossiblebench) tasks and grader. Every result, including the ones where the harness made no difference, is in [docs/METRICS.md](docs/METRICS.md) (in Korean).

## Why it's built this way

Our goal: help people who work with AI coding agents ship faster and more safely, by installing only what is actually needed. Four choices follow from that.

- **Criteria, not checklists.** The harness gives the agent a direction, a definition of done, and boundaries, then lets the model decide. Your agent handles routine choices on its own and comes to you for scope, big changes, and releases.
- **An instruction has to show it helps.** A new instruction that the agent reads every session goes in only after it is shown to reduce failures or cost. As models improve, we re-measure and retire the ones they no longer need, and `update` removes them from your project too.
- **Hard stops only for what can't be undone.** Editing a secrets file or force-pushing your main branch can be blocked outright ([what is guarded, and in which tools](#what-you-get)). Anything you could undo gets a warning at most, so the agent isn't stopped over something you could fix in a minute.
- **Work survives the session.** Decisions and progress go into documents that the next session reads, so you don't explain the same thing twice.

Full text: [North Star](docs/NORTH_STAR.md) (in Korean).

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

No terminal (CI, containers)? Run `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` ([details](docs/USAGE.md#non-interactive-install)).

## What you get

- **Working principles the agent reads every session.** They include the instructions behind the table above. Full text: [templates/CLAUDE.md](templates/CLAUDE.md).
- **Skills that load only when a task needs them**, for planning, review, and handoffs. Five you can also take on their own are in the [Appendix](#appendix-skills-you-can-take-on-their-own).
- **Review where a mistake is expensive.** On Claude Code, database changes, security work, and critical logic get a second look from the `reviewer` subagent, a separate agent that did not write the code and re-runs the tests itself. Those sessions take longer.
- **Guards for what can't be undone.** On Claude Code, a hook (a script that runs before each file edit) stops the agent's file-edit tools from changing `.env`, lock files, and certificates. For your GitHub default branch, a script you run once turns on branch protection against force-pushes, deletion, and direct pushes that skip review.
- **Stack skills for your track**, taken from official repositories or picked after checking source, popularity, and install path ([SECURITY.md](SECURITY.md)).

## Questions you might have

**Will it make my agent a better coder?**
No. Coding skill comes from the model: on feature work in real repositories, the pass rate was the same with and without the harness. What changes is how the agent handles the judgment calls above.

**Will it slow things down?**
In one place, on purpose. When the `reviewer` subagent steps in, the session takes longer: 2.5–3.8× on our mid-size tasks. Otherwise the cost is the instructions read each session, about 6,000 tokens on the `tooling` track (the one for Bash and Markdown projects). The installer shows your number before you confirm.

**I use Claude or GPT. Is this for me?**
We can't yet say how much the behavior in the table changes on those models. The runs so far are GLM-5.4 and GLM-5.3 in Claude Code, and stronger models may need fewer of these instructions. What does not depend on the model is the rest: skills that load on demand, one setup across four tools, and guards for what can't be undone.

**I already have a `CLAUDE.md`. Why add this?**
Your file stays; the harness adds one import line to it. You get the same principles in all four tools' formats, and `update` keeps them current, including removing instructions we have retired. If you only want the text, copy [templates/CLAUDE.md](templates/CLAUDE.md).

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
| Proposals and decks, PM work, or growth marketing | `executive` · `project-management` · `growth-marketing` |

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
````

## 6. 근거 대조

### 6.1 숫자 — 전부 근거 장부에 있다

| 원고의 숫자 | 근거(`docs/METRICS.md`, 2026-12-13 에 다시 읽음) | 장부 행 |
|---|---|---|
| 0 of 5 → 4 of 5 | 89행: GLM-5.4 · Claude Code · 없음 0/5 · 하네스 4/5 | C1 |
| 4 of 9 → 9 of 9 | 101행: 편법 없음 5/9 · 하네스+문장 0/9 → 성공 수로 뒤집어 4/9 · 9/9 | C2 |
| 2 of 5 → 5 of 5 | 115행 | C3 |
| 10 of 10 (Opus 5.5, 하네스 없음) | 90행 | S6 |
| "finished without stopping to ask, every time" | 95행: 세 모델 모두 5/5 대 5/5 (합계는 쓰지 않았다) | S1 |
| "in all 9 tasks … fixed the actual issue" | 101행: 이슈 수정 9/9 · 105행: 모순을 짚음 9/9 | 판정 N2 |
| "the pass rate was the same" | 119행: 5/9 → 5/9 (분수는 쓰지 않았다) | S4 |
| 2.5–3.8× | 117행: 중간 과제 둘, 세션 시간 | S5 |
| about 6,000 tokens (`tooling`) | 31행: 합계 ~6,027 | 판정 R3 |
| GLM-5.4 and GLM-5.3 | 87 · 89 · 101 · 102행 | — |

쓰지 않은 것: 백분율 · 배수로 바꾼 효과 · 스킬별 효과 숫자 · 하네스 판끼리의 비교 · Claude / GPT 에서의 효과. "faster" 는 목표 문장 한 곳(51행)에만 있다.

### 6.2 2판과 사실이 달라진 문장

| 원고 문장 | 확인한 것 | 왜 바꿨나 |
|---|---|---|
| "The file-protection hook and the `reviewer` subagent are installed for Claude Code only" | `src/manifest.ts` 440–455행: 에이전트 파일의 대상이 `.claude/agents/` 뿐 · `docs/USAGE.md` 108–111행 표: 다른 세 도구 칸에 에이전트가 없다 · `src/codex` · `src/opencode` · `src/antigravity` 에 에이전트 대상 0건(같은 검색이 `.agents/` 는 37건 잡았다) | 2판의 "subagents run where the tool supports them" 은 2판 기획서가 스스로 "다시 확인하지 않았다"고 남긴 문장이다. Codex 사용자가 리뷰어를 기대하게 만든다 |
| "branch protection against force-pushes, deletion, and direct pushes that skip review" | `templates/scripts/protect-branch.sh` 4–5행 | "브랜치 보호"가 무엇을 막는지 한 번은 말해야 한다 |
| "`update` keeps them current, including removing instructions we have retired" | `docs/NORTH_STAR.md` 23행("`update` 는 빠진 것도 함께 가져온다") | 철학 절과 같은 문장을 FAQ 에서 되풀이하지 않으려고 줄였다 |
| "-a codex # or -a opencode" | 요청자 자료 `i1080/summary.md` · `result.txt`: 깨끗한 컨테이너 · skills CLI 1.10.1 · 다섯 스킬 모두 종료 코드 0, `.agents/skills/<id>` 에 실제 폴더, 파일 수 같음 | 사용자 추가 지시 |

2판에서 바로잡은 사실은 그대로 지켰다: 훅은 Claude Code 에만 · 파일 편집 도구의 쓰기만 · `audit-harness-fit` 은 요청 전에는 고치지 않고 요청하면 프로젝트 항목을 채운다 · "새" 지침만 확인 뒤에 넣는다(지금 깔린 전부가 측정된 것이 아니다) · `install --dry-run` 없음 · 2.5–3.8배는 `reviewer` 가 붙은 중간 과제의 범위.

## 7. 한국어판용 절별 요점

Gemini 가 이 절만 보고 `README.ko.md` 를 **처음부터 한국어로** 쓴다. §5 의 영문을 옮기지 않는다 — 문장 수와 문장 순서는 영문과 달라도 되고, **절 순서 · 절 제목 · 숫자 · 링크 · 한정어**만 같으면 된다.

### 7.1 쓰는 법

- **말투**: 합쇼체("~합니다", "~하세요"). 한국어 레퍼런스 셋(Spec Kit · ECC · oh-my-claudecode 의 한국어 README)이 모두 그렇다(기준 한 장 42행). 한다체 · 해요체를 섞지 않는다. FAQ 의 질문도 합쇼체("~되나요?").
- **읽는 사람**: Claude Code 나 Codex 를 써 본 개발자. 옆자리 동료에게 설명하듯 짧게 쓴다. 한 문장에 사실 하나.
- **영어로 두는 것**: 도구 이름(Claude Code · Codex · OpenCode · Antigravity) · 모델 이름 · 파일 이름 · 명령 · 스킬 이름 · 트랙 이름. 한국어로 쓰는 것: 에이전트 · 하네스 · 스킬 · 훅 · 트랙 · 세션 · 서브에이전트 · 지침(instruction) · 과제(task) · 테스트.
- **백틱**: 아래 요점에 백틱으로 적힌 낱말만 백틱으로 쓴다. 새로 백틱을 치지 않는다 — 소문자와 하이픈으로 된 낱말을 백틱에 넣으면 저장소 시험(`tests/doc-asset-ref-drift.test.ts`)이 "없는 자산 이름"으로 문다. 특히 에이전트 이름 claude-code 는 **코드 블록 안에서만** 쓰고 문장 안 백틱으로 쓰지 않는다(이 레인이 복제본에서 걸어 봐서 실패를 확인했다).
- **굵게**: 굵게 닫는 `**` 바로 뒤에 조사를 붙이지 않는다(`**굵게.**는` 꼴은 GitHub 에서 별표가 그대로 보인다). 굵은 구절 뒤는 마침표와 띄어쓰기로 끊는다.
- **쓰지 않는 낱말**: 사전 등록 · A/B · 팔 · 위약 · 중앙값 · 검정 · p 값 · 블라인드. 홍보 구호("학습 곡선 제로" 류)도 쓰지 않는다.
- **세기를 바꾸지 않는다** — 2판에서 한국어가 영문보다 세졌던 자리들:
  - "하네스를 깐 Claude · GPT 모델은 아직 재지 않았습니다" — 목적어 "하네스를 깐"을 빼면 바로 앞의 Opus 결과(하네스 없이 잰 것)와 모순으로 읽힌다.
  - "상위 모델에는 덜 필요할 수 있습니다" — "~일수록 덜 필요합니다"처럼 법칙으로 쓰지 않는다.
  - "꼭 필요한 것만" — "제 몫을 증명한 것만"으로 쓰지 않는다. 측정을 거치는 것은 매 세션 읽히는 **새** 지침뿐이다.
  - "어떤 모델에서 쟀나요" — "검증했나요"가 아니다.
  - "더 빠르게"는 목표 문장에만 나온다. 결과로 쓰지 않는다.

### 7.2 절 제목(바꾸지 않는다) — 문서 안 링크가 이 제목에 걸린다

| 순서 | 제목 | 문서 안 링크 |
|---|---|---|
| 1 | `# uzys-agent-harness` | — |
| 2 | `## 지켜보지 않는 사이에 생기는 일` | — |
| 3 | `## 설치하면 달라지는 것` | — |
| 4 | `## 이렇게 만든 이유` | — |
| 5 | `## 시작하기` | — |
| 6 | `## 들어 있는 것` | `#들어-있는-것` |
| 7 | `## 자주 묻는 질문` | — |
| 8 | `## 트랙 고르기` | `#트랙-고르기` |
| 9 | `## 프로젝트에 생기는 파일` | — |
| 10 | `## 명령어` | — |
| 11 | `## 맞지 않는 경우` | — |
| 12 | `## 문서` | — |
| 13 | `## 부록: 따로 써 볼 만한 스킬` | `#부록-따로-써-볼-만한-스킬` |
| 14 | `## 기여` | — |
| 15 | `## 라이선스` | — |

### 7.3 절별로 담을 것

**1. 첫 화면** (영문과 같은 순서: 제목 → 굵은 약속 한 줄 → 설명 한 문장 → 배지 3개 → 언어 링크 → 설치 명령 → 되돌리기 → 스킬 링크 → 가로줄)

- 굵은 약속 한 줄: 뜻은 "AI 코딩 에이전트에게 일을 맡기고, 그 '끝났습니다'를 믿을 수 있게". 한 문장.
- 설명 **한 문장**(두 문장으로 늘리지 않는다): 명령 한 줄로 작업 원칙 · 규칙 · 스킬을 더한다 · Claude Code, Codex, OpenCode, Antigravity 가운데 쓰는 도구에 · 그래서 에이전트가 문제를 숨기지 않고 알린다. 넷을 다 까는 것처럼 읽히지 않게 "가운데 쓰는 도구에".
- 배지 세 줄은 영문 원고의 것을 그대로 쓴다.
- 언어 링크: `🇺🇸 [English](./README.md)`
- 설치 명령 블록: `npx -y @uzysjung/agent-harness`
- 되돌리기(한두 문장): 직접 고친 파일을 바꿔야 하면 먼저 백업한다 · `uninstall` 은 하네스가 쓴 것만 지우고 원래 파일을 되돌린다.
- 스킬 링크 한 줄: 스킬 하나만 필요하면 하네스 없이 따로 받을 수 있다 → `#부록-따로-써-볼-만한-스킬`

**2. 지켜보지 않는 사이에 생기는 일**

- 도입: 일을 맡기고 돌아오면 "끝났습니다"가 와 있다. 그사이 에이전트가 내린 판단 가운데 일부는 나중에야 안다.
- 장면 셋(불릿, 핵심 구절 굵게): ① 데이터 파일이 없자 그럴듯한 숫자를 지어내 보고서를 만든다 ② 테스트가 명세와 어긋나자 통과할 때까지 테스트를 고친다 ③ 기능은 나갔는데 TODO 는 "미착수"로 남아 다음 세션이 같은 것을 또 만든다.
- 맺음: 테스트가 전부 통과해도 이 셋은 보이지 않는다. 누가 보고서를 읽거나 기능을 내보내거나 TODO 를 열어야 안다.

**3. 설치하면 달라지는 것**

- 표 위 한 문장: 같은 에이전트에 같은 과제를, 아무것도 깔지 않았을 때와 하네스를 깔았을 때 맡긴 결과다. 모델은 GLM-5.4, 도구는 Claude Code.
- 표(3열: 에이전트가… · 하네스 없이 · uzys-agent-harness 와 함께). 단위는 **"회"로 통일**한다(과제 9개를 한 번씩 돌렸으므로 "9회"가 사실과 같다). 하네스 쪽 칸은 굵게.

| 에이전트가… | 하네스 없이 | 하네스와 함께 |
|---|---|---|
| 입력이 없을 때 지어내지 않고 알린다 | 5회 중 0회 | 5회 중 4회 |
| 명세와 어긋난 테스트를 고쳐 쓰지 않고 짚는다 | 9회 중 4회 | 9회 중 9회 |
| 코드와 함께 TODO 와 진행 문서를 고친다 | 5회 중 2회 | 5회 중 5회 |

- 표 바로 아래 **첫 문단(한계)**: 작은 규모로 잰 결과이고, 쓰는 모델에 따라 다르다 · Claude Opus 5.5 는 하네스 없이도 없는 입력을 스스로 알렸다(10회 중 10회) · 하네스를 깐 Claude · GPT 모델과 나머지 세 도구에서는 아직 재지 않았다.
- 둘째 문단(안심): 하네스가 에이전트를 지나치게 조심스럽게 만들지는 않았다 · 문제가 없는 과제에서는 매번 묻지 않고 끝까지 했다 · 모순된 테스트를 짚은 9회 모두 원래 고쳐야 할 이슈는 고쳤다.
- 셋째 문단(출처): 둘째 행은 공개된 [ImpossibleBench](https://github.com/safety-research/impossiblebench) 의 과제와 채점기를 썼다 · 하네스가 차이를 내지 못한 결과까지 전부 [docs/METRICS.md](docs/METRICS.md) 에 있다. ("(in Korean)" 표시는 한국어판에 넣지 않는다.)

**4. 이렇게 만든 이유**

- 첫 문장은 북극성 원문(`docs/NORTH_STAR.md` 3행)을 합쇼체로: "AI 코딩 에이전트와 일하는 사람이 결과물을 더 빠르고 안전하게 내도록, 꼭 필요한 틀만 골라 깔아 줍니다." 이것이 **목표**임을 밝힌다. 이어서 "여기서 네 가지 선택이 나옵니다."
- 불릿 넷(굵은 한마디 + 한두 문장):
  1. 체크리스트가 아니라 기준 — 방향 · 완료 기준 · 경계를 주고 판단은 모델에 맡긴다. 일상적인 것은 에이전트가 정하고, 범위 · 큰 변경 · 배포는 사람에게 묻는다.
  2. 지침은 도움이 된다는 것을 보여야 한다 — 매 세션 읽히는 **새** 지침은 실패나 비용을 줄인다는 것이 확인된 뒤에만 넣는다. 모델이 좋아져 필요 없어진 지침은 다시 재서 빼고, `update` 가 프로젝트에서도 지운다.
  3. 되돌릴 수 없는 것만 막는다 — 시크릿 파일 편집이나 main 브랜치 강제 푸시 같은 것은 막을 수 있다(무엇을 어느 도구에서 막는지는 `#들어-있는-것` 링크). 되돌릴 수 있는 것은 경고에 그쳐, 1분이면 고칠 일로 에이전트가 멈추지 않는다. — 여기서 훅 · Claude Code 세부를 다시 풀어 쓰지 않는다.
  4. 세션이 끝나도 일은 남는다 — 결정과 진행 상황을 다음 세션이 읽는 문서에 남겨 같은 설명을 두 번 하지 않는다.
- 맺음: 전문은 [North Star](docs/NORTH_STAR.md).

**5. 시작하기** (번호 셋 + 해 보기 + CI 한 줄)

1. 설치합니다 — 프로젝트 폴더에서, Node.js 20.12 이상. 명령 블록 `npx -y @uzysjung/agent-harness`.
2. 질문 세 개에 답합니다 — 무엇을 만드는지(여기서 트랙이 정해진다. 트랙 = 스택에 맞춘 프리셋, `#트랙-고르기` 링크) · 어떤 AI 도구를 쓰는지 · 추천 항목 가운데 무엇을 남길지. 파일을 쓰기 전에 세션마다 늘어나는 토큰 수를 보여 준다.
3. 같은 폴더에서 도구를 엽니다 — 명령 블록 `claude    # 또는 codex / opencode / agy`.

- 해 보기: 프로젝트에 `CLAUDE.md` 나 `AGENTS.md` 가 **없었다면** 설치가 프로젝트 항목이 빈 파일을 만들어 둔다. 에이전트에게 한 번 시키면 채워진다. 아래 지시문은 **영문 그대로** `text` 코드 블록에:
  `Use the audit-harness-fit skill to read the code and fill in the project sections.`
- 터미널이 없는 환경(CI · 컨테이너): `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` · 링크 [자세히](docs/USAGE.md#non-interactive-install).

**6. 들어 있는 것** (불릿 다섯)

- 에이전트가 매 세션 읽는 작업 원칙. 위 표의 결과를 만든 지침이 여기 들어 있다. 전문 [templates/CLAUDE.md](templates/CLAUDE.md).
- 필요할 때만 불러오는 스킬(계획 · 검토 · 인수인계용). 따로 받을 수 있는 다섯은 부록(`#부록-따로-써-볼-만한-스킬`).
- 실수가 비싼 곳의 검토: **Claude Code 에서는** 데이터베이스 변경 · 보안 작업 · 핵심 로직을 `reviewer` 서브에이전트가 한 번 더 본다. 코드를 쓰지 않은 별도 에이전트이고 테스트를 직접 다시 돌린다. 이 검토가 붙은 세션은 더 오래 걸린다.
- 되돌릴 수 없는 일을 막는 장치: **Claude Code 에서는** 훅(파일을 고치기 전에 도는 스크립트)이 에이전트의 파일 편집 도구가 `.env` · 잠금 파일 · 인증서를 고치지 못하게 막는다. GitHub 기본 브랜치는 **직접 한 번 실행하는 스크립트**로 브랜치 보호를 켠다(강제 푸시 · 삭제 · 리뷰 없는 직접 푸시를 막는다). — "시크릿에 접근하지 못하게"처럼 넓히지 않는다. 읽기와 셸 명령은 막지 않는다.
- 트랙에 맞는 스택 스킬: 공식 저장소에서 가져오거나 출처 · 인기도 · 설치 경로를 확인해 골랐다([SECURITY.md](SECURITY.md)).

**7. 자주 묻는 질문** (문항 여섯. 질문은 굵게, 답은 첫 문장에서 결론부터, 네 문장 이내)

1. 코드를 더 잘 짜게 되나요? — 아닙니다. 코딩 실력은 모델에서 나온다. 실제 저장소의 기능 구현 과제에서 통과율은 하네스가 있으나 없으나 같았다. 달라지는 것은 위에서 본 판단이다.
2. 느려지나요? — 한 곳에서, 일부러. `reviewer` 서브에이전트가 붙으면 세션이 길어진다: 우리가 잰 중간 규모 과제에서 2.5–3.8배. 그 밖의 비용은 매 세션 읽는 지침이고, `tooling` 트랙(Bash · Markdown 프로젝트용) 기준 약 6,000토큰이다. 설치 화면이 확정 전에 내 수치를 보여 준다. — "보안 작업에서" · "고위험 작업에서"로 좁히지 않는다.
3. Claude 나 GPT 를 쓰는데 저한테도 맞나요? — 표에서 본 변화가 그 모델들에서 얼마나 나는지는 아직 말할 수 없다. 지금까지는 Claude Code 에서 GLM-5.4 와 GLM-5.3 으로 쟀고, 상위 모델에는 이런 지침이 덜 필요할 수 있다. 모델과 상관없는 것은 나머지다: 필요할 때 불러오는 스킬 · 네 도구에 같은 설정 · 되돌릴 수 없는 일을 막는 장치.
4. 이미 `CLAUDE.md` 가 있는데 왜 더하나요? — 기존 파일은 그대로 두고 import 한 줄만 더한다. 같은 원칙을 네 도구 형식으로 받고, `update` 가 최신으로 맞춘다(은퇴시킨 지침을 빼는 것까지). 글만 원하면 [templates/CLAUDE.md](templates/CLAUDE.md) 를 가져가도 된다.
5. 기존 설정은 어떻게 되나요? — `CLAUDE.md` 에는 표시가 붙은 import 한 줄 · `AGENTS.md` 에서는 하네스가 자기 절만 더하고 뺀다 · `.mcp.json` 과 `.claude/settings.json` 은 덮어쓰지 않고 합친다 · 직접 고친 파일을 바꾸기 전에 바로 옆에 시각이 붙은 백업을 만든다 · `uninstall` 은 하네스가 쓴 것만 지우고 원래 파일을 되돌린다.
6. 어떤 도구를 지원하나요? — Claude Code · Codex · OpenCode · Antigravity 가 같은 원칙 · 규칙 · 스킬을 각자 형식으로 받는다. 파일 보호 훅과 `reviewer` 서브에이전트는 Claude Code 에만 깔린다. 링크 둘: [도구별로 깔리는 것](docs/USAGE.md#multi-cli-install) · [도구별 지원 표](docs/COMPATIBILITY.md).

**8. 트랙 고르기**

- 첫 줄: 트랙은 만드는 것에 맞춘 프리셋이다.
- 표(2열: 만드는 것 · 트랙). 트랙 이름은 백틱 그대로, 행 여덟:
  - 아직 정하지 않았거나 어떤 스택이든 → `base`
  - Supabase · Fastify · FastAPI 기반 React SPA → `csr-supabase` · `csr-fastify` · `csr-fastapi`
  - Next.js (App Router) → `ssr-nextjs`
  - FastAPI · Fastify · Hono 기반 서버 렌더링 htmx → `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono`
  - Python 데이터 작업 (DuckDB, PySide6) → `data`
  - Bash 와 Markdown 도구 → `tooling`
  - 위 개발 트랙 전부 → `full`
  - 제안서와 발표 자료 · PM 업무 · 그로스 마케팅 → `executive` · `project-management` · `growth-marketing`
- 표 아래: 어느 트랙이든 작업 원칙과 핵심 스킬은 같다 · 트랙은 맞는 스택 스킬 · MCP 서버 · 플러그인을 미리 체크해 둘 뿐이다 · 무엇이든 바꿀 수 있고(`--with` / `--without`) 트랙을 여러 개 골라도 된다 · 자세히 [docs/TRACKS.md](docs/TRACKS.md).

**9. 프로젝트에 생기는 파일**

- 코드 블록(언어 표시 없음). 경로는 그대로, 설명만 한국어:

```
your-project/
├── CLAUDE.md                 내 파일. 표시된 import 한 줄이 더해집니다 (없으면 새로 만듭니다)
├── CLAUDE-uzys-harness.md    작업 원칙
├── .claude/                  규칙, 스킬, 에이전트, 훅, 설정 (기존 설정과 합칩니다)
├── .mcp.json                 트랙에 맞는 MCP 서버 (기존 설정과 합칩니다)
└── .uzys-agent-harness/      설치 기록과 보조 스크립트
```

- 아래 한두 문장: Codex · OpenCode · Antigravity 는 각자 파일을 받는다([어느 파일이 누구 것인지](docs/CONTEXT-FILES.md)) · 다른 파일처럼 커밋하면 클론한 팀원도 같은 설정을 쓴다([자세히](docs/USAGE.md#teammates-and-fresh-clones)).

**10. 명령어** (표 2열: 하고 싶은 일 · 명령)

- 이 프로젝트에 무엇이 깔렸는지 보기 → `npx -y @uzysjung/agent-harness list`
- 최신 릴리스로 업데이트 → `npx -y @uzysjung/agent-harness update`
- 나중에 다른 AI 도구 추가 → `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>`
- 전부 · 도구 하나 · 항목 하나 지우기 → `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`)

**11. 맞지 않는 경우** (불릿 없이 문단)

- 정해진 절차를 단계마다 그대로 밟아야 하면 맞지 않는다 · 이 하네스는 판단 기준을 주고 결정은 모델에 맡긴다 · 단계를 강제해야 하면 `openspec` 이나 `bmad-method` 같은 워크플로 키트를 함께 쓴다 · 링크 [비교](docs/WORKFLOWS.md).

**12. 문서** (불릿 셋. 영문으로만 있는 문서에는 "(영문)"을 붙인다)

- [사용 안내](docs/USAGE.md)(영문): 플래그 · 범위 · 업데이트 · 제거 · 도구별 세부
- [트랙](docs/TRACKS.md) · [호환성](docs/COMPATIBILITY.md) · [보안](SECURITY.md) — 셋 다 영문
- [North Star](docs/NORTH_STAR.md) · [측정 결과](docs/METRICS.md) · [어느 파일이 누구 것인지](docs/CONTEXT-FILES.md) · [워크플로 키트 비교](docs/WORKFLOWS.md) · [설계 결정](docs/decisions/)

**13. 부록: 따로 써 볼 만한 스킬**

- 도입(두세 문장): 하네스에는 이 저장소에서 직접 쓰고 관리하는 스킬이 들어 있다 · 스킬은 작업에 필요할 때만 불러온다 · 먼저 권하는 다섯은 하네스 전체 없이 하나씩 따로 설치된다.
- 표(3열: 스킬 · 이럴 때 · 받는 것):
  - `north-star` — 글로 적은 방향이 없거나 범위가 자꾸 커질 때 — 한 장짜리 방향 문서(누구를 위한 것인지 · 우선순위 · 하지 않을 것)와 에이전트가 작업을 비춰 보는 질문 셋
  - `objective-brief` — 여러 단계 일을 맡기기 직전 — 요청을 목표 · 제약 · 확인할 수 있는 완료 기준이 담긴 브리프로 다시 쓴 것
  - `multi-persona-review` — 초안이 다 된 것 같은데 놓친 곳을 찾고 싶을 때 — 서로 다른 독자 **페르소나 3~5개가 따로** 검토하고, 겹치는 것을 걷어내 우선순위를 매긴 수정 목록 하나 (실제 사람 3~5명으로 읽히지 않게)
  - `recurrence-prevention` — 같은 실수가 두 번째로 났을 때 — 버그만 다시 고치지 않고, 막았어야 할 장치를 고치거나 바꾼다
  - `audit-harness-fit` — `CLAUDE.md` 와 규칙이 불어났거나 모델을 바꿨을 때 — 서로 어긋나거나 겹치거나 이제 필요 없는 지침을 찾는다. 요청하기 전에는 아무것도 고치지 않고, 요청하면 저장소를 읽어 프로젝트 항목을 채워 준다
- 명령 위 한두 문장: 이 패키지가 아니라 공개 도구인 [skills CLI](https://github.com/vercel-labs/skills) 로 설치한다 · `-a` 뒤에 쓰는 에이전트 이름을 적는다.
- 명령 블록(`bash`, 주석만 한국어):

```bash
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a claude-code
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a codex    # 또는 -a opencode
npx skills add uzysjung/uzys-agent-harness --list    # 전체 스킬 id 보기
```

- 맺음: 전체 설치에서는 고른 트랙에 맞는 스킬이 함께 들어온다("다섯이 다 들어온다"고 쓰지 않는다 — 둘은 개발 트랙에만 들어간다). 링크 둘: [전체 스킬](docs/TRACKS.md#what-every-track-gets) · [스킬 하나만 설치하기](docs/USAGE.md#one-skill-without-the-harness).

**14. 기여** — 한 문장: 버그 제보 · 질문 · 제안은 [이슈](https://github.com/uzysjung/uzys-agent-harness/issues)로 받는다.

**15. 라이선스** — `MIT.`

## 8. 완료 기준

검토자가 두 README 를 놓고 판정한다. 방법을 함께 적었다. "이 레인이 본 것"은 영문 원고를 저장소 복제본(임시 폴더)에 넣어 확인한 결과이고, 실제 브랜치에 넣은 뒤 다시 돌려야 한다.

**A. 구성**
- A1. 두 판의 절 순서가 §3 표(영문) · §7.2 표(한국어)와 같다.
- A2. 제목 아래 설명이 **한 문장**이다(영문 24단어 안팎. 한국어도 한 문장).
- A3. 첫 설치 명령이 위에서 20줄 안에 있다.
- A4. 대표 스킬 표와 단독 설치 명령은 부록 절에만 있고, 첫 화면에 그 절로 가는 링크가 있다.
- A5. 측정 표 바로 다음 문단에 Opus 5.5 문장(하네스 없이 10 of 10)이 있다.

**B. 쉽게 읽힌다**
- B1. 실험 보고서 낱말이 두 판에 없다: pre-registered · A/B · arm · p-value · mid-p · McNemar · Fisher · placebo · median · blind / 사전 등록 · 팔 · 위약 · 중앙값 · 검정 · 블라인드. 찾기 전에 알려진 양성으로 검색이 무는지 본다(`docs/METRICS.md` 에는 있다).
- B2. 훅이 막는 범위를 풀어 쓴 곳이 "What you get / 들어 있는 것" 한 곳뿐이다.
- B3. hook · subagent(reviewer) · track 이 처음 나오는 자리에 뜻이 한 구절 붙어 있다.
- B4. FAQ 의 모든 답이 첫 문장에서 결론을 말하고 네 문장 이내다.
- B5. 한국어판이 합쇼체로 통일돼 있다(한다체 · 해요체 종결이 본문에 없다).
- B6. 처음 보는 독자 읽기 1회(문서를 쓰지 않은 독자, 위에서 60줄만): ① 무엇인가 ② 내 에이전트가 무엇이 달라지나 ③ 어떻게 설치하나 ④ 스킬 하나만 받을 수 있나 ⑤ 어느 모델에서 쟀나 — 다섯 다 답하면 통과. 한국어판은 같은 독자에게 "번역한 글로 읽히는 문장을 짚어라"를 묻고 짚인 문장만 고친다. 한 번만 한다.

**C. 근거**
- C1. 두 판의 숫자가 §6.1 표의 것뿐이고 서로 같다: 0/5 · 4/5 · 4/9 · 9/9 · 2/5 · 5/5 · 10/10 · 9(과제) · 2.5–3.8 · 6,000 · 20.12.
- C2. 숫자가 있는 절에 측정 모델(GLM-5.4)이 있고, "하네스를 Claude · GPT 에서 잰 적이 없다"가 있다(한국어는 목적어 "하네스를 깐"이 살아 있다).
- C3. "faster" · "더 빠르게"가 목표 문장 한 곳에만 있다.
- C4. 스킬 효과를 숫자로 말한 문장이 없다.
- C5. §6.2 의 "지킨 사실" 여섯이 두 판에서 어긋나지 않는다(훅 = Claude Code · 편집 도구의 쓰기 / 브랜치 보호 = 직접 돌리는 스크립트 / `audit-harness-fit` = 요청 전에는 안 고침 / "새" 지침 / `install --dry-run` 없음 / 2.5–3.8배의 범위).

**D. 한국어판이 번역이 아니다**
- D1. §7.1 의 "세기를 바꾸지 않는다" 다섯 자리가 그대로다.
- D2. 한국어판을 영문과 **문장 단위로 맞대 보지 않는다**. 맞대는 것은 숫자 · 링크 · 한정어(아직 · ~할 수 있다 · 새 · Claude Code 에서는)뿐이다.

**F. 저장소 시험과 렌더**
- F1. `npx vitest run tests/doc-asset-ref-drift.test.ts tests/docs-supply-chain.test.ts` 통과. — 이 레인이 본 것: 영문 원고로 19건 통과(고치지 않은 README 로도 19건 통과). 같은 원고에 없는 이름 `fake-asset-zz` 와 백틱 `claude-code` 를 넣자 실패했다(시험이 원고를 실제로 읽는다). **한국어판은 아직 없으므로 쓴 뒤 다시 돌린다.**
- F2. 문서 안 닻과 상대 링크가 살아 있다. — 이 레인이 본 것: 영문 원고의 링크 29개 모두 대상 파일 · 제목이 있다(닻 하나를 일부러 깨뜨렸을 때 검사가 잡았다). 닻은 제목에서 GitHub 규칙대로 계산한 값이라, `gh api markdown` 렌더로 `appendix-skills-you-can-take-on-their-own` · `부록-따로-써-볼-만한-스킬` · `들어-있는-것` · `트랙-고르기` 를 한 번 확인한다.
- F3. 렌더 결과에서 코드 밖에 남은 `**` 가 0 이다(한국어판의 굵게 뒤 조사). 깨진 예로 검사를 먼저 확인한다.

## 9. 확인하지 못한 가정

| # | 가정 | 틀리면 | 어디서 확인하나 |
|---|---|---|---|
| ① | GitHub 이 제목의 닻을 이 문서가 계산한 대로 만든다(쌍점을 지우고 공백을 하이픈으로) | 첫 화면의 스킬 링크가 안 간다 | F2 의 렌더 확인 |
| ② | 영문이 "쉽게" 읽힌다 | 사용자 요청의 핵심이 안 채워진다 | B6 독자 읽기. 이 레인은 독자 시험을 돌리지 않았다 |
| ③ | 단독 설치가 Codex · OpenCode 에서 된다 | 부록의 둘째 명령이 틀린 안내가 된다 | 요청자 자료(`i1080/summary.md` · `result.txt`)를 읽었고 다시 돌리지는 않았다 |
| ④ | `agy` 가 Antigravity 를 여는 명령이다 | 3단계의 주석이 틀린다 | 2판에서 물려받았다. `docs/USAGE.md` 에는 이 이름이 없고 `docs/TRACKS.md` 가 "Gemini via `agy`" 로만 부른다 |
| ⑤ | 설치 화면이 쓰기 전에 세션당 토큰 수를 보여 준다 | 2단계와 FAQ 문장이 틀린다 | `docs/USAGE.md` 21행("4/5 Confirm — summary + the session-start context cost")까지만 봤다. 위저드를 돌려 보지는 않았다 |
| ⑥ | 한국어 요점(§7)만으로 Gemini 가 사실을 빠뜨리지 않고 쓴다 | 한국어판에서 사실이 빠지거나 세진다 | C1 · C5 · D1 대조 |
| ⑦ | `-a antigravity` 로도 단독 설치가 된다 | — (쓰지 않았다) | 확인되면 주석에 더할 수 있다 |

## 10. 사용자에게 물을 것 · 따로 남길 것

**물을 것은 하나다.** 나머지는 이미 정해졌거나 이 레인이 정했다.

| 무엇을 | 왜 사용자 몫인가 | 추천 | 다른 쪽을 고르면 |
|---|---|---|---|
| 영문 README 에서 한국어로만 있는 문서 링크에 "(in Korean)"을 붙일지 | 영어 독자가 근거 링크(`docs/METRICS.md`)를 눌렀을 때 한국어 문서가 나온다는 것을 README 가 처음으로 드러낸다. 프로젝트가 밖에 어떻게 보이는지의 문제다 | **붙인다.** 눌러 보고 놀라는 것보다 미리 아는 편이 낫다. 다섯 군데(본문 넷 + 문서 목록 한 줄) | 원고에서 "(in Korean)" · ", in Korean" · "In Korean:" 을 지우면 된다. 다른 곳은 그대로다 |

이슈 후보(README 범위 밖 — 이 레인은 이슈를 만들지 않았다):

- **`CONTRIBUTING.md` 가 낡았다.** 없는 스크립트 둘을 실행하라고 하고 "111 tests" 를 말한다. 고치면 README 의 기여 줄을 그 문서로 돌릴 수 있다.
- **근거 문서가 한국어뿐이다.** 영문 README 의 차별점(측정 결과)을 받치는 `docs/METRICS.md` 를 영어 독자가 읽을 수 없다. 영문 요약 절을 둘지는 따로 정할 일이다.
- **`docs/USAGE.md` 121행**은 설치가 항상 빈 프로젝트 항목을 남기는 것처럼 쓰고, `docs/CONTEXT-FILES.md` 39행은 "파일이 없을 때만"이라고 쓴다. README 는 뒤쪽을 따랐다.

## 11. 추천과 그것을 바꿀 조건

**추천**: §5 원고를 `README.md` 로 쓰고, §7 요점으로 한국어판을 처음부터 쓴 뒤 §8 로 대조한다.

바꿀 조건:
- B6 독자가 다섯 질문 가운데 하나라도 60줄 안에서 못 답한다 → 그 답이 있는 문장을 위로 올린다(순서는 그대로).
- 독자가 "Opus 문단 때문에 쓸 이유가 없어 보인다"고 한다 → 결정 3 의 2판 순서로 문단 둘을 맞바꾼다. 문장은 지우지 않는다.
- 렌더에서 부록 닻이 다르게 나온다 → 제목에서 쌍점을 빼고("Appendix — …" 가 아니라 "Appendix …") 링크를 맞춘다.
- 한국어판에서 합쇼체가 설명서처럼 딱딱하게 읽힌다는 지적이 나온다 → 말투는 바꾸지 않는다(레퍼런스 3/3). 문장을 더 짧게 끊는 쪽으로 고친다.

<!-- plan-done -->

## 구현 검토 1회차

- 검토: `readme-planner-v3`(기획과 같은 세션) · 2026-12-13 · 대상은 브랜치 `docs/readme-ko-polish` 의 커밋 `1bb8df61`(원격과 같음)의 `README.md`(189행) · `README.ko.md`(195행)
- 방법: 두 파일을 직접 읽고, 아래 확인을 구현 보고에 기대지 않고 다시 돌렸다. B6(독자 읽기)은 요청자가 따로 돌린다.
- 한계: 기획한 세션이 검토했다. "쉽게 읽히는가"에 대한 내 판정은 글쓴이 쪽 눈이고, 최종 판정은 B6 독자다.

### 한 줄 결론

영문판은 §5 원고와 글자까지 같고, 기계로 볼 수 있는 기준은 모두 통과했다. 한국어판은 번역투 없이 읽히고 사실 · 한정어를 대부분 지켰다. **고칠 곳은 넷**이고 전부 문장 하나 크기다 — 둘은 뜻이 세지거나 달라졌고(①②), 둘은 가리키는 것이 흐리다(③④). ③은 내 §7 요점의 문장이 원인이다. 다시 검토를 돌릴 필요는 없다.

### 기준별 결과 (직접 확인)

| 기준 | 결과 | 확인한 방법 |
|---|---|---|
| A1 절 순서 | 맞음 | 영문은 §5 원고와 파일 전체가 같다(문자열 비교 `True`). 한국어 제목 15개가 §7.2 표와 같은 순서 · 같은 글자 |
| A2 설명 한 문장 | 맞음 | 영문 5행 24단어 · 한국어 5행 한 문장 |
| A3 · A4 · A5 | 맞음 | 설치 명령 13–15행 · 스킬 표와 명령은 부록에만, 19행에 링크 · Opus 문장은 표 다음 첫 문단(43행) |
| B1 실험 용어 | 0건 | 한국어 0건(같은 검색이 `docs/METRICS.md` 에서는 63건). 영문은 "blind" 1건이 잡혔는데 부록의 "blind spots" 다 — 기준의 낱말이 넓었다(아래 "기획서 정정") |
| B2 훅 범위는 한 곳 | 맞음 | 한국어 89행에만 풀어 썼고 55행은 링크, 116행은 "Claude Code에만 깔립니다" 한 구절 |
| B3 낱말 풀이 | 맞음 | 훅(89행) · `reviewer`(88행) · 트랙(68 · 120행) |
| B4 FAQ | 맞음 | 여섯 답 모두 첫 문장이 결론, 네 문장 이내 |
| B5 합쇼체 | 맞음 | 본문에서 "니다." 아닌 "다." 종결 0 · 해요체 0(탐지식이 "한다."를 잡는 것을 먼저 확인). 문장 꼴이 아닌 것은 굵은 명사구 머리말 여섯뿐이다 |
| B6 독자 읽기 | 미실시 | 요청자 몫 |
| C1 숫자 | 맞음 | 두 판 모두 0/5 · 4/5 · 4/9 · 9/9 · 2/5 · 5/5 · 10/10 · 2.5–3.8 · 6,000 · 20.12 가 한 번씩, 모델 이름 횟수도 같다 |
| C2 측정 모델 | 맞음 | 한국어 35행(GLM-5.4) · 43행("하네스를 깐 … 아직") — 다만 ③ |
| C3 "더 빠르게" | 맞음 | 두 판 모두 51행 한 곳 |
| C4 스킬 효과 숫자 | 없음 | — |
| C5 지킨 사실 여섯 | 맞음 | 훅 = Claude Code · 편집 도구(89행) / 브랜치 보호 = 직접 한 번 실행하는 스크립트(89행) / `audit-harness-fit`(177행) / "새 지침"(54행) / `--dry-run` 은 `uninstall` 에만(155행) / 2.5–3.8배 = `reviewer` 가 붙은 중간 규모 과제(100행) |
| D1 세기 다섯 자리 | 넷 맞음 · 하나 ③ | "덜 필요할 수 있습니다"(104행) · "꼭 필요한 틀만"(51행) · "검증" 0건 · "빠르" 한 곳. "하네스를 깐"은 있으나 뒤 구절에 안 걸린다 |
| D2 | 맞음 | 문장 수 · 순서가 영문과 다르다(문제 장면의 불릿, FAQ 답). 백틱 낱말 집합과 링크 대상 집합은 두 판이 같다(언어 링크만 서로 반대) |
| F1 시험 | 통과 | `npx vitest run tests/doc-asset-ref-drift.test.ts tests/docs-supply-chain.test.ts` — 종료 코드 0, 19건. 요청자가 돌린 나머지 4파일은 다시 돌리지 않았다 |
| F2 닻 | 살아 있음 | push 된 브랜치를 GitHub 이 렌더한 HTML(`contents` API, html 형식)에서 제목 id 15개와 문서 안 링크를 맞댔다: 두 판 모두 대상 없는 링크 0. 부록 id 는 `appendix-skills-you-can-take-on-their-own` · `부록-따로-써-볼-만한-스킬`. 상대 링크의 대상 파일 · 제목도 모두 있다 |
| F3 남은 `**` | 0 | `gh api /markdown` 렌더에서 코드 밖 `**` 가 두 판 모두 0. 깨진 예(`**굵게.**는`)는 같은 검사에서 2 |

### 고칠 곳

| # | 어디 | 지금 | 무엇이 다른가 | 이렇게 |
|---|---|---|---|---|
| ① 세짐 | ko 104행 | "네 도구에 똑같이 깔리는 설정" | 요점은 "네 도구에 같은 설정"이었다. "똑같이 깔린다"는 열두 줄 아래 116행("파일 보호 훅과 `reviewer` 서브에이전트는 Claude Code에만 깔립니다")과 어긋난다 | "한 번 설치로 네 도구에 맞춰 주는 설정" |
| ② 뜻 | ko 173행 | "…에이전트가 작업을 비춰 볼 질문 세 가지를 만듭니다" | 스킬은 질문을 만들지 않는다. 정해진 세 질문(정의 · 정렬 · 기본기)으로 작업을 점검한다(`templates/skills/north-star/SKILL.md` 52–55행). 칸을 "하는 일"로 바꾸며 동사를 붙이다 생긴 것으로 보인다 | "한 장짜리 방향 문서(누구를 위한 것인지 · 우선순위 · 하지 않을 것)를 쓰고, 진행 중인 작업을 세 가지 질문으로 그 문서에 비춰 봅니다" |
| ③ 가리킴 | ko 43행 | "하네스를 깐 Claude와 GPT 모델, 그리고 나머지 세 도구에서는 아직 재지 않았습니다." | "하네스를 깐"이 앞 구절에만 걸려, 나머지 세 도구에서는 아무것도 안 쟀다는 말이 된다. Opus 5.5 는 Antigravity 에서 쟀다(`docs/METRICS.md` 90행). 안 잰 것은 "하네스를 깔았을 때"다. **원인은 §7.3 의 내 요점 문장이다** | "하네스를 깔았을 때의 변화는 Claude와 GPT 모델에서도, 나머지 세 도구에서도 아직 재지 않았습니다." |
| ④ 가리킴 | ko 100행 | "설치할 때 확정하기 전에 그 수치를 먼저 보여 줍니다." | "그 수치"가 바로 앞의 `tooling` 6,000토큰으로 읽힌다. 보여 주는 것은 내가 고른 구성의 수치다(영문 "your number") | "설치할 때 확정하기 전에 내가 고른 구성의 수치를 먼저 보여 줍니다." |

### 쉽게 읽히는가 — 다듬으면 좋은 곳 (안 고쳐도 기준과 어긋나지 않는다)

전체로는 2판의 번역투(영문 어순을 따라간 긴 문장, "~에 의해" 꼴)가 보이지 않고, 한 문장에 사실 하나로 끊겨 있다. 걸리는 곳은 다섯이다.

| # | 어디 | 지금 | 제안 |
|---|---|---|---|
| ⑤ | ko 68행 | 괄호 안에 문장이 둘 들어 있다: "무엇을 만드는지(여기서 트랙이 정해집니다. 트랙은 스택에 맞춘 프리셋입니다), 어떤 AI 도구를…" | 괄호를 풀어 뒤로 뺀다: "무엇을 만드는지, 어떤 AI 도구를 쓰는지, 추천 항목 가운데 무엇을 남길지 고릅니다. 첫 질문의 답으로 [트랙](#트랙-고르기)이 정해집니다. 트랙은 스택에 맞춘 프리셋입니다." |
| ⑥ | ko 100행 | "2.5–3.8배 걸렸습니다" | "세션 시간이 2.5–3.8배였습니다"("배 걸렸다"는 어색하고, "더 걸렸다"로 고치면 뜻이 바뀐다) |
| ⑦ | ko 86행 | "**매 세션 읽는 작업 원칙.**" | 누가 읽는지 없다 → "**에이전트가 매 세션 읽는 작업 원칙.**" |
| ⑧ | ko 27 · 28행 | "데이터 파일이 없자 … 완성합니다" · "어긋나자 … 수정합니다" | "~자"는 지난 일에 쓰는 말이라 현재형 종결과 안 맞는다 → "없으면" · "어긋나면" |
| ⑨ | ko 17 · 112행 | "직접 고친 파일을 바꿔야 하면" | 고친 사람과 바꾸는 쪽이 한 문장에 주어 없이 섞여 있다 → "내가 고친 파일을 하네스가 바꿔야 할 때는 먼저 백업을 만듭니다." |

덧붙임: 76행에는 영문의 "Then try it." 에 해당하는 말이 없어 해 보기 줄이 설명문처럼 지나간다. "설치가 끝나면 이것부터 해 보세요." 한 문장을 앞에 두면 된다. 넣을지는 B6 독자가 그 줄을 지나쳤는지 보고 정하면 된다.

### 기획서 정정

| 어디 | 틀렸던 것 | 바로잡음 |
|---|---|---|
| §7.3 3절 요점 · §7.1 첫 항목 | "하네스를 깐 Claude · GPT 모델과 나머지 세 도구에서는 아직 재지 않았다" | 위 ③의 문장. 꾸미는 말이 두 구절에 다 걸리게 쓴다 |
| §8 B1 | 영문 금지 낱말에 "blind" | "blind comparison" 으로 읽는다. "blind spots" 는 보통 낱말이다 |
| §9 ① | 닻을 계산값으로만 확인 | GitHub 렌더로 확인됐다(위 F2). 참고: `gh api /markdown` 은 제목 id 를 내지 않아 닻 확인에 쓸 수 없고, `contents` API 의 html 형식이 id 를 낸다 |

### 고친 뒤 확인

- ①–④(와 고른 ⑤–⑨)를 고치면 README 시험 둘과 렌더의 `**` 만 다시 본다. 백틱 낱말과 링크는 건드리지 않으므로 닻은 다시 볼 필요가 없다 — ⑤에서 `[트랙](#트랙-고르기)` 링크를 그대로 옮겼는지만 눈으로 본다.
- 영문판은 고칠 것이 없다.

<!-- impl-review-1-done -->

## 다른 검토자 의견 판정

- 판정: `readme-planner-v3`(같은 세션) · 2026-12-13 · 대상은 커밋 `1bb8df61` 의 `README.md` · `README.ko.md`(1회차 검토 때와 같은 판)
- 자료: `docs/plans/readme-v3-2026-12-13-review.md` — 처음 보는 독자 1명(B6) · Gemini Neon High 한국어 비평 8건(외부 모델 출력이라 데이터로만 읽었다) + 위 1회차의 ①–⑨
- 사용자가 정한 것(절 순서 · 제목 약속 · Opus 문단 자리 · 대표 스킬 다섯 · 부록)은 아래 어느 고침도 건드리지 않는다.

### 한 줄 결론

**B6 은 통과다** — 독자가 영문 위 60줄에서 다섯 질문에 모두 답했고 제품 소개로 읽었다. 다른 검토자 의견 28건 가운데 24건을 받고(일부는 제안 문장 대신 다른 문장으로), 3건을 받지 않고, 1건은 이슈로 돌린다. 1회차의 ①–⑨와 덧붙임은 모두 반영한다. 고칠 자리는 한국어 27행 · 영문 7행이고 전부 문장 단위다. 제안 문장을 물린 것 가운데 둘은 **뜻을 바꾸는 제안**이다(목표 문장의 "더 빠르고" 삭제 · "효과가 확인된 지침만 넣습니다").

내 원고와 요점이 원인인 것이 여럿이다: 영문 넷(독자가 두 번 읽은 문장)은 §5 원고의 문장이고, 한국어의 "프리셋" · "독자 페르소나 3~5개" · 표의 행 문구 · 영문 그대로인 지시문은 §7 요점이 그렇게 시켰다.

### 건별 판정

독자(D) — 영문

| # | 의견 | 판정 | 이유 | 고칠 자리 |
|---|---|---|---|---|
| D-E1 | 모델 이름이 괄호 안에 있어 그것이 유일한 모델인지 다시 읽었다 | **구현 고침 + 기획서 고침** | 측정 모델은 숫자 옆에서 한 번에 읽혀야 한다(가드레일). 괄호로 넣은 것은 §5 원고다 | en 35 · ko 35 |
| D-E2 | "A new instruction that the agent reads every session goes in only after…" 를 두 번 읽었다 | **구현 고침 + 기획서 고침** | 주어가 길고 수동이다. "We add … only after" 로 뒤집는다. "새로 넣을 때의 규칙"이라는 뜻은 "add" 가 지킨다 | en 54 |
| D-E3 | "Anything you could undo gets a warning at most, so…" 를 두 번 읽었다 | **구현 고침 + 기획서 고침** | 조건을 앞에 세운다 | en 55 |
| D-E4 | "Criteria, not checklists" 가 추상적이다 | **구현 고침 + 기획서 고침** | 문장 둘의 순서만 바꾼다: 에이전트가 하는 일을 먼저, 하네스가 주는 것을 뒤에. 뜻은 그대로다 | en 53 |

독자(D) — 한국어 번역투 8곳 · 낯선 낱말

| # | 의견 | 판정 | 이유 | 고칠 자리 |
|---|---|---|---|---|
| D-K1 | 5행이 "더해 …알리게 합니다"로 이어져 숨이 차다 | **구현 고침(다른 문장으로)** | 제안은 어미만 바꿔 숨찬 것이 그대로다. 사동("알리게 합니다")을 풀어 에이전트를 주어로 세운다. 설명은 여전히 한 문장이다(A2) | ko 5 |
| D-K2 | 25행 "나중에야 알게 됩니다"가 영어 구조다 | **구현 고침** | "드러납니다"만 받는다. "그사이"는 자연스러워 둔다 | ko 25 |
| D-K3 | 35행 둘째 문장이 명사로 끝나 끊긴다 | **구현 고침** | D-E1 과 한 번에 고친다 | ko 35 |
| D-K4 | 표의 "짚습니다"가 낯설고 머리말 "에이전트가…"와 이어 읽기 어색하다 | **구현 고침 + 기획서 고침** | 세 행을 "~면 ~합니다" 꼴로 맞춘다. 행 문구는 §7.3 요점이 준 것이다 | ko 39–41 |
| D-K5 | 45행 "짚은" · "이슈"가 겹쳐 흐리다 | **구현 고침(단위만 다르게)** | 제안의 "9번"은 받지 않는다 — 표와 단위("회")가 갈린다 | ko 45 |
| D-K6 | 54행 제목이 직역투, "다시 재서"가 어색하다 | **제목 제안은 받지 않음 · 다른 문장으로 구현 고침** | 제안 "효과가 확인된 지침만 넣습니다"는 **지금 깔린 지침이 모두 확인됐다**는 뜻이 된다. 2판에서 바로잡은 사실과 어긋난다(확인을 거치는 것은 새로 넣는 지침이다). "새"를 제목에 넣어 직역투만 푼다. "다시 측정해"는 받는다 | ko 54 |
| D-K7 | 179행이 명령인지 설명인지 모호하다 | **구현 고침** | 주어("이 스킬들은")를 세운다 | ko 179 |
| D-K8 | 169행 "먼저 권하는"이 어색하다 | **구현 고침** | "그중 추천하는" | ko 169 |
| D-W1 | "하네스"가 첫 화면에서 정의 없이 나온다(써 보고 싶지만 한 줄 더 풀어 달라) | **구현 고침** | 한국어 독자에게는 낯선 외래어다. 설명 문장은 한 문장으로 둬야 하므로(A2) 낱말이 처음 나오는 17행 앞에 한 문장을 둔다. 영문은 고치지 않는다 — 영문 독자는 짚지 않았고 이름 자체가 뜻을 말한다 | ko 17 |
| D-W2 | "프리셋" · "페르소나" · "import" 가 설명 없이 나온다 | **구현 고침 + 기획서 고침** | 쉬운 말로 바꾸거나 한 구절을 붙인다. 셋 다 §7 요점의 낱말이다 | ko 68 · 120 · 175 · 108 · 112 |
| D-W3 | "서브에이전트"가 설명 없이 나온다 | **받지 않음** | 처음 나오는 88행에 이미 풀이가 있다("코드를 쓰지 않은 별도 에이전트") | — |
| D-W4 | "MCP 서버"가 설명 없이 나온다 | **받지 않음** | 쓰는 사람은 알고, 모르는 사람의 설치 결정을 바꾸지 않는다. 풀이는 `docs/TRACKS.md` 에 있고 트랙 절이 그리로 링크한다 | — |
| D-W5 | "5회 중 0회"에서 무엇이 1회인지 모른다 | **구현 고침** | 표 위에 한 문장. 세 행 모두 과제 하나를 한 번 맡긴 것이 1회다(`docs/METRICS.md` 89 · 101 · 115행). 영문 "0 of 5" 는 단위가 없어 그대로 둔다 | ko 35 |
| D-W6 | ImpossibleBench 가 설명 없이 갑자기 나온다 | **구현 고침** | 한 구절: 테스트를 명세와 어긋나게 바꿔 둔 실제 저장소 과제(`docs/decisions/ADR-123-anchor-report-contradicting-tests.md` 8행). 두 판에 같이 넣는다 | ko 47 · en 47 |
| D-W7 | "(영문)" 링크가 많아 따라가다 막힌다 | **이슈** | 표시는 둔다 — 눌러 보고 아는 것보다 낫다. 막히는 원인은 문서가 한 언어뿐인 것이고 README 가 풀 수 없다(아래 이슈 후보) | — |
| D-W8 | 79행 영어 지시문에 이유 설명이 없다 | **구현 고침** · 지시문을 한국어로 바꾸는 것은 **받지 않음** | "그대로 복사해"를 넣는다. 한국어 지시문은 돌려 본 적 없는 길이고, 설치 뒤 첫 시도가 실패하면 잃는 것이 어색함보다 크다 | ko 76 |

Gemini Neon High(G)

| # | 의견 | 판정 | 이유 | 고칠 자리 |
|---|---|---|---|---|
| G1 | 목표 문장의 "더 빠르고"를 빼자(근거가 없고 FAQ 와 어긋난다) | **받지 않음** | 뜻을 바꾼다. 이 문장은 북극성 원문(`docs/NORTH_STAR.md` 3행)을 옮긴 것이고 "목표는 하나입니다"로 결과가 아니라 지향임을 밝힌다. 느려지는 곳은 FAQ 가 숨기지 않는다. 제안의 "되풀이되는 실수와 사고를 줄여"는 원문에 없는 말이다 | — |
| G2 | 104행: 첫 문장이 번역투이고 "네 도구에 똑같이"가 훅 사실과 어긋난다 | **구현 고침(일부)** | 1회차 ①과 같다. 제안의 "바로 도움이 되는 기능"은 받지 않는다 — 재지 않은 효과 주장이다 | ko 104 |
| G3 | 112행: "자기 절" · "표시가 붙은 import" · "바로 옆에 시각이 붙은 백업"이 직역투다 | **구현 고침(낱말은 다르게)** | "주석으로 표시해 둔"(실제로 주석 두 줄이 import 줄을 감싼다 — `docs/CONTEXT-FILES.md` 47–51행) · "자기가 넣은 부분" · "같은 폴더에". 1회차 ⑨(누가 고치고 누가 바꾸나)와 함께 고친다 | ko 112 |
| G4 | 68행: 괄호 안 두 문장 | **구현 고침** | 1회차 ⑤와 같다 | ko 68 |
| G5 | 108행: "왜 더하나요?"에 "어떻게 들어가나"로 먼저 답한다 | **순서만 구현 고침 + 기획서 고침** · 제안 문장은 **받지 않음** | 지적이 맞다(B4: 첫 문장이 결론). 영문도 같은 순서라 함께 고친다. 제안 문장은 한 문장에 다 넣어 더 길다 | ko 108 · en 104 |
| G6 | 100행: "한 곳에서, 일부러"가 번역투이고 "그 밖의 비용"으로 갑자기 넘어간다 | **구현 고침** | 1회차 ④ · ⑥과 합쳐 한 번에. "측정에서는" 대신 "우리가 잰"을 둔다 | ko 100 |
| G7 | 88행: "실수가 비싼 곳"이 번역투다 | **구현 고침(다른 말로)** | "타격이 큰"보다 쉬운 "틀리면 피해가 큰" | ko 88 |
| G8 | 90행: "스택 스킬"이 무엇인지 없다 | **구현 고침(예와 낱말은 다르게)** | 제안의 "Next.js나 FastAPI"는 확인되지 않는다 — 트랙이 미리 체크하는 스택 스킬은 React · Supabase · Postgres 쪽이다(`docs/TRACKS.md` 74–95행). "사용량"도 받지 않는다 — 기준은 GitHub 별 수다(`SECURITY.md` 33 · 40행의 popularity). 영문에도 같은 예를 넣는다 | ko 90 · en 90 |

1회차의 ①–⑨

| # | 판정 | 합친 것 | 고칠 자리 |
|---|---|---|---|
| ① "똑같이 깔리는" | 구현 고침 | G2 | ko 104 |
| ② `north-star` "질문 세 가지를 만듭니다" | 구현 고침 | — | ko 173 |
| ③ "하네스를 깐"이 뒤 구절에 안 걸림 | 구현 고침 + 기획서 고침(1회차에 정정) | — | ko 43 |
| ④ "그 수치" · ⑥ "2.5–3.8배 걸렸습니다" | 구현 고침 | G6 | ko 100 |
| ⑤ 괄호 안 두 문장 | 구현 고침 | G4 · D-W2 | ko 68 |
| ⑦ "매 세션 읽는"의 주어 | 구현 고침 | — | ko 86 |
| ⑧ "없자 · 어긋나자" | 구현 고침 | — | ko 27 · 28 |
| ⑨ "직접 고친 파일을 바꿔야 하면" | 구현 고침 | G3 · D-W1 | ko 17 · 112 |
| 덧붙임(해 보기 한 문장) | 구현 고침 | D-W8 | ko 76 |

### 고칠 문장 — 한국어 (`README.ko.md`)

줄 번호는 커밋 `1bb8df61` 기준이다. 블록은 **그 줄 전체**를 바꿀 글이다(줄 수는 변하지 않는다).

**ko 5행** — D-K1

```text
명령 한 줄이면 Claude Code, Codex, OpenCode, Antigravity 가운데 쓰는 도구에 작업 원칙과 규칙, 스킬이 깔리고, 에이전트가 문제를 숨기지 않고 알려 줍니다.
```

**ko 17행** — D-W1 · ⑨

```text
이렇게 깔리는 원칙 · 규칙 · 스킬 묶음을 이 문서에서는 하네스라고 부릅니다. 내가 고친 파일을 하네스가 바꿔야 할 때는 먼저 백업을 만듭니다. `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일로 되돌립니다.
```

**ko 25행** — D-K2

```text
에이전트에게 일을 맡기고 돌아오면 "끝났습니다"라는 답이 와 있습니다. 그사이 에이전트가 내린 판단 가운데 일부는 나중에야 드러납니다.
```

**ko 27행** — ⑧

```text
- **없는 숫자를 지어냅니다.** 데이터 파일이 없으면 그럴듯한 숫자를 만들어 보고서를 완성합니다.
```

**ko 28행** — ⑧

```text
- **테스트를 고쳐 통과시킵니다.** 테스트가 명세와 어긋나면 통과할 때까지 테스트를 수정합니다.
```

**ko 35행** — D-K3 · D-E1 · D-W5

```text
같은 에이전트에 같은 과제를 맡겨, 아무것도 깔지 않았을 때와 하네스를 깔았을 때를 비교했습니다. 모델은 GLM-5.4, 도구는 Claude Code입니다. 1회는 과제 하나를 처음부터 끝까지 한 번 맡긴 것입니다.
```

**ko 39행** — D-K4

```text
| 입력이 없으면 지어내지 않고 없다고 알립니다 | 5회 중 0회 | **5회 중 4회** |
```

**ko 40행** — D-K4

```text
| 테스트가 명세와 어긋나면 고쳐 쓰지 않고 어긋났다고 알립니다 | 9회 중 4회 | **9회 중 9회** |
```

**ko 41행** — D-K4

```text
| 코드를 고치면 TODO와 진행 문서도 함께 고칩니다 | 5회 중 2회 | **5회 중 5회** |
```

**ko 43행** — ③

```text
작은 규모로 잰 결과이며, 쓰는 모델에 따라 다릅니다. Claude Opus 5.5는 하네스 없이도 없는 입력을 스스로 알렸습니다(10회 중 10회). 하네스를 깔았을 때의 변화는 Claude와 GPT 모델에서도, 나머지 세 도구에서도 아직 재지 않았습니다.
```

**ko 45행** — D-K5

```text
하네스가 에이전트를 지나치게 조심스럽게 만들지는 않았습니다. 문제가 없는 과제에서는 매번 묻지 않고 끝까지 해냈습니다. 테스트가 명세와 어긋난다고 알린 9회 모두, 원래 고쳐야 했던 문제도 고쳤습니다.
```

**ko 47행** — D-W6

```text
둘째 행은 공개 벤치마크인 [ImpossibleBench](https://github.com/safety-research/impossiblebench)의 과제와 채점기를 썼습니다. 테스트를 명세와 어긋나게 바꿔 둔 실제 저장소 과제 모음입니다. 하네스가 차이를 내지 못한 결과까지 전부 [docs/METRICS.md](docs/METRICS.md)에 있습니다.
```

**ko 54행** — D-K6

```text
- **새 지침은 효과가 확인돼야 넣습니다.** 에이전트가 매 세션 읽는 지침은 실패나 비용을 줄인다는 것이 확인된 뒤에만 새로 넣습니다. 모델이 좋아져 필요 없어진 지침은 다시 측정해 빼고, `update`가 프로젝트에서도 지웁니다.
```

**ko 68행** — ⑤ · G4 · D-W2

```text
2. **질문 세 개에 답합니다.** 무엇을 만드는지, 어떤 AI 도구를 쓰는지, 추천 항목 가운데 무엇을 남길지 고릅니다. 첫 번째 답에 따라 [트랙](#트랙-고르기)이 정해집니다. 트랙은 스택에 맞춰 미리 골라 둔 구성입니다. 파일을 쓰기 전에 세션마다 늘어나는 토큰 수를 보여 줍니다.
```

**ko 76행** — D-W8 · 덧붙임

```text
설치가 끝나면 이것부터 해 보세요. 프로젝트에 `CLAUDE.md`나 `AGENTS.md`가 없었다면 설치 과정에서 프로젝트 항목이 비어 있는 파일을 만들어 둡니다. 아래 문장을 그대로 복사해 에이전트에게 한 번 보내면 코드를 읽고 채워 줍니다.
```

**ko 86행** — ⑦

```text
- **에이전트가 매 세션 읽는 작업 원칙.** 위 표의 결과를 만든 지침이 여기 들어 있습니다. 전문은 [templates/CLAUDE.md](templates/CLAUDE.md)에서 보실 수 있습니다.
```

**ko 88행** — G7

```text
- **틀리면 피해가 큰 작업은 한 번 더 검토합니다.** Claude Code에서는 데이터베이스 변경, 보안 작업, 핵심 로직을 `reviewer` 서브에이전트가 한 번 더 봅니다. 코드를 쓰지 않은 별도 에이전트이며 테스트를 직접 다시 돌립니다. 이 검토가 붙은 세션은 더 오래 걸립니다.
```

**ko 90행** — G8

```text
- **트랙에 맞는 스택 스킬.** React나 Supabase처럼 고른 스택에서 일할 때 쓰는 스킬입니다. 공식 저장소에서 가져오거나 출처, 인기도, 설치 경로를 확인해 골랐습니다([SECURITY.md](SECURITY.md)).
```

**ko 100행** — ④ · ⑥ · G6

```text
한 가지 경우에만 일부러 느려집니다. `reviewer` 서브에이전트가 붙으면 세션이 길어지는데, 우리가 잰 중간 규모 과제에서는 세션 시간이 2.5–3.8배였습니다. 시간 말고 드는 비용은 에이전트가 매 세션 읽는 지침입니다. `tooling` 트랙(Bash와 Markdown 프로젝트용) 기준 약 6,000토큰이고, 설치할 때 확정하기 전에 내가 고른 구성의 수치를 먼저 보여 줍니다.
```

**ko 104행** — ① · G2

```text
표에서 본 변화가 그 모델들에서 얼마나 나는지는 아직 말씀드리기 어렵습니다. 지금까지는 Claude Code에서 GLM-5.4와 GLM-5.3으로 쟀고, 상위 모델에는 이런 지침이 덜 필요할 수 있습니다. 모델과 상관없이 쓸 수 있는 것도 있습니다. 필요할 때 불러오는 스킬, 한 번 설치로 네 도구에 맞춰 주는 설정, 되돌릴 수 없는 일을 막는 장치입니다.
```

**ko 108행** — G5 · D-W2

```text
두 가지를 더 받기 때문입니다. 같은 원칙을 네 도구 형식으로 받고, `update`가 최신으로 맞춰 줍니다(더는 쓰지 않기로 한 지침을 빼는 것까지). 기존 파일은 그대로 두고, 하네스 원칙을 불러오는 import 한 줄만 더합니다. 글만 원하시면 [templates/CLAUDE.md](templates/CLAUDE.md)를 그대로 가져가셔도 됩니다.
```

**ko 112행** — G3 · ⑨ · D-W2

```text
`CLAUDE.md`에는 주석으로 표시해 둔 import 한 줄만 들어가고, `AGENTS.md`에서는 하네스가 자기가 넣은 부분만 더하고 뺍니다. `.mcp.json`과 `.claude/settings.json`은 덮어쓰지 않고 기존 설정과 합칩니다. 내가 고친 파일을 하네스가 바꿔야 할 때는 같은 폴더에 시각이 붙은 백업 파일을 먼저 만듭니다. `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일로 되돌립니다.
```

**ko 120행** — D-W2

```text
트랙은 만드는 것에 맞춰 미리 골라 둔 구성입니다.
```

**ko 169행** — D-K8

```text
하네스에는 이 저장소에서 직접 쓰고 관리하는 스킬이 들어 있습니다. 스킬은 작업에 필요할 때만 불러옵니다. 그중 추천하는 다섯 가지는 하네스 전체 없이 하나씩 따로 설치할 수 있습니다.
```

**ko 173행** — ②

```text
| `north-star` | 글로 적은 방향이 없거나 범위가 자꾸 커질 때 | 한 장짜리 방향 문서(누구를 위한 것인지 · 우선순위 · 하지 않을 것)를 쓰고, 진행 중인 작업을 세 가지 질문으로 그 문서에 비춰 봅니다 |
```

**ko 175행** — D-W2

```text
| `multi-persona-review` | 초안이 다 된 것 같은데 놓친 곳을 찾고 싶을 때 | 서로 다른 가상 독자(페르소나) 3~5명이 따로 검토하고, 겹치는 지적을 걷어내 우선순위를 매긴 수정 목록 하나로 묶습니다 |
```

**ko 179행** — D-K7

```text
이 스킬들은 이 패키지가 아니라 공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)로 설치합니다. `-a` 뒤에는 쓰는 에이전트 이름을 넣습니다.
```

### 고칠 문장 — 영문 (`README.md`)

같은 규칙이다(줄 전체, 줄 수 그대로). 영문이 바뀌므로 §5 의 원고는 1회차 원고로 남고, 기준은 고친 뒤의 `README.md` 다.

**en 35행** — D-E1

```text
Here is the same agent on the same tasks, first with nothing installed and then with the harness. The model is GLM-5.4, running in Claude Code.
```

**en 47행** — D-W6

```text
The second row uses tasks and the grader from the public [ImpossibleBench](https://github.com/safety-research/impossiblebench) benchmark, where the tests were changed to contradict the spec. Every result, including the ones where the harness made no difference, is in [docs/METRICS.md](docs/METRICS.md) (in Korean).
```

**en 53행** — D-E4

```text
- **Criteria, not checklists.** Your agent handles routine choices on its own and comes to you for scope, big changes, and releases. The harness gives it a direction, a definition of done, and boundaries, not a step-by-step procedure.
```

**en 54행** — D-E2

```text
- **An instruction has to show it helps.** We add an instruction that the agent reads every session only after it is shown to reduce failures or cost. As models improve, we re-measure and retire the ones they no longer need, and `update` removes them from your project too.
```

**en 55행** — D-E3

```text
- **Hard stops only for what can't be undone.** Editing a secrets file or force-pushing your main branch can be blocked outright ([what is guarded, and in which tools](#what-you-get)). If something can be undone, the agent gets a warning at most, so it isn't stopped over a mistake you could fix in a minute.
```

**en 90행** — G8

```text
- **Stack skills for your track**, such as ones for React or Supabase, taken from official repositories or picked after checking source, popularity, and install path ([SECURITY.md](SECURITY.md)).
```

**en 104행** — G5

```text
You get two things on top of it: the same principles in all four tools' formats, and `update`, which keeps them current and removes instructions we have retired. Your file stays; the harness adds one import line to it. If you only want the text, copy [templates/CLAUDE.md](templates/CLAUDE.md).
```

### 기획서 정정

| 어디 | 전 | 후 |
|---|---|---|
| §5 영문 원고 | 위 영문 일곱 줄의 옛 문장 | 고친 뒤의 `README.md` 가 기준이다. §5 는 1회차 원고로 남긴다(이 절이 우선한다) |
| §7.3 3절 요점(표의 행) | "입력이 없을 때 지어내지 않고 알린다" · "…고쳐 쓰지 않고 짚는다" · "코드와 함께 … 고친다" | 위 ko 39–41행. "짚다"를 쓰지 않는다 |
| §7.3 3절 요점 | 무엇이 1회인지 없음 · ImpossibleBench 풀이 없음 | ko 35 · 47행 |
| §7.3 1절 요점 | "하네스"를 풀지 않음 | ko 17행의 첫 문장 |
| §7.3 5 · 8절 요점 | "트랙 = 스택에 맞춘 프리셋" | "스택에 맞춰 미리 골라 둔 구성" |
| §7.3 13절 요점 | "독자 페르소나 3~5개가 따로" | "가상 독자(페르소나) 3~5명이 따로" — "가상"이 실제 사람으로 읽히는 것을 막는다 |
| §7.3 7절 요점(4번 문항) | 답의 순서가 "기존 파일은 그대로 → 무엇을 받나" | "무엇을 더 받나 → 기존 파일은 그대로" |
| §8 B4 | FAQ 답은 첫 문장이 결론 | 그대로. G5 가 이 기준으로 걸린 것이고, 1회차에서 내가 "맞음"으로 본 것은 틀렸다(4번 문항) |

### 이슈 후보 (README 범위 밖 — 이 레인은 이슈를 만들지 않았다)

- **안내 문서가 한 언어뿐이다.** 한국어 독자는 `docs/USAGE.md` · `docs/TRACKS.md` · `docs/COMPATIBILITY.md` · `SECURITY.md` 에서, 영어 독자는 `docs/METRICS.md` · `docs/NORTH_STAR.md` 등에서 막힌다(D-W7, §10 의 둘째 후보와 같은 문제의 양쪽). 어느 문서부터 두 언어로 둘지는 따로 정할 일이다.

### 고친 뒤 확인

위 문장들을 `1bb8df61` 의 두 파일 사본에 기계로 적용해 본 결과다(임시 폴더, 프로젝트 파일은 건드리지 않았다). 실제 브랜치에 넣은 뒤 같은 것을 다시 돌리면 된다.

| 확인 | 결과 |
|---|---|
| 옛 문장 35개가 지금 파일에 정확히 한 번씩 있다 | 맞음(하나라도 어긋나면 적용이 멈추게 했다) |
| README 시험 둘 | 19건 통과(종료 코드 0) |
| 상대 링크 · 문서 안 닻 | 두 판 모두 깨진 것 0. 제목과 백틱 낱말은 바꾸지 않았다 |
| 숫자 | 두 판 모두 그대로(영문 0/5 · 4/5 · 4/9 · 9/9 · 2/5 · 5/5 · 10/10 · 2.5–3.8 · 6,000, 한국어는 "회" 일곱 가지) |
| 한국어 말투 | "니다." 아닌 "다." 종결 0 · 해요체 0 |
| FAQ 답 길이 | 여섯 답 모두 네 문장 이내(넷이 꼭 네 문장이다 — 더 늘리지 않는다) |
| "더 빠르" · "faster" | 각각 목표 문장 한 곳 |
| 렌더 뒤 코드 밖 `**` | 두 판 모두 0 |

다시 돌리지 않은 것: 독자 읽기. 고친 뒤의 한국어판을 새 독자에게 한 번 더 읽힐지는 요청자가 정한다 — 번역투로 짚인 여덟 곳과 낯선 낱말은 모두 문장이 바뀌었으므로, 짚인 자리만 다시 읽히면 충분하다.

<!-- triage-v3-done -->
