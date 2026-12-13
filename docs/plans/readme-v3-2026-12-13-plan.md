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
