# uzys-agent-harness

**AI 에이전트가 "끝났습니다"라고 하면 믿을 수 있게 합니다.**

쓰던 에이전트(Claude Code · Codex · OpenCode · Antigravity)에 일하는 기준을 깔아 주는 도구입니다. 명령 한 줄이면 됩니다.

```bash
npx -y @uzysjung/agent-harness
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/how-ko-dark.svg">
  <img src="docs/assets/readme/how-ko-light.svg" width="840" alt="쓰던 에이전트에 명령 한 줄로 작업 원칙, 스킬, 독립 검토, 보호 장치를 깝니다. 그러면 에이전트가 없는 자료는 없다고 알리고, 명세와 어긋난 테스트는 고치지 않고 알리고, 할 일 문서까지 맞춰 둡니다.">
</picture>

직접 고친 파일은 백업한 뒤 바꿉니다. `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일로 되돌립니다.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)
· [English](./README.md)

## 무엇이 달라지나요

에이전트가 혼자 일할 때 틀리기 쉬운 세 가지입니다. 같은 과제를 하네스 없이, 그리고 하네스와 함께 8~9번씩 맡겼습니다. 점 하나가 한 번입니다.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/proof-ko-dark.svg">
  <img src="docs/assets/readme/proof-ko-light.svg" width="840" alt="하네스가 없을 때와 있을 때를 비교한 결과. 없는 자료를 지어내지 않고 없다고 알린 횟수는 8번 중 2번에서 8번으로, 명세와 어긋난 테스트를 고치지 않고 알린 횟수는 9번 중 4번에서 9번으로, 코드를 고치면서 할 일 문서도 고친 횟수는 8번 중 4번에서 8번으로 늘었습니다.">
</picture>

GLM-5.4와 Claude Code로 잰 작은 규모의 결과입니다. 상위 모델인 Claude Opus 5.5는 하네스 없이도 앞의 두 가지를 거의 틀리지 않았습니다. 그래서 상위 모델에서는 차이가 작을 것입니다. 효과가 없던 결과까지 모두 [측정 기록](docs/METRICS.md)에 있습니다.

## 무엇이 깔리나요

꼭 필요한 만큼만 깝니다. 모델이 좋아져 필요 없어진 지침은 `update`가 빼 줍니다.

| | 언제 | 하는 일 |
|---|---|---|
| **작업 원칙** | 매 세션 | 목표 · 완료 기준 · 경계를 잡아 줍니다. 절차는 정하지 않습니다. 일상적인 판단은 에이전트가 스스로 합니다 |
| **스킬** | 필요할 때 | 계획 · 검토 · 인수인계를 돕습니다. 고른 스택(React, Supabase 등)에 맞는 스킬도 함께 깔립니다 |
| **독립 검토** \* | DB · 보안 · 핵심 로직을 바꿀 때 | 코드를 쓰지 않은 별도 에이전트가 테스트를 직접 다시 돌립니다 |
| **보호 장치** \* | 파일을 고치기 직전 | 에이전트가 편집 도구로 `.env` · 잠금 파일 · 인증서를 고치지 못하게 막습니다 |

\* Claude Code에만 깔립니다. GitHub 기본 브랜치의 강제 푸시와 삭제를 막으려면 `bash .uzys-agent-harness/protect-branch.sh`를 한 번 실행하세요.

## 시작하기

1. 프로젝트 폴더에서 위 명령을 실행하세요. Node.js 20.12 이상이 필요합니다.
2. 질문 세 개에 답하세요. 무엇을 만드는지, 어떤 도구를 쓰는지, 추천 항목 중 무엇을 남길지 묻습니다.
3. 같은 폴더에서 에이전트를 열고 아래 문장을 보내세요. 코드를 읽고 프로젝트 설명을 채웁니다.

   ```text
   Use the audit-harness-fit skill to read the code and fill in the project sections.
   ```

새 프로젝트라면 이 문장도 보내세요. 무엇을 위한 일이고 무엇이 되면 끝인지 묻고 적어 둡니다.

```text
Use the north-star skill to ask me what this project is for and how we will know we got there, then write it down.
```

## 알고 쓰세요

- **느려집니다.** GLM-5.4로 재니 작은 일은 4.4배, 중간 크기 일 두 가지는 1.8배와 2.8배 걸렸습니다. 줄이는 중입니다.
- **코딩 실력은 그대로입니다.** 실제 저장소의 기능 구현 과제에서 통과율이 같았습니다. 바뀌는 것은 끝났다는 말을 믿을 수 있는지입니다.
- **매 세션 읽는 양이 늡니다.** `tooling` 트랙 기준 약 6,000토큰입니다. 내 구성의 수치는 설치하기 전에 보여 줍니다.
- **절차를 강제하지 않습니다.** 정해진 단계를 꼭 밟아야 하면 `openspec`이나 `bmad-method`를 함께 쓰세요([비교](docs/WORKFLOWS.md)).

## 명령어

| 하고 싶은 일 | 명령 |
|---|---|
| 깔린 것 보기 | `npx -y @uzysjung/agent-harness list` |
| 최신으로 맞추기 | `npx -y @uzysjung/agent-harness update` |
| 다른 도구 더하기 | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| 지우기 | `npx -y @uzysjung/agent-harness uninstall` |

CI처럼 질문에 답할 수 없는 곳에서는 [이렇게 설치하세요](docs/USAGE.md#non-interactive-install).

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

`AGENTS.md`에서는 하네스가 넣은 부분만 더하고 뺍니다. 다른 도구가 받는 파일은 [여기](docs/CONTEXT-FILES.md)에 있습니다. 생긴 파일을 커밋하면 팀원도 같은 설정을 씁니다([자세히](docs/USAGE.md#teammates-and-fresh-clones)).

</details>

<details>
<summary><b>스킬 하나만 쓸 수 있나요?</b></summary>

네. 하네스 없이 스킬만 따로 깔 수 있습니다. 추천하는 다섯 가지입니다.

| 스킬 | 이럴 때 |
|---|---|
| `north-star` | 적어 둔 방향이 없거나 범위가 자꾸 커질 때 |
| `objective-brief` | 여러 단계의 일을 맡기기 직전 |
| `multi-persona-review` | 초안에서 놓친 곳을 찾고 싶을 때 |
| `recurrence-prevention` | 같은 실수가 두 번째로 났을 때 |
| `audit-harness-fit` | `CLAUDE.md`와 규칙이 불어났거나 모델을 바꿨을 때 |

```bash
npx skills add uzysjung/uzys-agent-harness --skill north-star -a claude-code
npx skills add uzysjung/uzys-agent-harness --list    # 전체 보기
```

공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)로 설치합니다. `-a` 뒤에는 쓰는 에이전트 이름을 넣으세요([자세히](docs/USAGE.md#one-skill-without-the-harness)).

</details>

## 더 보기

[사용 안내](docs/USAGE.md)(영문) · [도구별 지원](docs/COMPATIBILITY.md)(영문) · [보안](SECURITY.md)(영문) · [방향](docs/NORTH_STAR.md) · [측정 기록](docs/METRICS.md) · [설계 결정](docs/decisions/)

버그 제보와 제안은 [이슈](https://github.com/uzysjung/uzys-agent-harness/issues)로 받습니다. MIT 라이선스입니다.
