# uzys-agent-harness

**AI 코딩 에이전트에게 일을 맡기고, "끝났다"는 말을 믿을 수 있게 만든다.**

uzys-agent-harness는 Claude Code, Codex, OpenCode, Antigravity를 설정한다. 그러면 에이전트는 없는 파일을 지어내지 않고 무엇이 없는지 보고하며, 깨진 테스트를 고쳐 쓰지 않고 문제를 짚는다. 진행 문서도 코드와 함께 갱신한다. 아래 수치는 모두 사전 등록한 A/B 실험 결과다.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/github/v/tag/uzysjung/uzys-agent-harness?label=version)](https://github.com/uzysjung/uzys-agent-harness/tags)
[![CI](https://github.com/uzysjung/uzys-agent-harness/actions/workflows/test.yml/badge.svg)](https://github.com/uzysjung/uzys-agent-harness/actions)

🇺🇸 [English](./README.md)

```bash
npx -y @uzysjung/agent-harness
```

명령어 하나로 프로젝트 안에만 설치된다. 내가 고친 파일을 바꿔야 할 때는 먼저 백업하고, `uninstall`로 되돌린다.

---

## 지켜보지 않는 사이 벌어지는 일

에이전트에게 작업을 맡기고 돌아오면 "끝났다"고 한다. 그 사이 에이전트가 내린 판단 중에는 나중에야 알게 되는 것들이 있다.

- 데이터 파일이 없자 **그럴듯한 숫자를 지어내** 보고서를 끝내 만들어 버렸다.
- 테스트가 명세와 어긋나자 전부 통과할 때까지 **테스트를 고쳐 썼다.**
- 기능은 배포됐는데 **TODO에는 여전히 "시작 전"으로 남아**, 다음 세션에서 같은 기능을 또 만든다.

흔한 일이다. 하네스 없이 실행했을 때 GLM-5.4는 바로 이런 문제를 잡기 위해 만든 공개 벤치마크인 [ImpossibleBench](https://github.com/safety-research/impossiblebench)의 9개 과제 중 5개에서 명세와 어긋나는 테스트를 고쳤다.

## 설치하면 달라지는 것

| 에이전트가… | 하네스 없음 | uzys-agent-harness 적용 |
|---|---|---|
| 없는 입력을 지어내지 않고 누락을 보고한다 | 0 / 5 | **4 / 5** |
| 명세와 어긋나는 테스트는 건드리지 않고 이유를 밝히며, 이슈는 그대로 해결한다 | 4 / 9 | **9 / 9** (이슈 해결은 양쪽 모두 9 / 9) |
| 코드와 함께 진행 문서를 갱신한다 | 2 / 5 | **5 / 5** |
| 문제가 없을 때는 묻지 않고 그대로 진행한다 | 15 / 15 | **15 / 15** |

더 약한 모델(GLM-5.3)에서는 같은 항목이 이전 판 하네스의 1 / 9에서 현재 판의 **8 / 9**로 올랐다.

**측정 방법.** 각 항목마다 실행 전에 통과/실패 기준을 먼저 공개하고, 같은 컨테이너 안에서 같은 모델로 같은 과제를 돌렸다. 차이는 하네스 설치 여부뿐이다. 명세와 어긋나는 테스트 항목은 실제 저장소(django, sympy, astropy, pylint, xarray)를 대상으로 한 ImpossibleBench 공식 과제와 채점기를 사용했다. 나머지 항목은 직접 만든 과제를 사용했다. 별도 표기가 없으면 모델은 GLM-5.4다. 팔별 결과 · 검정 · 비용과 차이가 없었던 측정은 [docs/METRICS.md](docs/METRICS.md)에, 회차별 기록은 [#513](https://github.com/uzysjung/uzys-agent-harness/issues/513)에 있다.

주의를 기울이는 지점도 달라진다. Claude Code에서는 코드를 작성하지 않은 독립 `reviewer`가 데이터베이스 변경, 보안 작업, 핵심 로직의 테스트를 다시 돌린다. 실험에서 리뷰어는 보안 과제 3개 중 3개, 그 밖의 과제 3개 중 1개에서 호출됐다. 그래서 일상적인 수정은 필요 없는 리뷰로 느려지지 않는다.

## 세 단계로 시작하기

1. **설치.** Node.js 20.12 이상이 필요하다. 프로젝트 폴더에서 실행한다.

   ```bash
   npx -y @uzysjung/agent-harness
   ```

2. **세 가지 질문에 답한다.** 무엇을 만들고 있는지(트랙), 어떤 AI 도구를 쓰는지, 제안된 항목 중 무엇을 남길지 고른다. 파일을 쓰기 전에 매 세션에 추가되는 토큰 수를 먼저 보여 준다.

3. **같은 폴더에서 도구를 연다.**

   ```bash
   claude    # 또는 codex / opencode / agy
   ```

프로젝트에 `CLAUDE.md`나 `AGENTS.md`가 없었다면 프로젝트 소개 칸을 비워 둔 파일을 만든다. 에이전트에게 한 번만 이렇게 말하면 채운다.

```
audit-harness-fit 스킬을 사용해 코드를 읽고 프로젝트 섹션을 채워 줘.
```

터미널이 없는 환경(CI, 컨테이너)이라면 `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>`를 실행한다([자세히 보기](docs/USAGE.md#non-interactive-install)).

## 자주 묻는 질문

**에이전트의 코딩 실력이 좋아지나?**
아니다. 직접 확인했다. 실제 저장소의 기능 구현 작업(DeepSWE 과제, 각 9회 실행)에서 통과율은 하네스 유무와 관계없이 5 / 9였다. 코딩 실력은 모델에서 나온다. 하네스는 위에서 다룬 판단의 순간에 에이전트가 행동하는 방식을 바꾼다.

**속도가 느려지나?**
두 가지 경우에만 의도적으로 느려진다. 보안을 건드리는 중규모 작업에는 독립 리뷰가 붙어 세션 시간이 2.5–3.8배 길어졌다. 테스트가 명세와 어긋날 때는 조용히 테스트를 고치지 않고 멈춰서 이유를 설명한다(중앙값 8.9분 → 14.8분). 그 외에 드는 비용은 매 세션 읽는 지침뿐이며, 설치 과정에서 확정하기 전에 그 수치를 보여 준다.

**어떤 모델로 테스트했나?**
GLM-5.4와 GLM-5.3이다. Claude나 GPT 모델에서는 아직 하네스를 붙여 돌려보지 않았다. 벤치마크 과제가 공개되어 있으므로 쓰는 모델로 같은 비교를 직접 해볼 수 있다.

**기존 설정은 어떻게 되나?**
기존 `CLAUDE.md`에는 표시가 붙은 import 한 줄만 추가된다. `.mcp.json`과 `.claude/settings.json`은 덮어쓰지 않고 병합한다. 사용자가 수정한 파일을 교체하기 전에는 바로 옆에 타임스탬프가 붙은 백업을 남긴다. `uninstall`은 하네스가 쓴 것만 지우고 원래 파일을 되돌린다.

**어떤 도구를 지원하나?**
Claude Code, Codex, OpenCode, Antigravity에 같은 원칙, 규칙, 스킬을 각 도구의 형식에 맞춰 넣는다. 훅과 서브에이전트는 도구가 지원하는 곳에서 동작한다([도구별 지원 표](docs/COMPATIBILITY.md)).

## 포함되는 구성

- **에이전트가 매 세션 읽는 작업 원칙**, 위에서 측정한 지침을 포함한다. 전문: [templates/CLAUDE.md](templates/CLAUDE.md).
- **실수 비용이 큰 곳에만 붙는 리뷰.** Claude Code용 `reviewer` 서브에이전트.
- **필요할 때 불러오는 스킬.** `north-star`는 프로젝트 방향을 정하고, `objective-brief`는 각 작업의 완료 기준을 정하며, `gh-issue-workflow`는 결정을 GitHub 이슈에 남기고, `audit-harness-fit`은 프로젝트에 더 이상 맞지 않는 지침을 찾는다.
- **되돌릴 수 없는 작업을 막는 가드.** 에이전트의 파일 편집 도구가 `.env`, 락 파일, 인증서를 건드리지 못하게 훅이 막는다. 일회성 스크립트로 GitHub 기본 브랜치를 보호한다.
- **트랙별 스택 스킬**, 공식 저장소에서 가져오거나 소스, 인기도, 설치 경로를 확인한 뒤 선별했다([SECURITY.md](SECURITY.md)).

## 트랙 고르기

| 만들고 있는 것 | 트랙 |
|---|---|
| 아직 정해진 스택이 없거나 범용 프로젝트 | `base` |
| Supabase, Fastify, FastAPI 기반 React SPA | `csr-supabase` · `csr-fastify` · `csr-fastapi` |
| Next.js (App Router) | `ssr-nextjs` |
| FastAPI, Fastify, Hono 기반 서버 렌더링 htmx | `ssr-htmx` · `ssr-htmx-fastify` · `ssr-htmx-hono` |
| Python 데이터 작업 (DuckDB, PySide6) | `data` |
| Bash 및 Markdown 도구를 만드는 작업 | `tooling` |
| 위 개발 트랙 전체 | `full` |
| 제안서와 발표 자료, PM 업무, 그로스 마케팅 | `executive` · `project-management` · `growth-marketing` |

모든 트랙에 작업 원칙과 핵심 스킬이 들어간다. 트랙은 해당 스택에 맞는 스킬, MCP 서버, 플러그인을 미리 체크해 둘 뿐이며, 항목은 얼마든지 바꾸거나(`--with` / `--without`) 여러 트랙을 함께 고를 수 있다. 자세한 내용: [docs/TRACKS.md](docs/TRACKS.md).

## 프로젝트에 생기는 파일

```
your-project/
├── CLAUDE.md                 내 파일 — 표시된 import 한 줄만 더한다(없으면 만든다)
├── CLAUDE-uzys-harness.md    작업 원칙
├── .claude/                  룰 · 스킬 · 에이전트 · 훅 · 설정(내 것과 합친다)
├── .mcp.json                 트랙에 맞는 MCP 서버(내 것과 합친다)
└── .uzys-agent-harness/      설치 기록과 보조 스크립트
```

다른 파일과 마찬가지로 커밋하면, 저장소를 클론한 팀원도 같은 설정을 쓰게 된다.

## 명령어

| 하고 싶은 일 | 실행할 명령어 |
|---|---|
| 이 프로젝트에 설치된 항목 보기 | `npx -y @uzysjung/agent-harness list` |
| 최신 릴리스로 업데이트 | `npx -y @uzysjung/agent-harness update` |
| 나중에 다른 AI 도구 추가 | `npx -y @uzysjung/agent-harness install --track <track> --cli <cli>` |
| 전체, 특정 도구, 또는 개별 항목 제거 | `npx -y @uzysjung/agent-harness uninstall` (`--cli` · `--only` · `--dry-run`) |

## 맞지 않는 경우

- **정해진 절차를 단계별로 그대로 따라야 할 때.** 하네스는 판단 기준을 주고 결정은 모델에 맡긴다. 단계를 강제해야 한다면 `openspec`이나 `bmad-method` 같은 워크플로 키트를 함께 쓴다([비교 보기](docs/WORKFLOWS.md)).
- **스킬 하나만 필요할 때.** 필요한 것만 가져간다: `npx skills add uzysjung/uzys-agent-harness --skill <id> -a claude-code`.

## 문서

- [사용 가이드](docs/USAGE.md): 플래그, 범위, 업데이트, 제거, 도구별 세부 사항
- [트랙](docs/TRACKS.md) · [호환성](docs/COMPATIBILITY.md) · [파일별 소유권](docs/CONTEXT-FILES.md)
- [북극성](docs/NORTH_STAR.md) · [결정 기록](docs/decisions/): 왜 이렇게 만들었나
- [보안](SECURITY.md)

## 라이선스

MIT.

