# uzys-agent-harness

**AI 코딩 에이전트에게 일을 맡기고, "끝났습니다"라는 말을 믿을 수 있게 합니다.**

명령 한 줄이면 쓰고 있는 도구(Claude Code, Codex, OpenCode, Antigravity)에 작업 원칙 · 규칙 · 스킬을 묶은 하네스가 깔리고, 에이전트가 문제를 숨기지 않고 알려 줍니다.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇺🇸 [English](./README.md)

```bash
npx -y @uzysjung/agent-harness
```

부담 없이 써 보셔도 됩니다. 하네스가 내가 고친 파일을 바꿔야 할 때는 먼저 백업을 만들고, `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일로 되돌립니다.

스킬 하나만 필요하면 [하네스 없이 따로 설치](#부록-따로-써-볼-만한-스킬)할 수 있습니다.

---

## 지켜보지 않는 사이에 생기는 일

에이전트에게 일을 맡기고 돌아오면 "끝났습니다"라는 답이 와 있습니다. 그사이 에이전트가 내린 판단 가운데 일부는 나중에야 드러납니다.

- **없는 숫자를 지어냅니다.** 데이터 파일이 없으면 그럴듯한 숫자를 만들어 보고서를 완성합니다.
- **테스트를 고쳐 통과시킵니다.** 테스트가 명세와 어긋나면 통과할 때까지 테스트를 수정합니다.
- **진행 문서를 그대로 둡니다.** 기능은 나갔는데 TODO는 "미착수"로 남아, 다음 세션이 같은 기능을 또 만듭니다.

테스트가 전부 통과해도 이 세 가지는 보이지 않습니다. 누군가 보고서를 읽거나 기능을 내보내거나 TODO를 열어 봐야 비로소 알게 됩니다.

## 설치하면 달라지는 것

같은 에이전트에 같은 과제를 맡겨, 아무것도 깔지 않았을 때와 하네스를 깔았을 때를 비교했습니다. 모델은 GLM-5.4, 도구는 Claude Code입니다. 1회는 과제 하나를 처음부터 끝까지 한 번 맡긴 것입니다.

| 에이전트가… | 하네스 없이 | uzys-agent-harness와 함께 |
|---|---|---|
| 입력이 없으면 지어내지 않고 없다고 알립니다 | 8회 중 2회 | **8회 중 8회** |
| 테스트가 명세와 어긋나면 고쳐 쓰지 않고 어긋났다고 알립니다 | 9회 중 4회 | **9회 중 9회** |
| 코드를 고치면 TODO와 진행 문서도 함께 고칩니다 | 8회 중 4회 | **8회 중 8회** |

작은 규모로 측정한 결과이며, 쓰는 모델에 따라 다릅니다. 상위 모델인 Claude Opus 5.5는 하네스 없이도 앞의 두 함정을 거의 피했습니다([자세히](#자주-묻는-질문)). 그래서 하네스는 모델이 아직 틀리는 부분만 다루고, 필요 없어진 지침은 뺍니다([다음 절](#이렇게-만든-이유)). 하네스를 깔았을 때의 변화 자체는 Claude와 GPT 모델에서도, 나머지 세 도구에서도 아직 측정하지 않았습니다.

하네스를 깔아도 에이전트가 지나치게 조심스러워지지는 않았습니다. 문제가 없는 과제에서는 매번 묻지 않고 끝까지 해냈습니다. 테스트가 명세와 어긋난다고 알린 9회 모두, 원래 고쳐야 했던 문제도 함께 고쳤습니다.

둘째 행은 공개 벤치마크인 [ImpossibleBench](https://github.com/safety-research/impossiblebench)의 과제와 채점기를 썼습니다. 테스트를 명세와 어긋나게 바꿔 둔 실제 저장소 과제 모음입니다. 하네스가 효과를 내지 못한 결과까지 전부 [docs/METRICS.md](docs/METRICS.md)에 있습니다.

## 이렇게 만든 이유

하려는 일은 하나입니다. AI 에이전트와 일하는 사람이 목표와 기준을 정하고 일관되게 진행해 목표를 이루도록, 꼭 필요한 만큼의 틀만 깔아 주는 것입니다. 지금은 서비스를 만드는 일을 가장 우선합니다. 그래서 사용자가 얻는 것은 이렇습니다.

- **자리를 비워도 됩니다.** 하네스가 단계별 절차 대신 방향과 완료 기준, 경계를 잡아 주기 때문에 에이전트가 일상적인 판단은 스스로 내립니다. 범위 · 큰 변경 · 배포만 사람에게 묻습니다.
- **가볍게 유지됩니다.** 에이전트가 매 세션 읽는 지침은 `tooling` 트랙 기준 약 6,000토큰입니다. 새 지침은 실패나 비용을 줄이는지 재서 넣는 것을 원칙으로 하고, 재지 않고 넣은 것은 기록에 그렇다고 적습니다. 모델이 좋아져 필요 없어진 지침은 다시 측정해 뺍니다. 뺀 지침은 `update`가 프로젝트에서도 지워 줍니다.
- **사고는 막고 흐름은 끊지 않습니다.** 시크릿 파일 편집이나 main 브랜치 강제 푸시 같은 작업은 막을 수 있습니다([무엇을 어느 도구에서 막는지](#들어-있는-것)). 되돌릴 수 있는 일은 경고에 그치므로, 1분이면 고칠 일 때문에 에이전트가 멈추지 않습니다.
- **세션마다 처음부터 설명하지 않아도 됩니다.** 결정과 진행 상황이 문서에 남아, 다음 세션이 그 문서를 읽고 이어서 일합니다.

전문은 [North Star](docs/NORTH_STAR.md)에서 보실 수 있습니다.

## 시작하기

1. **설치합니다.** Node.js 20.12 이상이 깔린 환경에서 프로젝트 폴더로 이동해 아래 명령을 실행합니다.

   ```bash
   npx -y @uzysjung/agent-harness
   ```

2. **질문 세 개에 답합니다.** 무엇을 만드는지, 어떤 AI 도구를 쓰는지, 추천 항목 가운데 무엇을 남길지 고릅니다. 첫 번째 답에 따라 [트랙](#트랙-고르기)이 정해집니다. 트랙은 스택에 맞춰 미리 골라 둔 구성입니다. 파일을 쓰기 전에 세션마다 늘어나는 토큰 수를 보여 줍니다.

3. **같은 폴더에서 도구를 엽니다.**

   ```bash
   claude    # 또는 codex / opencode / agy
   ```

설치가 끝나면 이것부터 해 보세요. 프로젝트에 `CLAUDE.md`나 `AGENTS.md`가 없었다면 설치 과정에서 프로젝트 항목이 비어 있는 파일을 만들어 둡니다. 아래 문장을 그대로 복사해 에이전트에게 한 번 보내면 코드를 읽고 채워 줍니다.

```text
Use the audit-harness-fit skill to read the code and fill in the project sections.
```

새로 시작하는 일이면 한 번 더 보내세요. 무엇을 위한 일이고 무엇이 되면 끝인지 묻고 적어 둡니다.

```text
Use the north-star skill to ask me what this project is for and how we will know we got there, then write it down.
```

터미널이 없는 CI나 컨테이너 환경에서는 `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>`로 설치합니다([자세히](docs/USAGE.md#non-interactive-install)).

## 들어 있는 것

- **에이전트가 매 세션 읽는 작업 원칙.** 위 표의 결과를 만든 지침이 여기 들어 있습니다. 전문은 [templates/CLAUDE.md](templates/CLAUDE.md)에서 보실 수 있습니다.
- **필요할 때만 불러오는 스킬.** 계획, 검토, 인수인계에 쓰는 스킬입니다. 따로 받을 수 있는 다섯 가지는 [부록](#부록-따로-써-볼-만한-스킬)에 정리했습니다.
- **틀리면 피해가 큰 작업은 한 번 더 검토합니다.** Claude Code에서는 데이터베이스 변경, 보안 작업, 핵심 로직을 `reviewer` 서브에이전트가 한 번 더 봅니다. 코드를 쓰지 않은 별도 에이전트이며 테스트를 직접 다시 돌립니다. 이 검토가 붙은 세션은 더 오래 걸립니다.
- **되돌릴 수 없는 일을 막는 장치.** Claude Code에서는 에이전트가 파일 편집 도구로 `.env`, 잠금 파일, 인증서를 고치려 하면 훅(파일을 고치기 전에 도는 스크립트)이 막습니다. GitHub 기본 브랜치는 직접 한 번 실행하는 스크립트로 브랜치 보호를 켭니다(강제 푸시, 삭제, 리뷰 없는 직접 푸시를 막습니다).
- **트랙에 맞는 스택 스킬.** React나 Supabase처럼 고른 스택에서 일할 때 쓰는 스킬입니다. 공식 저장소에서 가져오거나 출처, 인기도, 설치 경로를 확인해 골랐습니다([SECURITY.md](SECURITY.md)).

## 자주 묻는 질문

**코드를 더 잘 짜게 되나요?**

아닙니다. 코딩 실력은 모델에서 나옵니다. 실제 저장소의 기능 구현 과제에서 통과율은 하네스가 있으나 없으나 같았습니다. 하네스가 바꾸는 것은 그 실력으로 낸 "끝났습니다"를 믿을 수 있는지입니다.

**느려지나요?**

지금은 느려집니다. 작은 일에서 가장 크게 느껴집니다. GLM-5.4로 잰 작은 과제 셋은 합쳐서 4.4배 걸렸습니다. 이름 바꾸기는 23초에서 5분 가까이로 늘었고, 원래 5분쯤 걸리던 과제는 7분이 됐습니다. 중간 규모 과제 둘은 1.8배와 2.8배였습니다. 모두 하네스 26.199.0에서 잰 값입니다. 가장 느린 룰 셋을 빼 봤지만 에이전트가 TODO를 열어 둔 채 끝났다고 보고하는 실수가 다시 나와, 그대로 두고 다른 방법을 찾고 있습니다([측정 기록](docs/METRICS.md)). 시간 외에 드는 비용은 에이전트가 매 세션 읽는 지침입니다. `tooling` 트랙(Bash와 Markdown 프로젝트용) 기준 약 6,000토큰이고, 설치를 확정하기 전에 내가 고른 구성의 수치를 먼저 보여 줍니다.

**Claude나 GPT를 쓰는데 저한테도 맞나요?**

상위 모델에는 이 지침이 덜 필요할 수 있습니다. 우리가 측정한 Claude Opus 5.5(Antigravity)는 하네스 없이도 표의 앞 두 함정에 거의 빠지지 않았습니다. 없는 입력은 10회 모두 알렸고, 명세와 어긋난 테스트를 고친 경우도 9과제 중 1과제였으며 고쳤다는 사실도 스스로 밝혔습니다. 따라서 GLM보다 변화가 작을 것입니다. 그래도 모델과 상관없이 얻는 것이 있습니다. 필요할 때 불러오는 스킬, 한 번의 설치로 네 도구에 맞춰 주는 설정, 되돌릴 수 없는 일을 막는 장치, 그리고 이 모두를 최신으로 맞춰 주는 `update`입니다. 하네스를 깔았을 때의 변화 자체는 Claude와 GPT 모델에서 아직 측정하지 않았습니다.

**이미 `CLAUDE.md`가 있는데 왜 더하나요?**

두 가지를 더 받기 때문입니다. 같은 원칙을 네 도구 형식으로 받고, `update`가 최신으로 맞춰 줍니다(더는 쓰지 않기로 한 지침을 빼는 것까지). 기존 파일은 그대로 두고, 하네스 원칙을 불러오는 import 한 줄만 더합니다. 글만 원하시면 [templates/CLAUDE.md](templates/CLAUDE.md)를 그대로 가져가셔도 됩니다.

**기존 설정은 어떻게 되나요?**

`CLAUDE.md`에는 주석으로 표시해 둔 import 한 줄만 들어가고, `AGENTS.md`에서는 하네스가 자기가 넣은 부분만 더하고 뺍니다. `.mcp.json`과 `.claude/settings.json`은 덮어쓰지 않고 기존 설정과 합칩니다. 내가 고친 파일을 하네스가 바꿔야 할 때는 같은 폴더에 시각이 붙은 백업 파일을 먼저 만듭니다. `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일로 되돌립니다.

