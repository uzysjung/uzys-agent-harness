# Reference — 자산 카탈로그 해설 (유지보수자용)

이 문서는 **이 하네스를 고치는 사람**을 위한 카탈로그 해설이다. 설치해서 쓰는 사람은
[USAGE.md](USAGE.md)(명령·플래그·파일 위치)와 [TRACKS.md](TRACKS.md)(트랙별 자산)를 읽는 편이 빠르다.

SSOT 는 코드다. 자산이 어느 트랙에 붙는지는 `src/external-assets.ts` 의 `condition`, 룰·에이전트·훅
배선은 `src/manifest.ts`, 자산 전체 표는 그 카탈로그에서 생성되는 [COMPATIBILITY.md](COMPATIBILITY.md)
다. 이 문서는 손으로 쓴 해설이므로 내용이 어긋나면 코드가 우선한다. 결정의 경위는 여기 적지 않고
[`docs/decisions/`](decisions/) 의 ADR 로 링크한다.

## 1. 신뢰 등급

등급의 SSOT 는 각 자산의 `tier` 다. 설치 화면에서는 셋 중 둘만 배지로 표시한다.

| tier | 3단계 배지 | 뜻 |
|---|---|---|
| `official` | `★ official` | Anthropic 공식 마켓플레이스 · 이 하네스 자체 자산 |
| `vetted` | 없음 | star 1,000+ · archived 아님 · 설치 경로 실검증 통과 |
| `experimental` | `⚠ experimental (opt-in)` | star 1,000 미만 |

tier 는 **미리 체크할지 여부를 정하지 않는다** — 그것은 `condition` 이 결정한다. `vetted` 자산 가운데 트랙이
미리 체크하는 것은 4종(`supabase-agent-skills` · `postgres-best-practices` · `react-best-practices` ·
`shadcn-ui`)뿐이고 나머지는 `opt-in` 이다. tier 가 사전 체크에 하는 일은
하나다: `experimental` 은 트랙이 맞아도 제외된다(`src/preset-recommend.ts` 가 트랙 필터 뒤에
적용). 현행 `experimental` 2종(`railway-skills` · `railway-mcp-server`)은 둘 다 `opt-in` 이라 지금 걸리는
자산은 없다. `trust-tier-drift.yml` 이 월 1회 star 를 재측정하며, 라벨이 실제와 다르면 그 워크플로가 실패한다.

## 2. 트랙

`base` / `csr-*`(csr-supabase · csr-fastify · csr-fastapi) / `ssr-*`(ssr-htmx · ssr-htmx-fastify · ssr-htmx-hono · ssr-nextjs) / `data` /
`tooling` / `full`(= 모든 dev 트랙의 합) / `executive`. `project-management` · `growth-marketing` 은 전용 구성이 없어 고르는 화면에서
내렸고(`UNLISTED_TRACKS`, ADR-129), 이미 고른 설치본을 위해 이름만 남아 있다.

