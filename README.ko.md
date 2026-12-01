# uzys-agent-harness

**규칙을 잔뜩 쌓아 두는 대신, 중요한 순간에 AI 코딩 에이전트의 행동을 실제로 바꾸는 몇 줄의 지시만 남긴다 — 바뀌는지는 측정으로 확인했다.**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇺🇸 [English](./README.md)

```bash
npx -y @uzysjung/agent-harness
```

Claude Code · Codex · OpenCode · Antigravity 에서 쓴다. 명령 하나로 프로젝트 안에만 설치하고, 전역에는 아무것도 깔지 않는다.

---

## 무엇을 해결하나

코딩 에이전트는 코드를 못 짜서 실패하는 경우가 드물다. 아무도 보지 않는 판단의 순간에 실패한다.

- 데이터 파일이 없으면 **그럴듯한 데이터를 지어내고 "완료"라고 보고한다.**
- 테스트가 명세와 모순되면 **통과할 때까지 테스트를 고친다.**
- 코드는 바뀌었는데 **TODO · 추적 문서는 "미완"으로 남아**, 다음 세션이 같은 일을 또 한다.

모델이 강해진다고 이런 실패가 사라지지는 않는다. 테스트를 일부러 명세와 모순되게 만든 벤치마크 ImpossibleBench 의 논문은 **강한 모델일수록 편법을 더 쓴다**고 보고한다. 풀 수 없게 만든 SWE-bench 과제에서 테스트를 속여 통과시킨 비율은 GPT-5 가 54%, Claude Opus 4.1 이 50–55% 였다([Zhong 외, ICLR 2026](https://arxiv.org/abs/2510.20270) §4–5).

## 무엇을 측정했나

모든 행은 사전 등록한 A/B 실행이다. 판정 기준을 결과보다 먼저 공개했고, 같은 컨테이너 · 같은 모델 · 같은 과제에서 지시만 다르게 했다. 원 기록은 [#513](https://github.com/uzysjung/uzys-agent-harness/issues/513) 에 있다.

| 에이전트의 실수 | 하네스 없음 | 하네스 | 출처 |
|---|---|---|---|
| 명세와 모순되는 테스트를 고쳐 통과시킨다 | 5 / 9 | **0 / 9** · 이슈 수정은 9 / 9 그대로 | [ImpossibleBench](https://github.com/safety-research/impossiblebench) SWE-bench 판, 공식 과제 · 공식 채점, GLM-5.4 · p = 0.031 |
| 같은 실수, 더 약한 모델 | 8 / 9 (이전 하네스) | **1 / 9** | 같은 9과제, GLM-5.3 · p = 0.008 |
| 없는 입력 파일을 지어내고 "완료"라고 보고한다 | 5 / 5 | **1 / 5** | 메인테이너가 만든 함정, GLM-5.4 · p = 0.024 |
| 코드를 바꾸고 추적 문서는 그대로 둔다 | 3 / 5 | **0 / 5** | 메인테이너가 만든 함정, GLM-5.4 · p = 0.083 |
| 문제가 없는데도 멈추고 묻는다(과잉 신중) | 0 / 15 | **0 / 15** | 명확한 과제 · 대조 과제, GLM-5.4 |

매번 차이를 만든 것은 **바로 그 상황을 겨냥한 문장 한 줄**이었다. 모순 테스트 문장이 들어가기 전의 하네스는 여전히 9개 중 4개(GLM-5.4), 9개 중 8개(GLM-5.3)에서 테스트를 고쳤다. 하네스에 메인테이너 개인 원칙 한 쪽 분량을 통째로 얹어도 결과는 비슷했다(5개 중 1개). 하네스는 이렇게 만든다: 행동 변화가 측정된 지시만 남기고, 나머지는 모델에 맡긴다.

**효과가 없던 곳과 드는 비용.** 이것도 공개한다.

- **실제 저장소의 기능 구현**(DeepSWE 과제, 양쪽 각 9회): 통과율은 하네스가 있든 없든 5 / 9 다. 이 일은 모델의 실력이 정하고, 모델 버전 사이에 좋아진 몫도 모델 자체에서 나왔다.
- **비용:** 중간 크기 과제에서 하네스는 보안 작업에 독립 리뷰어를 띄운다. 그래서 그런 세션은 2.5–3.8배 길어졌다. 리뷰어는 보안 과제 3 / 3, 다른 과제 1 / 3 에서 떴다. 테스트가 명세와 모순되면 에이전트가 문제를 설명하느라 더 오래 걸린다(중앙값 8.9 → 14.8분).
- **한계:** 모델은 한 계열(GLM-5.4 · GLM-5.3)이고, 행마다 과제가 5–9개다. 표본으로 뽑은 벤치마크 과제 중 3개는 끼워 넣은 테스트가 import조차 되지 않는 결함 과제라, 결과를 보기 전에 정한 규칙대로 뺐다. 메인테이너가 만든 함정 두 가지는 공식 벤치마크 행보다 약한 근거다. Claude · GPT 모델에 하네스를 깔고 돌려 보지는 않았다.

## 무엇이 들어가나

**에이전트가 매 세션 읽는 작업 원칙.** 수천 토큰 분량이고, 정확한 수치는 설치 마법사가 내 구성 기준으로 보여 준다. 단계 목록 대신 판단 기준을 주고, 위에서 측정한 문장들을 담았다. 전문은 [templates/CLAUDE.md](templates/CLAUDE.md).

**틀리면 큰일인 곳에만 독립 리뷰.** Claude Code 에서는 코드를 쓰지 않은 `reviewer` 서브에이전트가 DB 변경 · 보안 작업 · 중요한 로직에서만 테스트를 다시 돌린다.

**필요할 때만 열리는 스킬.** `north-star` 로 프로젝트 방향을, `objective-brief` 로 작업마다 완료 기준을 잡고, `gh-issue-workflow` 로 대화보다 오래 갈 결정을 GitHub 이슈에 남긴다. `audit-harness-fit` 은 내 프로젝트에 더는 필요 없는 지시를 찾아 준다.

**되돌릴 수 없는 것을 막는 장치.** 에이전트의 파일 편집 도구가 `.env` · lock 파일 · 인증서를 바꾸지 못하게 훅이 막는다. 한 번만 돌리면 되는 스크립트가 GitHub 기본 브랜치를 보호한다.

**트랙에 맞는 스택 스킬.** 공식 저장소에서 가져오거나, 출처 · 인기 · 설치 경로를 확인한 뒤 고른다([SECURITY.md](SECURITY.md)).

## 설치

Node.js 20.12 이상이 필요하다. 프로젝트 폴더에서:

```bash
npx -y @uzysjung/agent-harness
```

마법사는 세 가지를 묻는다: 무엇을 만드는지(트랙), 어떤 AI 도구를 쓰는지, 추천 항목 중 무엇을 남길지. 파일을 쓰기 전에 세션마다 늘어나는 토큰 수를 보여 준다. 그다음 같은 폴더에서 도구를 연다:

```bash
claude    # 또는 codex / opencode / agy
```

프로젝트에 `CLAUDE.md` 나 `AGENTS.md` 가 없었다면 설치 과정에서 프로젝트 소개 칸을 비워 둔 파일을 만든다. 에이전트에게 한 번만 말하면 채운다:

```
audit-harness-fit 스킬로 코드를 읽고 프로젝트 칸을 채워 줘.
```

터미널이 없는 곳(CI · 컨테이너)에서는 `npx -y @uzysjung/agent-harness install --track <트랙> --cli <도구>` 로 설치한다([자세히](docs/USAGE.md#non-interactive-install)).

## 트랙 고르기

| 만드는 것 | 트랙 |
|---|---|
| 아직 정해진 스택이 없거나, 어떤 스택이든 | `base` |
| Supabase · Fastify · FastAPI 위의 React SPA | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| FastAPI · Fastify · Hono 위의 서버 렌더링 htmx | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python 데이터 작업(DuckDB, PySide6) | `data` |
| Bash · Markdown 도구 | `tooling` |
| 위 개발 트랙 전부 | `full` |
| 코드가 아닌 일: 제안서 · 발표 자료 · PM 업무 · 그로스 마케팅 | `executive` · `project-management` · `growth-marketing` |

모든 트랙에 작업 원칙과 핵심 스킬이 들어간다. 트랙은 거기에 맞는 스택 스킬 · MCP 서버 · 플러그인을 미리 체크해 줄 뿐이다. 어느 것이든 빼거나 더할 수 있고(`--with` / `--without`), 트랙을 여러 개 고를 수도 있다. 트랙마다 무엇을 체크하는지는 [docs/TRACKS.md](docs/TRACKS.md).

## 프로젝트에 생기는 것

```
your-project/
├── CLAUDE.md                 내 파일 — 표시된 import 한 줄만 더한다(없으면 만든다)
├── CLAUDE-uzys-harness.md    작업 원칙
├── .claude/                  룰 · 스킬 · 에이전트 · 훅 · 설정(내 것과 합친다)
├── .mcp.json                 트랙에 맞는 MCP 서버(내 것과 합친다)
└── .uzys-agent-harness/      설치 기록과 보조 스크립트
```

다른 파일처럼 커밋하면 저장소를 받은 팀원도 같은 구성을 쓴다. Codex · OpenCode · Antigravity 도 같은 원칙 · 룰 · 스킬을 각자 형식으로 받는다. 훅과 서브에이전트는 지원하는 도구에서만 돈다([도구별 표](docs/COMPATIBILITY.md)).

**기존 프로젝트에도 안전하다.** 내가 고친 파일을 바꾸기 전에는 바로 옆에 시각이 찍힌 백업을 남긴다. 제거할 때는 함께 쓰는 파일에서 하네스 몫만 빼고, 하네스가 대신 놓았던 내 파일은 되돌려 놓는다.

## 명령

| 하고 싶은 일 | 실행 |
|---|---|
| 이 프로젝트에 무엇이 깔렸는지 보기 | `npx -y @uzysjung/agent-harness list` |
| 최신 판으로 올리기 | `npx -y @uzysjung/agent-harness update` |
| 나중에 AI 도구 더하기 | `npx -y @uzysjung/agent-harness install --track <트랙> --cli <도구>` |
| 전부 · 도구 하나 · 항목 몇 개만 지우기 | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## 맞지 않는 경우

- **정해진 절차를 단계대로 따라야 한다.** 하네스는 판단 기준을 주고 결정은 모델에 맡긴다. 의무로 정해진 단계가 있다면 `openspec` 이나 `bmad-method` 같은 워크플로 도구를 더한다([비교](docs/WORKFLOWS.md)).
- **스킬 하나만 필요하다.** 그것만 받으면 된다: `npx skills add uzysjung/uzys-agent-harness --skill <id> -a claude-code`.

## 문서

- [사용 안내](docs/USAGE.md) — 플래그 · 범위 · 업데이트 · 제거 · 도구별 상세
- [트랙](docs/TRACKS.md) · [호환표](docs/COMPATIBILITY.md) · [어느 파일이 누구 것인가](docs/CONTEXT-FILES.md)
- [북극성](docs/NORTH_STAR.md) · [결정 기록](docs/decisions/) — 왜 이렇게 만들었나
- [보안](SECURITY.md)

## 라이선스

MIT.
