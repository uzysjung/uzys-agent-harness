# README 구현 1회차 — 다른 검토자 의견 모음 (기획 세션이 가를 자료)

- 대상: 구현본 `README.md`(영문 기준) · `README.ko.md` — 2026-12-13
- 검토자: ① 처음 보는 독자 1명(기획서 §7 E, 위 70줄만) ② 대상 사용자 페르소나 4명(모두 Sonnet, 이 기기 안 하위 에이전트, 서로 결과를 보지 않음) — 혼자 쓰는 신규 사용자 · 여러 저장소 도입을 정하는 팀 리드 · 통계를 아는 회의적 독자 · Codex/OpenCode 사용자
- 다른 모델 자리(Gemini)는 비어 있다 — agy 가 `pro` 등급을 더는 주지 않아(Neon · Carbon 만) 호출이 나가지 않았다. 어느 모델로 채울지 사용자에게 묻는 중이다.
- 원문 보고: 작업 세션 임시 폴더(`reader-check.md` · `persona-1..4-*.md`). 아래는 중복을 묶고 몇 명이 말했는지 적은 것이다. 한 명만 말한 것도 버리지 않았다.

## E 결과 (기획서 §7 E)

① 무엇인가 ✓ ② 무엇이 달라지나 ✓ ③ 설치 ✓ ⑤ 측정 모델 ✓ — **④ 스킬 하나만 받을 수 있나 ✗**("not in the first 70 lines", 단독 설치 절이 80행).
제품 소개냐 실험 보고서냐: "Mostly product intro with a report-ish middle." 보고서처럼 읽힌 문장으로 짚인 것: 표 아래 측정 문단("Measured on GLM-5.4 in Claude Code; …"), "0 of 5 runs" · "4 of 9 tasks", "Same model, same tasks. The only difference is the harness.", 4절 둘째 불렛("An instruction … with/without comparison … A skill draft that lost a blind comparison never shipped.").

## 묶은 의견 (많이 나온 순)