**dev 트랙** = base + csr-* + ssr-* + data + tooling + full. `base` 는 dev 이지만 스택 전용 자산에서 빠진다.
`frontend-design` 은 UI 가 있는 트랙만 사전 선택한다 — 그 조건은 `UI_TRACKS`(= csr-* · ssr-* · full, #709)이다. 방법론 스킬의 조건 `has-dev-track` 은 base 를 포함한다.

## 3. 외부 자산 — 설치 방식 4종

자산별 목록은 여기 두지 않는다(58종 전체 = [COMPATIBILITY.md](COMPATIBILITY.md), 트랙별 묶음 =
[TRACKS.md](TRACKS.md)). 여기 남기는 것은 **각 방식이 실제로 어떤 명령을 실행하는가**다 — "내 머신에서
무슨 일이 일어나는가"에 대한 답이다. 배선 SSOT = `src/external-installer.ts`.

| kind | 실행 명령 | project scope | global scope (Global 이 있던 때 깐 설치본만) |
|---|---|---|---|
| `plugin` | `claude plugin marketplace add --scope <s> <marketplace>` → `claude plugin install --scope <s> <pluginId>` | `--scope project` | `--scope user` |
| `skill` | `npx skills@<pin> add <source> [--skill <name>] --agent <cli>… --copy --yes` | skills CLI 기본(프로젝트) | `-g` 추가 |
| `npm` | `npm install <pkg>@<version>` | `--save-dev` | `-g` |
| `npx-run` | `npx <cmd>@<version> <args…>` | 실행형 — 되돌릴 자동 경로가 없다 | 동일 |

참고할 것 세 가지. ⓐ **버전이 고정된다** — `npm` · `npx-run` 은 `pkg@version` 으로 나가므로 vetting 시점의
코드만 실행된다. `plugin` · `skill` 은 upstream HEAD 라 고정되지 않는다. ⓑ **`--agent` 는 반복
플래그이며 `--copy` 가 붙는다.** 다중 에이전트 기본 모드가 Claude Code 몫을 아무 말 없이 건너뛰기 때문이다
(#372). ⓒ **`npx-run` 은 `uninstall` 로 되돌릴 수 없다.** 무엇을 어디에 설치했는지 하네스가 추적할 수 없으므로
제거 시 "되돌릴 수 없음"으로 보고한다(옛 설치 로그의 shell-script 항목도 같은 안내를 받는다).

`internal` kind 는 이 표에 없다 — 외부 명령 없이 번들 템플릿을 복사하는 자산이다(번들 스킬 13종 ·
`ci-scaffold` · `tauri-desktop`). 옛 shell-script kind(ECC 전용 스크립트)는 ADR-093 에서 사라졌다. `plugin` 자산은 `claude` CLI 가 PATH 에 없으면 warn-skip 된다.
`claude plugin` 은 scope 와 무관하게 `~/.claude/plugins/` 아래 캐시를 쓰고 프로젝트는 메타데이터
(`installed_plugins.json` 의 `projectPath`)로 구분한다 — CLI 자체 설계다.

## 4. MCP 서버 (`.mcp.json`)

`.mcp.json` 은 **모든 트랙**에 생성·병합되고, 트랙 조건부 항목은 `templates/track-mcp-map.tsv` 가 정한다.

| MCP | 조건 | 정의 |
|---|---|---|
| **context7** | 모든 트랙(빼기: `--without context7` · 위저드 체크 해제) | `npx -y @upstash/context7-mcp@latest` |
| **chrome-devtools** | csr-* · ssr-* · full (선택: `--with chrome-devtools` — 어느 트랙이든) | `npx -y chrome-devtools-mcp@latest --no-usage-statistics --userDataDir=<홈>/.cache/chrome-devtools-mcp/<프로젝트 이름>` |
| **railway-mcp-server** | csr-supabase · csr-fastify · csr-fastapi · ssr-htmx · ssr-htmx-fastify · ssr-htmx-hono · full (선택: `--with railway-mcp-server` — 어느 트랙이든) | 원격 `https://mcp.railway.com` (첫 사용 때 OAuth 로그인) |
| **supabase** | csr-supabase · full (선택: `--with supabase` — 어느 트랙이든) | 원격 `https://mcp.supabase.com/mcp` (첫 사용 때 OAuth 로그인) |
| **vercel** | 선택만(`--with vercel`) | 원격 `https://mcp.vercel.com` (첫 사용 때 OAuth 로그인) |
| **github-mcp** | 선택만(`--with github-mcp`) | 원격 `https://api.githubcopilot.com/mcp/` — 환경변수 `GITHUB_PAT` 의 토큰을 `Authorization: Bearer` 로(파일에는 변수 이름만) |

하네스 서버의 SSOT 는 tsv 하나다 — 서버를 늘릴 때 한 줄을 추가한다(조립 코드는 손대지 않는다). 패턴 `*` 은 모든 트랙의
기본이고(#751 — context7. `templates/mcp.json` 은 빈 바탕), `-` 인 행은 어느 트랙의 기본도 아니다. 모든 행에 같은 이름의 카탈로그
`internal` 자산이 있어 trust tier 를 갖고, 위저드 3단계에 한 줄씩 보이며 `--with`/`--without <id>` 로 고르고 뺀다. 원격 서버는
`.mcp.json`(`type: "http"`) · Codex(`url` · `bearer_token_env_var`) · OpenCode(`type: "remote"`) 가 각자 형식으로 받고,
Antigravity 변환에는 MCP 가 없다. 옛 `github`(`@modelcontextprotocol/server-github`)는 은퇴했다 — update 가 하네스가 쓴 그대로인
항목을 걷고 화면이 말한다(ADR-106).

## 5. 에이전트 (`templates/agents/`)

3 파일. 배선 SSOT = `src/manifest.ts` 의 `CORE_AGENTS` · `DEV_AGENTS` · `TRACK_AGENTS` ·
`RETIRED_AGENTS`.

| 에이전트 | 언제 깔리나 | 용도 |
|---|---|---|
| **reviewer** | 항상 | 작업을 수행하지 않은 다른 레인이 완료를 판정한다(다면 리뷰 · 계획 문서 검토 포함) |
| **implementer** | dev 트랙 | 구현 레인 — 변경을 작성하고, 그 변경 없이는 실패하는 테스트를 추가해 마무리한다 |
| **data-analyst** | data · full | Python / DuckDB / Trino / ML / PySide6 |

모델 열은 없다 — 각 파일의 frontmatter 가 SSOT 다. 일상 코드 리뷰·보안 리뷰 전용 에이전트는 두지
않는다: Claude Code 의 `/code-review` · `/security-review`, Codex 의 `codex review` 가 벤더 기본으로 같은
일을 한다(ADR-089). 은퇴한 에이전트 id 는 `RETIRED_AGENTS` 에 대안과 함께 남아 있어 `update` 화면이
설치본에 남은 옛 파일을 식별해 안내할 수 있다(ADR-090).

## 6. 스킬

### 번들 스킬 (`templates/skills/`)

디렉터리 14개. 그중 **13종이 카탈로그 엔트리를 갖고**(`INTERNAL_BUNDLED_SKILL_IDS` — 위저드에서
체크·해제하고 `--with`/`--without` 으로 지정한다) 나머지 1종은 `manifest.ts` 가 트랙 조건에 따라 직접 설치한다.
개수의 SSOT 는 코드다. 이곳의 숫자와 다른 문서의 숫자가 어긋나면 코드가 우선한다. 스킬은 예외 없이
**디렉터리 단위**로 등록한다(`tests/skill-registration-uniform.test.ts`, ADR-083).

카탈로그 13종의 설치 조건은 [TRACKS.md §What every track gets](TRACKS.md#what-every-track-gets), 설명은 [SKILLS.md](SKILLS.md)
에 있다(조건 = 전 트랙 4 · `has-dev-track` 6 · `opt-in` 3). 스킬을 옮기고 되돌린 경위는 ADR-060 · ADR-062,
개명·은퇴는 ADR-088 · #428 · #485 — 개명 맵은 `RENAMED_SKILL_IDS`, 은퇴 목록은 `RETIRED_SKILL_IDS`.

manifest 가 직접 설치하는 1종 — `ui-visual-review`(csr-* · ssr-nextjs · full): Playwright/chrome-devtools 스크린샷 →
baseline diff → 리뷰 게이트. ECC 에서 발췌해 트랙별로 깔던 스킬 7종(python-patterns · python-testing · e2e-testing ·
nextjs-turbopack · market-research · investor-materials · investor-outreach)은 ADR-093(#492)에서 독립 제공을 종료했다 —
모델이 이미 아는 범용 지식이거나 검증 방식을 미리 고정했다. 옛 설치본에는 `update` 화면이 은퇴를 안내한다(`RETIRED_SKILL_IDS`).
cherry-pick 메커니즘(`cherrypicks.lock` · `sync-cherrypicks.sh`)은 대상이 0건이 되어 함께 걷어냈다.

## 7. 룰 · 훅 · 스크립트 · 템플릿

**룰** (`templates/rules/`) 10 파일 — `git-policy` · `change-management` · `doc-governance` 는 전 트랙,
`test-policy` · `ship-checklist` 는 dev 트랙, `cli-development` 는 tooling · full, `ui-components`
(React·Next.js UI 는 shadcn/ui 로 만들고 `@shadcn/lint` 로 검사) 는 React 를 쓰는 csr-* · ssr-nextjs · full,
`htmx-fastapi-ui`(Jinja 템플릿 · daisyUI · ast-grep 검사) 는 ssr-htmx, `htmx-fastify-ui`(서버 JSX 템플릿 ·
daisyUI · `@shadcn/lint` 검사) 는 ssr-htmx-fastify, `htmx-hono-ui`(hono/jsx · daisyUI · `@shadcn/lint` 검사 · testClient)
는 ssr-htmx-hono — `full` 에는 없다(AGENTS.md 인라인 렌더가 Antigravity 24,000 B 상한을 넘는다). htmx 룰 셋은 모두
htmx 주 버전을 먼저 확인하게 한다(#935). 배선 SSOT =
`src/manifest.ts` 의 `COMMON_RULES` · `DEV_RULES` · `UI_RULES` · `TRACK_RULES` → `resolveRules()`.
`paths:` 로 지연 로드하는 룰은 `cli-development`(`*.sh`·`*.bash`) · `ui-components`(`*.tsx`·`*.jsx`) ·
`htmx-fastapi-ui`(`*.html`·`*.jinja`·`*.jinja2`·`*.j2`) · `htmx-fastify-ui` · `htmx-hono-ui`(`*.tsx`·`*.jsx`) 다섯이다.
기술스택 상세 룰을 배포에서 뺀 경위는 ADR-060, `ui-components` 를 다시 넣은 근거는 #725 · #717, htmx 룰 둘은 #820
(린트 실측 = `docs/plans/820-spike/`), `htmx-hono-ui` 는 #935(실측 = `docs/plans/935-spike/`).

**훅** (`templates/hooks/`) 2 파일 — `session-start` · `protect-files`. 차단하는 훅은 `protect-files`
하나이고 exit 2 마다 `.uzys-agent-harness/hook-blocks.log` 에 `날짜 · 훅 · 대상` 한 줄을 남긴다(ADR-061).
로그 기록에 실패해도 차단 동작은 그대로다. 훅을 걷어낸 결정 = ADR-023 · ADR-060 · ADR-061 · ADR-072 · ADR-088.

**설치 대상 프로젝트에 들어가는 스크립트** — `templates/scripts/` 3종이 모든 설치에서 `.uzys-agent-harness/` 로
복사된다(`applies: all`). 배포 룰이 세 스크립트를 이름으로 호출한다.

| 배포 사본 | 설치 위치 | 부르는 룰 |
|---|---|---|
| `templates/scripts/check-absence.sh` | `.uzys-agent-harness/check-absence.sh` | `doc-governance` · `cli-development` |
| `templates/scripts/spec-drift-check.sh` | `.uzys-agent-harness/spec-drift-check.sh` | `doc-governance` · `ship-checklist` |
| `templates/scripts/protect-branch.sh` | `.uzys-agent-harness/protect-branch.sh` | `git-policy` |

**이 저장소의 개발 도구** (`scripts/`, 판정·생성에 쓰이는 것):

| 스크립트 | 하는 일 |
|---|---|
| `gen-compatibility.mjs` | `COMPATIBILITY.md` 의 카탈로그 표 생성 (`npm run gen:compat`) |
| `verify-catalog.mjs` | 실 CLI 로 전 카탈로그 설치 가능성 재검증 (`catalog-verify.yml` 월 cron) |
| `trust-tier-drift.mjs` | star · archived drift 감시 (`trust-tier-drift.yml` 월 cron) |
| `release-audit.mjs` | 원격 태그 중 npm 에 없는 버전 검출 (`npm run release:audit` · `release-audit.yml` 매일) |
| `context-cost-report.mjs` · `-baseline.mjs` | 상주 컨텍스트 비용 측정 (`npm run cost:report` · `cost:baseline`) |
| `asset-history.sh` | 자산별 마지막 변경 커밋과 그 커밋의 자산 수 (`npm run assets:history`) |
| `check-absence.sh` | "없다"는 결론을 대조군 없이 못 내게 하는 판정기 (배포 사본의 원본) |

데모 녹화(`record-demo.sh` · `demo-capture.sh` · `demo.Dockerfile`)와 `fresh-dogfood-setup.sh` 는 제외했다.
`install.sh` 는 `curl | bash` 진입점으로, npx CLI 에 위임하는 얇은 래퍼다.

**템플릿** (`templates/docs/`) — `PLAN.template.md`(계획 문서 틀)와
`templates/skills/north-star/NORTH_STAR.template.md`(북극성 틀 — 로드맵과 이력은 담지 않는다).

**슬래시 명령은 없다.** `templates/commands/` 가 없고 manifest 에 `.claude/commands/` 대상도 0건이다
(ADR-023 · ADR-073 · ADR-081 · ADR-093).

## 8. 설치 흐름

```
$ npx -y @uzysjung/agent-harness                 # 위저드
$ npx -y @uzysjung/agent-harness install \       # 비대화형 (CI·스크립트)
      --track <track> --cli <cli> --project-dir .
  ↓
[전제] Node 20+. `claude` 는 plugin 자산이 있을 때만, `npx`/`npm` 은 그 방식의 자산이 있을 때만
  ↓
[1 Track] · [2 CLI] — 둘 다 다중 선택
  ↓
[3 설치 항목] 7 페이지. 앞 2 = 트랙 baseline(룰·훅 / 에이전트·스킬), 뒤 5 = 외부 자산 카테고리
  ↓
[4 Confirm] 요약 + 세션 시작 컨텍스트 비용
  ↓
[5 Installing]
  Phase 1  템플릿    — .claude/{rules,agents,hooks,skills} · 앵커 · .mcp.json ·
                       .uzys-agent-harness/ 스크립트 3종 · (opt-in) .github/workflows
  Phase 2  외부 자산 — project scope 로 §3 의 4가지 방식 실행(Global 이 있던 때 깐 설치본은 기록의 scope)
  Phase 3  CLI 산출물 — codex · opencode · antigravity 를 하나라도 골랐을 때만:
                       AGENTS.md · .codex/ · opencode.json · .agents/
  ↓
[리포트] 카테고리별 카운트(+`--verbose` 면 파일 목록) · 백업 경로 · 되돌릴 수 없는 항목 · FILL 안내
```

Phase 번호는 화면 순서이고 실행 순서와 다르다 — CLI 산출물은 baseline 안에서 외부 자산보다 먼저
만들어진다. 설치 로그(`.uzys-agent-harness/.harness-install.json`)는 그 사이에 기록되며, `list` ·
`update` · `uninstall` 명령은 이 파일을 참조한다.

## 9. 보안 · 신뢰 정책

- **MCP 호출은 하네스가 막지 않는다** — 승인은 각 CLI 자신의 권한 체계가 한다(ADR-072). 옛 설치본의
  `.mcp-allowlist` 는 `update` 가 백업 후 회수한다.
- **글로벌 경로 보호는 경로 차단이 아니라 scope 기본값이다** (ADR-020). `--project-dir` 값은 `resolve()`
  될 뿐 시스템 경로 블록리스트는 없다 — 없는 방어를 있다고 적지 않는다.
- **`.env` · lock · 인증서 편집 차단** — `protect-files.sh` 훅(§7).
- **`--no-verify` · `--force` 금지는 `git-policy` 룰의 프로즈 규약**이다 — 강제하는 훅은 없다. main 보호는
  GitHub 룰셋이 서버에서 맡는다(`protect-branch.sh`).

## 10. 라이선스 · 책임

각 외부 출처의 라이선스를 따른다(대부분 MIT / Apache 2.0). 이 카탈로그는 통합 가이드일 뿐 외부 자산의
동작·보안을 보증하지 않는다. 설치 전에 3단계의 등급 배지(특히 `⚠ experimental`)를 보고, 판단이
필요하면 [SECURITY.md](../SECURITY.md) 를 읽는다.