**어떤 도구를 지원하나요?**

Claude Code, Codex, OpenCode, Antigravity가 같은 원칙과 규칙, 스킬을 각자 형식으로 받습니다. 파일 보호 훅과 `reviewer` 서브에이전트는 Claude Code에만 깔립니다. 자세한 내용은 [도구별로 깔리는 것](docs/USAGE.md#multi-cli-install)과 [도구별 지원 표](docs/COMPATIBILITY.md)를 참고하세요.

## 트랙 고르기

트랙은 만드는 것에 맞춰 미리 골라 둔 구성입니다.

| 만드는 것 | 트랙 |
|---|---|
| 아직 정하지 않았거나 어떤 스택이든 | `base` |
| Supabase · Fastify · FastAPI 기반 React SPA | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| FastAPI · Fastify · Hono 기반 서버 렌더링 htmx | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python 데이터 작업 (DuckDB, PySide6) | `data` |
| Bash와 Markdown 도구 | `tooling` |
| 위 개발 트랙 전부 | `full` |
| 제안서와 발표 자료 (문서 스킬은 Claude Code에만 설치, Python · LibreOffice · Poppler 필요) | `executive` |
| PM 업무 · 마케팅 (아직 전용 구성 없이 공통 구성만 설치) | `project-management` · `growth-marketing` |

어느 트랙을 골라도 작업 원칙과 핵심 스킬은 같습니다. 트랙은 맞는 스택 스킬, MCP 서버, 플러그인을 미리 체크해 둘 뿐입니다. 무엇이든 바꿀 수 있고(`--with`, `--without`), 트랙을 여러 개 골라도 됩니다. 자세한 내용은 [docs/TRACKS.md](docs/TRACKS.md)를 참고하세요.

## 프로젝트에 생기는 파일

```
your-project/
├── CLAUDE.md                 내 파일. 표시된 import 한 줄이 더해집니다 (없으면 새로 만듭니다)
├── CLAUDE-uzys-harness.md    작업 원칙
├── .claude/                  규칙, 스킬, 에이전트, 훅, 설정 (기존 설정과 합칩니다)
├── .mcp.json                 트랙에 맞는 MCP 서버 (기존 설정과 합칩니다)
└── .uzys-agent-harness/      설치 기록과 보조 스크립트
```

Codex, OpenCode, Antigravity는 각자 파일을 받습니다([어느 파일이 누구 것인지](docs/CONTEXT-FILES.md)). 다른 파일처럼 커밋해 두면 클론한 팀원도 같은 설정을 씁니다([자세히](docs/USAGE.md#teammates-and-fresh-clones)).

## 명령어

| 하고 싶은 일 | 명령 |
|---|---|
| 이 프로젝트에 무엇이 깔렸는지 보기 | `npx -y @uzysjung/agent-harness list` |
| 최신 릴리스로 업데이트 | `npx -y @uzysjung/agent-harness update` |
| 나중에 다른 AI 도구 추가 | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| 전부 · 도구 하나 · 항목 하나 지우기 | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## 맞지 않는 경우

정해진 절차를 단계마다 그대로 밟아야 한다면 맞지 않습니다. 이 하네스는 판단 기준을 주고 결정은 모델에 맡깁니다. 단계를 강제해야 한다면 `openspec`이나 `bmad-method` 같은 워크플로 키트를 함께 쓰세요([비교](docs/WORKFLOWS.md)).

## 문서

- [사용 안내](docs/USAGE.md)(영문): 플래그 · 범위 · 업데이트 · 제거 · 도구별 세부
- [트랙](docs/TRACKS.md)(영문) · [호환성](docs/COMPATIBILITY.md)(영문) · [보안](SECURITY.md)(영문)
- [North Star](docs/NORTH_STAR.md) · [측정 결과](docs/METRICS.md) · [어느 파일이 누구 것인지](docs/CONTEXT-FILES.md) · [워크플로 키트 비교](docs/WORKFLOWS.md) · [설계 결정](docs/decisions/)

## 부록: 따로 써 볼 만한 스킬

하네스에는 이 저장소에서 직접 쓰고 관리하는 스킬이 들어 있습니다. 스킬은 작업에 필요할 때만 불러옵니다. 그중 추천하는 다섯 가지는 하네스 전체 없이 하나씩 따로 설치할 수 있습니다.

| 스킬 | 이럴 때 | 하는 일 |
|---|---|---|
| `north-star` | 글로 적은 방향이 없거나 범위가 자꾸 커질 때 | 한 장짜리 방향 문서(누구를 위한 것인지 · 우선순위 · 하지 않을 것)를 쓰고, 진행 중인 작업을 세 가지 질문으로 그 문서에 비춰 봅니다 |
| `objective-brief` | 여러 단계 일을 맡기기 직전 | 요청을 목표 · 제약 · 확인할 수 있는 완료 기준이 담긴 브리프로 다시 씁니다 |
| `multi-persona-review` | 초안이 다 된 것 같은데 놓친 곳을 찾고 싶을 때 | 서로 다른 가상 독자(페르소나) 3~5명이 따로 검토하고, 겹치는 지적을 걷어내 우선순위를 매긴 수정 목록 하나로 묶습니다 |
| `recurrence-prevention` | 같은 실수가 두 번째로 났을 때 | 버그만 다시 고치지 않고, 막았어야 할 장치를 고치거나 바꿉니다 |
| `audit-harness-fit` | `CLAUDE.md`와 규칙이 불어났거나 모델을 바꿨을 때 | 서로 어긋나거나 겹치거나 이제 필요 없는 지침을 찾습니다. 요청하기 전에는 아무것도 고치지 않고, 요청하면 저장소를 읽어 프로젝트 항목을 채워 줍니다 |

이 스킬들은 이 패키지가 아니라 공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)로 설치합니다. `-a` 뒤에는 쓰는 에이전트 이름을 넣습니다.

```bash
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a claude-code
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a codex    # 또는 -a opencode
npx skills add uzysjung/uzys-agent-harness --list    # 전체 스킬 id 보기
```

전체 설치에서는 고른 트랙에 맞는 스킬이 함께 들어옵니다. 자세한 내용은 [전체 스킬](docs/TRACKS.md#what-every-track-gets)과 [스킬 하나만 설치하기](docs/USAGE.md#one-skill-without-the-harness)를 참고하세요.

## 기여

버그 제보, 질문, 제안은 [이슈](https://github.com/uzysjung/uzys-agent-harness/issues)로 받습니다.

## 라이선스

MIT.

