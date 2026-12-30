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

## uzys 스킬

맡긴 일을 다시 시키거나 되돌리지 않고, 남은 증거만 보고 다음 일로 넘어가는 것이 목표입니다. 그래서 직접 만들어 쓰면서 다듬은 스킬이 일의 처음부터 끝까지 필요한 순간에 붙습니다. 이름을 외우지 않아도 상황에 맞으면 에이전트가 불러 씁니다.

| 이럴 때 | 이렇게 돕습니다 |
|---|---|
| **방향을 정할 때** | 누구를 위해 무엇을 이루고 무엇은 하지 않을지 물어 한 장으로 정리합니다. 만드는 중에도 이 기준에 맞는지 살핍니다. (`north-star`) |
| **출시까지 갈 때** | 공통점 조사, 프로토타입, 출시 조건, 마일스톤, 구현을 여덟 단계로 이어 갑니다. 중요한 단계마다 확인을 받고 넘어갑니다. (`market-ready`) |
| **일을 맡길 때** | 목표와 맥락, 할 일과 하지 않을 일, 완료 기준을 작업 지시서로 정리합니다. 스스로 정할 일과 물어볼 일도 나눕니다. (`objective-brief`) |
| **할 일이 많아질 때** | GitHub 이슈로 나누고 순서를 정합니다. 결정한 내용과 이유도 이력으로 남습니다. (`gh-issue-workflow`) |
| **내가 결정해야 할 때** | 무엇이 달라지는지, 어떤 선택지가 있고 무엇을 추천하는지 알기 쉽게 설명합니다. (`user-centered-explanation`) |
| **빠진 것이 없나 볼 때** | 비슷한 서비스와 견주어 보고, 여러 사용자와 여러 AI 모델의 눈으로 검토합니다. (`audit-service-gaps` · `multi-persona-review` · `multi-model-debate`) |
| **끝났는지 확인할 때** | 테스트와 실행 결과로 판단합니다. Claude Code에서는 DB, 보안, 핵심 로직이 바뀌면 코드를 쓰지 않은 별도 에이전트가 다시 봅니다. (`reviewer`) |
| **세션이 바뀔 때** | 어디까지 했고 다음에 무엇을 할지 넘깁니다. 같은 설명을 되풀이하지 않아도 됩니다. (`compaction-handoff`) |
| **같은 실수가 또 났을 때** | 정말 되풀이된 실수인지 확인하고, 다시 나지 않도록 막는 방법을 고칩니다. (`recurrence-prevention`) |
| **지침이 불어났거나 모델을 바꿨을 때** | 서로 어긋나거나 필요 없어진 지침을 골라냅니다. (`audit-harness-fit`) |

스킬마다 무엇을 하고 어떻게 부르는지는 [uzys 스킬 안내](docs/SKILLS.md)에 있습니다.

## 스택별 구성

설치할 때 무엇을 만드는지 고르면 구성이 정해집니다. **필수**는 항상 깔리고, **추천**은 미리 체크돼 있어 원하면 뺄 수 있습니다.

| 스택 | 필수 | 추천 |
|---|---|---|
| **공통**<br>`base` | 작업 원칙, 규칙 5종(Git · 변경 관리 · 문서 · 테스트 · 배포), 구현 · 검토 에이전트\*, `.env` · 잠금 파일 · 인증서 편집 차단\* | uzys 스킬 15종, 최신 라이브러리 문서 조회(`context7`), GitHub Actions 틀 |
| **React + Supabase**<br>`csr-supabase` | 공통 + shadcn/ui로 화면을 만들고 검사하는 규칙 | React 패턴, shadcn/ui, 화면 디자인, 화면 전후 비교, Supabase · Postgres 스킬\*, 연결 도구(Supabase · Railway · Chrome) |
| **React + Fastify · FastAPI**<br>`csr-fastify`<br>`csr-fastapi` | 공통 + shadcn/ui로 화면을 만들고 검사하는 규칙 | React 패턴, shadcn/ui, 화면 디자인, 화면 전후 비교, 연결 도구(Railway · Chrome) |
| **Next.js**<br>`ssr-nextjs` | 공통 + shadcn/ui로 화면을 만들고 검사하는 규칙 | React 패턴, shadcn/ui, 화면 디자인, 화면 전후 비교, 연결 도구(Chrome) |
| **htmx + FastAPI · Fastify · Hono**<br>`ssr-htmx`<br>`ssr-htmx-fastify`<br>`ssr-htmx-hono` | 공통 + 백엔드에 맞춘 htmx · daisyUI 화면 규칙 | 화면 디자인, 연결 도구(Railway · Chrome) |
| **Python 데이터**<br>`data` | 공통 + 데이터 분석 에이전트\* | 시각화 · SQL 탐색 스킬\* |
| **CLI · 스크립트**<br>`tooling` | 공통 + macOS와 Linux에서 함께 도는 스크립트 규칙 | 공통과 같음 |
| **제안서 · 발표 자료**<br>`executive` | 작업 원칙, 규칙 3종(Git · 변경 관리 · 문서), 검토 에이전트\*, 파일 편집 차단\* | uzys 스킬 6종, `context7`, pptx · docx · xlsx · pdf 스킬\* |

\* Claude Code에만 깔립니다. 여러 스택을 함께 골라도 됩니다. 개발 스택을 한꺼번에 까는 `full`과 더할 수 있는 항목은 [트랙 안내](docs/TRACKS.md)(영문)에 있습니다.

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

[uzys 스킬 안내](docs/SKILLS.md) · [사용 안내](docs/USAGE.md)(영문) · [도구별 지원](docs/COMPATIBILITY.md)(영문) · [보안](SECURITY.md)(영문) · [방향](docs/NORTH_STAR.md) · [측정 기록](docs/METRICS.md) · [다른 워크플로와 비교](docs/WORKFLOWS.md) · [설계 결정](docs/decisions/)

버그 제보와 제안은 [이슈](https://github.com/uzysjung/uzys-agent-harness/issues)로 받습니다. MIT 라이선스입니다.