| # | 의견 | 낸 사람 | 그들이 낸 고침 |
|---|---|---|---|
| R1 | 표본 크기 · 측정 모델 단서가 표 **아래** 있고, Claude 사용자에게 가장 중요한 Opus 5.5 문장(하네스 없이 10/10)이 FAQ 에 묻혀 있다. "내 모델에선 아무 효과 없을 수도"가 첫 반응 | 4/4 + 독자 | 표 바로 위나 제목 줄에 한 줄("GLM-5.4 in Claude Code, small runs, not yet Claude/GPT"). 둘은 Opus 문장을 표 옆으로 올리라고 했다 |
| R2 | 스킬 하나만 받는 길이 늦게(80행) 나온다 — 가장 위험이 낮은 첫걸음인데 묻혀 있다 | 3/4 + 독자(E④ 실패) | 위 설치 명령 바로 아래 한 줄: "Not ready for the whole thing? Take one skill: `npx skills add … --skill audit-harness-fit -a claude-code`" |
| R3 | 세션당 토큰 비용을 약속만 하고 숫자가 없다 | 3/4 | 트랙별 예시 숫자 하나. (사실: `docs/METRICS.md` 32행에 tooling 트랙 ~6,027 tokens 만 있고, 다른 트랙은 일부러 옮겨 적지 않는다 — 값이 바뀌면 `north-star-cost-figures` 시험이 METRICS 만 대조한다) |
| R4 | "직접 쓴 CLAUDE.md 와 뭐가 다르냐"에 답이 없다. 비교는 끝의 workflow kit 뿐 | 3/4 | FAQ 한 문항: 원칙은 `templates/CLAUDE.md` 로 복사해 써도 된다 · 하네스는 같은 규칙을 네 도구 형식으로, 효과를 본 것만, 모델이 넘어선 것은 `update` 가 뺀다 |
| R5 | 4절(Why it's built this way)이 설치 앞을 막는다 | 2/4 | 설치를 표 바로 뒤로, 4절을 뒤로 · 또는 첫 문장을 빼고 불렛만. (주의: 사용자가 정한 순서는 "어필 → 철학과 변화 → 설치 → 상세"다) |
| R6 | 첫 화면이 느낌을 팔고 실체(무엇이 깔리나: 원칙 · 스킬 · 훅)를 말하지 않는다 | 2/4 + 독자 | 첫 문단에 "adds working principles, skills, and safety hooks …" 한 구절 |
| R7 | 저장소에 무엇이 생기고 어떻게 되돌리나가 첫 화면에 없다(편집 파일 백업만) · 잠금(lock-in) 걱정에 답이 없다 | 1/4(리드) | 설치 줄 아래를 "plain Markdown/JSON in your repo; `uninstall` removes only what it wrote" 식으로 · FAQ "Am I locked in?" |
| R8 | 팀 도입 이야기가 한 문장뿐("Commit it like any other file …") | 1/4(리드) | "On a team" 짧은 블록: 한 사람이 설치 · 커밋, 나머지는 pull, `update` 는 하네스가 쓴 파일만 |
| R9 | "trust its 'done'" 이 근거(4/5)보다 세다 | 2/4(회의적 · Codex) | "Make your agent's 'done' easier to trust" 류로 약하게 |
| R10 | Codex · OpenCode 사용자: 숫자가 모두 Claude Code 에서 잰 것 · AGENTS.md 를 어떻게 건드리는지 없음 · 파일 트리가 Claude 모양뿐 · 스킬 명령이 `-a claude-code` 뿐 | 1/4(Codex) | 표 아래 "measured in Claude Code; the other tools get the same text, not yet measured" · FAQ 기존 설정에 AGENTS.md 절(표시된 절 하나, uninstall 은 그 절만) · 트리에 AGENTS.md · `.agents/` 한 줄 · `-a codex` 예 |
| R11 | 독립 리뷰로 느려지는 것(2.5–3.8×)이 FAQ 에만 있다 · 어떤 일에 붙는지 흐리다 | 2/4 | "What you get" 리뷰 불렛에 "those sessions take longer" 한 구절 |
| R12 | "track" 이 처음 나올 때 뜻이 없다 · "tracking doc" 이 무엇인지 모른다 | 독자 | "(your track — a preset for your stack)" · "your TODO and progress docs" |
| R13 | "Without" 이 무엇인지(아무 파일 없음인지, 한 줄 지시인지) · 9과제를 어떻게 골랐는지 | 1/4(회의적) | 한 문장씩 추가 |
| R14 | 행마다 단위가 runs / tasks 로 섞임 · 둘째 행이 길다 | 1/4(신규) | 행 문구를 줄이고 단위를 맞춘다 |
| R15 | 트랙 표 · 파일 트리가 첫 읽기에 무겁다 | 1/4(신규) | `<details>` 로 접거나 FAQ 뒤로 |

## 작업 세션의 사실 확인 (가를 때 쓰라고 붙임)

- `install --dry-run` 이 있는지는 확인하지 않았다(`uninstall --dry-run` 만 README 에 있다). R7 · Codex 의견의 "--dry-run 미리보기"는 확인 전에는 쓰면 안 된다.
- skills CLI 공식 문서(2026-12-13 조회)의 에이전트 이름 예: `claude-code` · `codex` · `opencode`. 단독 설치를 Docker 로 확인한 것은 `-a claude-code` 하나뿐이다.
- AGENTS.md 처리 원칙(저장소 루트 CLAUDE.md §설치자 디스크): 하네스 몫인 절만 더하고 · 바꾸고 · 뺀다. uninstall 도 그 절만 뺀다.

## E 2회차 (판정 반영 뒤 · 새 독자 1명 · 위 60줄만)

다섯 질문 모두 60줄 안에서 답했다(④는 19행 링크). 제품 소개냐 실험 보고서냐: "Mostly a product intro with an honest, report-like measurement section." 보고서처럼 읽힌 곳으로 짚인 것은 표 위 한 줄과 표 아래 문단뿐이다(기획서 B2 가 허용한 두 문단). 남은 지적은 둘 다 사용자 결정 자리다 — 제목 약속이 근거보다 세다(U2), Opus 문장이 Claude 사용자에게 효과를 약하게 보이게 한다(R1 뒤집기). 그 밖에 "only what's needed" 가 무엇을 뜻하는지 흐리다는 지적 하나.

## 다른 모델 1회 (Gemini Neon High · 2026-12-13)

사용자 결정(2026-12-13 "추천대로 진행해")으로 다른 모델 자리를 `gemini-4-neon-high` 한 번으로 채웠다. 이미 정한 것(절 순서 · 제목 약속 · Opus 문장 자리 · 대표 스킬 다섯)은 다시 다투지 말라고 지시했다. 원문 8건은 작업 세션 임시 폴더 `neonhigh-review.md` — 판정은 기획서 끝 '다른 모델 의견 판정' 절.
