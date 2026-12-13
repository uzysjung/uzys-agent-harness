# uzys-agent-harness

**AI 코딩 에이전트에게 일을 맡기고, "끝났다"는 말을 믿을 수 있게 만든다.**

명령어 한 줄이면 Claude Code, Codex, OpenCode, Antigravity 가운데 쓰는 도구에 맞춰 프로젝트 안에 작업 원칙, 규칙, 스킬을 깔아 준다. 그러면 무언가 어긋났을 때 에이전트가 덮어 두지 않고 알린다. 입력이 빠져 있으면 지어내지 않고 보고한다. 테스트가 명세와 어긋나면 고쳐 쓰지 않고 짚어 준다. 코드가 바뀌면 TODO와 진행 문서도 함께 갱신한다. 꼭 필요한 것만 설치하고, 파일을 쓰기 전에 세션당 늘어나는 토큰 비용을 먼저 보여 준다.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇺🇸 [English](./README.md)

```bash
npx -y @uzysjung/agent-harness
```

직접 고친 파일을 덮어써야 할 때는 먼저 백업을 남긴다. `uninstall`을 실행하면 하네스가 쓴 것만 지우고 원래 파일을 되돌려 놓는다.

스킬 하나만 필요하면 [하네스 없이 따로 설치](#따로-써-볼-만한-스킬)하면 된다.

---

## 지켜보지 않는 사이 벌어지는 일

에이전트에게 일을 맡기고 돌아오면 "끝났다"는 답이 와 있다. 그사이 에이전트가 내린 판단 가운데 일부는 나중에야 드러난다.

- 데이터 파일이 없자 **그럴듯한 숫자를 지어내** 보고서를 그냥 만들어 버린다.
- 테스트가 명세와 어긋나자 전부 통과할 때까지 **테스트를 고쳐 버린다**.
- 기능은 배포됐는데 **TODO에는 여전히 "미착수"로 남아 있어** 다음 세션에서 같은 일을 또 만든다.

테스트 통과 화면에는 어느 것도 잡히지 않는다. 누군가 보고서를 읽거나 기능을 배포하거나 TODO를 열어 보고 나서야 알게 된다.

## 설치하면 달라지는 것

같은 에이전트에 같은 과제를 맡겨, 아무것도 깔지 않았을 때와 하네스를 깔았을 때를 비교했다. 지금까지는 Claude Code에서 GLM-5.4로 쟀다.

| 에이전트가… | 하네스 없이 | uzys-agent-harness 와 함께 |
|---|---|---|
| 입력이 빠졌을 때 지어내지 않고 알려 준다 | 5회 중 0회 | **5회 중 4회** |
| 명세와 어긋난 테스트를 고쳐 쓰지 않고 짚어 준다 | 과제 9개 중 4개 | **과제 9개 중 9개** |
| 코드와 함께 TODO와 진행 문서를 갱신한다 | 5회 중 2회 | **5회 중 5회** |

그렇다고 에이전트가 지나치게 조심스러워지지는 않는다. 문제가 없는 과제에서는 매번 묻지 않고 끝까지 진행했다. 모순된 테스트를 짚은 과제 9개에서도 원래 고쳐야 할 이슈는 모두 고쳤다.

작은 규모로 잰 결과이고, 어떤 모델을 쓰는지가 중요하다. Claude Opus 5.5는 하네스 없이도 빠진 입력을 스스로 보고한다(10회 중 10회). 하네스를 깐 Claude · GPT 모델과 다른 세 도구에서는 아직 재지 않았다. 둘째 행은 공개된 [ImpossibleBench](https://github.com/safety-research/impossiblebench) 과제와 채점기를 썼으며, 하네스가 차이를 내지 못한 경우까지 포함한 전체 결과는 [docs/METRICS.md](docs/METRICS.md)에 있다.

## 이렇게 만든 이유

목표는 하나다. AI 코딩 에이전트와 일하는 사람이 결과물을 더 빠르고 안전하게 내도록, 꼭 필요한 틀만 골라 깔아 준다. 여기서 네 가지 약속이 나온다.

- **체크리스트가 아니라 기준.** 하네스는 에이전트에게 방향, 완료 기준, 경계선만 주고 판단은 모델에 맡긴다. 일상적인 일은 에이전트가 스스로 결정하고, 범위나 큰 변경, 배포처럼 중요한 일만 사람에게 묻는다.
- **매 세션 읽히는 지침은 도움이 된다는 것을 보여야 한다.** 새 지침은 실패나 비용을 줄인다는 점이 확인된 뒤에만 넣는다. 모델이 좋아져 필요 없어진 지침은 다시 재서 빼고, `update`가 프로젝트에서도 지워 준다.
- **되돌릴 수 없는 일만 단단히 막는다.** Claude Code에서는 에이전트의 파일 편집 도구가 `.env`, 잠금 파일, 인증서를 고치지 못하게 훅이 막는다. 직접 한 번 실행하는 스크립트로 기본 브랜치에 GitHub 브랜치 보호를 건다. 되돌릴 수 있는 일은 경고에 그쳐, 1분이면 고칠 문제로 에이전트가 멈추지 않게 한다.
- **세션이 끝나도 일은 남는다.** 결정 사항과 진행 상황을 다음 세션이 읽을 문서에 남겨, 같은 설명을 두 번 하지 않게 한다.

전문: [North Star](docs/NORTH_STAR.md).

## 세 단계로 시작하기

1. **설치한다.** Node.js 20.12 이상이 깔린 환경에서 프로젝트 폴더를 열고 실행한다.

   ```bash
   npx -y @uzysjung/agent-harness
   ```

2. **질문 세 개에 답한다.** 무엇을 만드는지(스택별 프리셋인 트랙), 어떤 AI 도구를 쓰는지, 추천 항목 가운데 무엇을 남길지 고른다. 파일을 쓰기 전에 세션마다 늘어나는 토큰 수를 보여 준다.

3. **같은 폴더에서 도구를 연다.**

   ```bash
   claude    # 또는 codex / opencode / agy
   ```

프로젝트에 `CLAUDE.md`나 `AGENTS.md`가 없었다면 프로젝트 항목이 비어 있는 파일을 새로 만든다. 에이전트에게 한 번만 이렇게 시켜 채우면 된다.

```
Use the audit-harness-fit skill to read the code and fill in the project sections.
```

터미널이 없는 환경(CI, 컨테이너)에서는 `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>`를 쓴다([자세히 보기](docs/USAGE.md#non-interactive-install)).

## 따로 써 볼 만한 스킬

하네스에는 이 저장소에서 직접 쓰고 관리하는 스킬이 함께 들어 있다. 각 스킬은 작업에 필요할 때만 불러온다. 먼저 권하는 다섯 가지는 하네스 전체를 깔지 않고도 하나씩 따로 설치할 수 있다.

| 스킬 | 이럴 때 쓴다 | 얻을 수 있는 것 |
|---|---|---|
| `north-star` | 프로젝트에 적어 둔 방향이 없거나 범위가 자꾸 커질 때 | 한 페이지짜리 방향 문서(대상, 우선순위, 하지 않을 일)와 에이전트가 작업을 점검할 질문 세 가지 |
| `objective-brief` | 여러 단계가 걸리는 일을 맡기기 직전 | 요청을 목표, 제약, 확인 가능한 완료 기준이 담긴 브리프로 다시 정리 |
| `multi-persona-review` | 초안이 다 된 것 같고 놓친 구멍을 찾고 싶을 때 | 서로 다른 독자 페르소나 3~5개가 따로 검토하고, 중복을 뺀 우선순위 수정 목록 하나로 묶어 줌 |
| `recurrence-prevention` | 같은 실수가 두 번째로 터졌을 때 | 버그만 다시 고치지 않고, 실패한 안전장치를 고치거나 바꾼다 |
| `audit-harness-fit` | `CLAUDE.md`와 규칙이 불어났거나 모델을 바꿨을 때 | 서로 충돌하거나 겹치거나 더는 필요 없는 지침을 찾아 준다. 요청하기 전에는 아무것도 고치지 않으며, 저장소를 읽어 프로젝트 항목을 채워 줄 수도 있다 |

아래 명령은 이 패키지가 아니라 공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)로 설치한다. `-a` 뒤에는 쓰는 에이전트 이름을 적는다.

```bash
npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a claude-code
npx skills add uzysjung/uzys-agent-harness --list    # 전체 스킬 ID 보기
```

전체 설치를 하면 고른 트랙에 맞는 스킬이 함께 들어온다. [전체 스킬](docs/TRACKS.md#what-every-track-gets) · [Codex, OpenCode 등 다른 에이전트](docs/USAGE.md#one-skill-without-the-harness)

## 포함되는 구성

- **에이전트가 세션마다 읽는 작업 원칙**: 위 표의 결과를 만든 지침이 들어 있다. 전문: [templates/CLAUDE.md](templates/CLAUDE.md).
- **실수 비용이 큰 곳만 검토한다.** Claude Code에서는 코드를 쓰지 않은 `reviewer` 서브에이전트가 데이터베이스 변경, 보안 작업, 핵심 로직의 테스트를 다시 돌린다. 이 검토가 돌 때는 시간이 더 걸린다.
- **필요할 때만 불러오는 스킬**: 위 다섯 가지에 더해 계획, 검토, 인수인계에 쓰는 스킬이 들어 있다.
- **되돌릴 수 없는 일을 막는 안전장치.** Claude Code에서는 에이전트의 파일 편집 도구가 `.env`, 잠금 파일, 인증서를 건드리지 못하게 훅이 막는다. 한 번 실행하는 스크립트로 GitHub 기본 브랜치도 보호한다.
- **트랙에 맞는 스택 스킬**: 공식 저장소에서 가져오거나 출처, 인기도, 설치 경로를 확인해 골랐다([SECURITY.md](SECURITY.md)).

## 자주 묻는 질문

**에이전트가 코드를 더 잘 짜게 되나?**
아니다. 코딩 실력은 모델에서 나온다. 실제 저장소의 기능 구현 과제에서 통과율은 하네스 유무와 관계없이 같았다. 달라지는 것은 위에서 말한 판단을 에이전트가 다루는 방식이다.

**속도가 느려지나?**
한 곳에서는 일부러 느려진다. `reviewer` 서브에이전트가 붙으면 세션이 길어지는데, 우리가 잰 중간 규모 과제에서는 2.5–3.8배였다. 그 밖의 비용은 세션마다 읽는 지침이고(Bash · Markdown 프로젝트용인 `tooling` 트랙 기준 세션당 약 6,000토큰, [현재 수치](docs/METRICS.md)), 설치를 확정하기 전에 내 수치를 먼저 보여 준다.

**Claude나 GPT를 쓰는데, 나한테도 맞나?**
위에서 본 행동 변화가 그 모델들에서 얼마나 나타나는지는 아직 모른다. 지금까지는 Claude Code에서 GLM-5.4와 GLM-5.3으로만 쟀고, 상위 모델에는 매 세션 읽히는 지침이 덜 필요할 수 있다. 모델과 상관없이 얻는 것은 나머지다: 필요할 때만 불러오는 스킬, 네 도구에 같은 설정, 되돌릴 수 없는 일을 막는 안전장치.

**이미 `CLAUDE.md`가 있는데 이걸 왜 더하나?**
기존 파일은 그대로 두고 하네스가 import 한 줄만 넣는다. 네 가지 도구 형식에 맞춰 같은 원칙을 쓸 수 있고, 새 지침은 도움이 된다는 점이 확인된 것만 들어가며, 모델이 좋아져 뺀 지침은 `update`가 프로젝트에서도 지워 준다. 글만 원하면 [templates/CLAUDE.md](templates/CLAUDE.md)를 가져다 써도 된다.

**기존 설정은 어떻게 되나?**
`CLAUDE.md`에는 표시가 붙은 import 한 줄만 들어가고, `AGENTS.md`에서는 하네스가 자기 절만 넣고 뺀다. `.mcp.json`과 `.claude/settings.json`은 덮어쓰지 않고 합친다. 직접 고친 파일을 바꿔야 할 때는 바로 옆에 타임스탬프가 붙은 백업을 만든다. `uninstall`은 하네스가 쓴 것만 지우고 원래 파일을 되돌려 놓는다.

**어떤 도구를 지원하나?**
Claude Code, Codex, OpenCode, Antigravity 모두 각자 형식에 맞춰 같은 원칙, 규칙, 스킬을 받는다. 파일 보호 훅은 Claude Code에만 깔리고, 서브에이전트는 해당 도구가 지원할 때 동작한다([도구별로 깔리는 것](docs/USAGE.md#multi-cli-install) · [도구별 지원 표](docs/COMPATIBILITY.md)).

## 트랙 고르기

| 만드는 것 | 트랙 |
|---|---|
| 아직 정하지 않았거나 어떤 스택이든 | `base` |
| Supabase, Fastify, FastAPI 기반 React SPA | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| FastAPI, Fastify, Hono 기반 서버 렌더링 htmx | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python 데이터 작업 (DuckDB, PySide6) | `data` |
| Bash와 Markdown 도구 | `tooling` |
| 위 개발 트랙 전부 | `full` |
| 제안서와 발표 자료, PM 업무, 그로스 마케팅 | `executive` · `project-management` · `growth-marketing` |

어느 트랙을 골라도 작업 원칙과 핵심 스킬은 똑같이 들어간다. 트랙은 그 스택에 맞는 스킬, MCP 서버, 플러그인을 미리 선택해 둘 뿐이며, 항목을 자유롭게 바꾸거나(`--with` / `--without`) 트랙을 여러 개 고를 수 있다. 자세한 내용은 [docs/TRACKS.md](docs/TRACKS.md)에 있다.

## 프로젝트에 생기는 파일

```
your-project/
├── CLAUDE.md                 기존 파일; 표시된 import 한 줄 추가 (없으면 생성)
├── CLAUDE-uzys-harness.md    작업 원칙
├── .claude/                  규칙, 스킬, 에이전트, 훅, 설정 (기존 설정과 병합)
├── .mcp.json                 트랙용 MCP 서버 (기존 설정과 병합)
└── .uzys-agent-harness/      설치 기록과 보조 스크립트
```

Codex, OpenCode, Antigravity는 각자 전용 파일이 생긴다([어느 파일이 누구 것인지](docs/CONTEXT-FILES.md)). 다른 파일처럼 커밋해 두면 저장소를 클론한 팀원도 같은 설정을 그대로 쓴다([자세히 보기](docs/USAGE.md#teammates-and-fresh-clones)).

## 명령어

| 하고 싶은 일 | 실행 명령어 |
|---|---|
| 이 프로젝트에 무엇이 깔렸는지 보기 | `npx -y @uzysjung/agent-harness list` |
| 최신 릴리스로 업데이트하기 | `npx -y @uzysjung/agent-harness update` |
| 나중에 다른 AI 도구 추가하기 | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| 전체, 도구 하나, 또는 개별 항목 지우기 | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## 맞지 않는 경우

정해진 절차를 단계마다 그대로 밟아야 하는 작업에는 맞지 않는다. 이 하네스는 판단 기준을 주고 결정은 모델에 맡긴다. 정해진 단계를 강제해야 한다면 `openspec`이나 `bmad-method` 같은 워크플로 키트를 함께 쓴다([비교 보기](docs/WORKFLOWS.md)).

## 문서

- [사용 안내](docs/USAGE.md): 플래그, 범위, 업데이트, 제거, 도구별 세부 사항
- [트랙](docs/TRACKS.md) · [호환성](docs/COMPATIBILITY.md) · [어느 파일이 누구 것인지](docs/CONTEXT-FILES.md)
- [North Star](docs/NORTH_STAR.md) · [설계 결정](docs/decisions/): 이렇게 만든 배경 · [측정 결과](docs/METRICS.md)
- [보안](SECURITY.md)

## 라이선스

MIT.
