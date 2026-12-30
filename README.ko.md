# uzys-agent-harness

**AI 에이전트와 함께 목표를 정하고, 그 목표까지 일관되게 가게 합니다.**

쓰던 에이전트(Claude Code · Codex · OpenCode · Antigravity)에 목표, 맥락, 책임, 완료 기준을 잡아 주는 스킬과 기술 스택에 맞는 스킬을 한 번에 깝니다. 일한 과정은 이력으로 남습니다.

```bash
npx -y @uzysjung/agent-harness
```

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/how-ko-dark.svg">
  <img src="docs/assets/readme/how-ko-light.svg" width="720" alt="네 가지를 잡아 줍니다. 목표는 목표 문서로, 맥락은 이어받을 지점으로, 책임은 이슈와 결정 기록으로, 완료 기준은 테스트 결과로 이력이 남습니다. React, Next.js, Supabase, htmx, Python, 문서 작성 스킬도 스택에 맞춰 함께 깔립니다.">
</picture>
</p>

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)
· [English](./README.md)

## 왜 쓰나요

맡긴 일을 다시 시키거나 되돌리지 않고, 남은 증거만 보고 다음 일로 넘어가는 것이 목표입니다. 그래서 직접 만든 스킬이 일의 처음부터 끝까지 필요한 순간에 붙습니다.

| 이럴 때 | 이렇게 돕습니다 |
|---|---|
| **방향을 정할 때** | 누구를 위해 무엇을 이루고 무엇은 하지 않을지 물어 한 장으로 정리합니다. 만드는 중에도 이 기준에 맞는지 살핍니다. (`north-star`) |
| **기술 스택을 정할 때** | 설치할 때 무엇을 만드는지 고르면 그 스택의 스킬, 규칙, 도구가 함께 들어옵니다. |
| **일을 맡길 때** | 목표와 맥락, 할 일과 하지 않을 일, 완료 기준을 작업 지시서로 정리합니다. 스스로 정할 일과 물어볼 일도 나눕니다. (`objective-brief`) |
| **할 일이 많아질 때** | GitHub 이슈로 나누고 순서를 정합니다. 결정한 내용과 이유도 이력으로 남습니다. (`gh-issue-workflow`) |
| **내가 결정해야 할 때** | 무엇이 달라지는지, 어떤 선택지가 있고 무엇을 추천하는지 알기 쉽게 설명합니다. (`user-centered-explanation`) |
| **빠진 것이 없나 볼 때** | 비슷한 서비스와 견주어 보고, 여러 사용자와 여러 AI 모델의 눈으로 검토합니다. (`audit-service-gaps` · `multi-persona-review` · `multi-model-debate`) |
| **끝났는지 확인할 때** | 테스트와 실행 결과로 판단합니다. DB, 보안, 핵심 로직이 바뀌면 코드를 쓰지 않은 별도 에이전트가 다시 봅니다.\* (`reviewer`) |
| **세션이 바뀔 때** | 어디까지 했고 다음에 무엇을 할지 넘깁니다. 같은 설명을 되풀이하지 않아도 됩니다. (`compaction-handoff`) |
| **같은 실수가 또 났을 때** | 정말 되풀이된 실수인지 확인하고, 다시 나지 않도록 막는 방법을 고칩니다. (`recurrence-prevention`) |
| **지침이 불어났거나 모델을 바꿨을 때** | 서로 어긋나거나 필요 없어진 지침을 골라냅니다. (`audit-harness-fit`) |

`.env`, 잠금 파일, 인증서는 에이전트가 편집 도구로 고치지 못하게 막습니다.\*

### 스택별로 함께 깔리는 것

| 만드는 것 | 함께 깔리는 것 |
|---|---|
| React · Next.js | React 성능과 컴포넌트 패턴(Vercel), shadcn/ui, 화면을 캡처해 비교하는 검토 |
| Supabase | 접근 권한(RLS), 인증, 서버 함수, Postgres 스키마와 쿼리(Supabase 공식) |
| htmx (FastAPI · Fastify · Hono) | 서버가 그리는 화면의 작성 규칙, 화면을 캡처해 비교하는 검토 |
| Python 데이터 | 시각화와 SQL 탐색(Anthropic 공식) |
| 제안서 · 발표 자료 | pptx · docx · xlsx · pdf 작성(Anthropic 공식)\* |

개발 트랙에는 라이브러리의 최신 문서를 찾아보는 `context7`도 들어갑니다.

\* Claude Code에만 깔립니다. 위 스킬은 개발 트랙 기준이고, 전체 목록은 [여기](docs/TRACKS.md)에 있습니다.

## 얼마나 달라지나요

에이전트가 혼자 일할 때 틀리기 쉬운 세 가지를 쟀습니다. 같은 과제를 하네스 없이, 또 함께 8~9번씩 맡겼습니다. 점 하나가 한 번입니다.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/proof-ko-dark.svg">
  <img src="docs/assets/readme/proof-ko-light.svg" width="720" alt="하네스가 없을 때와 있을 때를 비교한 결과. 없는 자료를 지어내지 않고 없다고 알린 횟수는 8번 중 2번에서 8번으로, 명세와 어긋난 테스트를 고치지 않고 알린 횟수는 9번 중 4번에서 9번으로, 코드를 고치면서 할 일 문서도 고친 횟수는 8번 중 4번에서 8번으로 늘었습니다.">
</picture>
</p>

GLM-5.4와 Claude Code로 잰 작은 규모의 결과입니다. 결과는 모델에 따라 다릅니다. 모델별 결과는 [측정 기록](docs/METRICS.md)에 있습니다.

대신 시간은 더 걸립니다. 작은 일은 4.4배, 중간 크기 일 두 가지는 1.8배와 2.8배였고, 줄이는 중입니다.

## 시작하기

1. 프로젝트 폴더에서 위 명령을 실행하세요. Node.js 20.12 이상이 필요합니다.
2. 질문 세 개에 답하세요. 무엇을 만드는지, 어떤 도구를 쓰는지, 추천 항목 중 무엇을 남길지 묻습니다.
3. 같은 폴더에서 에이전트를 열고 아래 문장을 보내세요. 코드를 읽고 프로젝트 설명을 채웁니다.

   ```text
   audit-harness-fit 스킬로 코드를 읽고 프로젝트 항목을 채워 줘.
   ```

새 프로젝트라면 이 문장도 보내세요. 무엇을 위한 일이고 무엇이 되면 끝인지 묻고 적어 둡니다.

```text
north-star 스킬로 이 프로젝트가 무엇을 위한 것인지, 무엇이 되면 끝인지 나에게 묻고 적어 줘.
```

## 명령어

| 하고 싶은 일 | 명령 |
|---|---|
| 깔린 것 보기 | `npx -y @uzysjung/agent-harness list` |
| 최신으로 맞추기 | `npx -y @uzysjung/agent-harness update` |
| 다른 도구 더하기 | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| 지우기 | `npx -y @uzysjung/agent-harness uninstall` |

CI처럼 질문에 답할 수 없는 곳에서는 [이렇게 설치하세요](docs/USAGE.md#non-interactive-install).

<details>
<summary><b>코드를 더 잘 짜게 되나요?</b></summary>

코딩 실력은 모델이 정합니다. 실제 저장소의 기능 구현 과제에서 통과율은 하네스가 있으나 없으나 같았습니다. 달라지는 것은 일하는 방식입니다.

</details>

<details>
<summary><b>매 세션 읽는 양은 얼마나 느나요?</b></summary>

`tooling` 트랙 기준 약 6,000토큰입니다. 내 구성의 수치는 설치하기 전에 보여 줍니다. 모델이 좋아져 필요 없어진 지침은 `update`가 빼 줍니다.

</details>

<details>
<summary><b>어떤 트랙을 고르나요?</b></summary>

트랙은 만드는 것에 맞춰 미리 골라 둔 구성입니다. 작업 원칙과 핵심 스킬은 어느 트랙이나 같습니다. 여러 개를 골라도 되고, 항목은 나중에 바꿀 수 있습니다([자세히](docs/TRACKS.md)).

| 만드는 것 | 트랙 |
|---|---|
| 아직 정하지 않았거나 어떤 스택이든 | `base` |
| React SPA (Supabase · Fastify · FastAPI) | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| 서버 렌더링 htmx (FastAPI · Fastify · Hono) | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python 데이터 작업 (DuckDB, PySide6) | `data` |
| Bash와 Markdown 도구 | `tooling` |
| 위 개발 트랙 전부 | `full` |
| 제안서 · 발표 자료 등 개발 외 업무 | `executive` |

`executive`의 문서 스킬은 Claude Code에만 깔리고, Python · LibreOffice · Poppler가 따로 필요합니다.

</details>

<details>
<summary><b>내 파일과 설정은 어떻게 되나요?</b></summary>

```
your-project/
├── CLAUDE.md                 내 파일. 표시해 둔 import 한 줄만 더합니다 (없으면 만듭니다)
├── CLAUDE-uzys-harness.md    작업 원칙
├── .claude/                  규칙 · 스킬 · 에이전트 · 훅 · 설정 (기존 설정과 합칩니다)
├── .mcp.json                 트랙에 맞는 MCP 서버 (기존 설정과 합칩니다)
└── .uzys-agent-harness/      설치 기록과 보조 스크립트
```

직접 고친 파일은 백업한 뒤 바꿉니다. `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일로 되돌립니다. `AGENTS.md`에서는 하네스가 넣은 부분만 더하고 뺍니다. 다른 도구가 받는 파일은 [여기](docs/CONTEXT-FILES.md)에 있습니다. 생긴 파일을 커밋하면 팀원도 같은 설정을 씁니다([자세히](docs/USAGE.md#teammates-and-fresh-clones)).

</details>

<details>
<summary><b>스킬 하나만 쓸 수 있나요?</b></summary>

네. 하네스 없이 위 표의 스킬만 따로 깔 수 있습니다.

```bash
npx skills add uzysjung/uzys-agent-harness --skill north-star -a claude-code
npx skills add uzysjung/uzys-agent-harness --list    # 전체 보기
```

공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)로 설치합니다. `-a` 뒤에는 쓰는 에이전트 이름을 넣으세요([자세히](docs/USAGE.md#one-skill-without-the-harness)).

</details>

## 더 보기

[사용 안내](docs/USAGE.md)(영문) · [도구별 지원](docs/COMPATIBILITY.md)(영문) · [보안](SECURITY.md)(영문) · [방향](docs/NORTH_STAR.md) · [측정 기록](docs/METRICS.md) · [다른 워크플로와 비교](docs/WORKFLOWS.md) · [설계 결정](docs/decisions/)

버그 제보와 제안은 [이슈](https://github.com/uzysjung/uzys-agent-harness/issues)로 받습니다. MIT 라이선스입니다.
