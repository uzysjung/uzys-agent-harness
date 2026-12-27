# uzys-agent-harness

> 4개 AI 코딩 CLI(Claude Code · Codex · OpenCode · Antigravity)에 검증된 룰·훅·스킬을 설치하는 CLI.
> **왜·어디로** = `docs/NORTH_STAR.md`. 이 파일은 **이 저장소를 안 읽으면 모를 사실**만 담는다 —
> 모델이 이미 아는 것과 코드에서 유도되는 것은 빼고, 남긴 줄에는 강제 기호와 측정일을 붙인다.

**강제 기호**: ✅ 훅이 차단 · 🧪 테스트가 차단 · ⬜ 프로즈뿐(아무도 안 막는다)

## 판정은 목적에서 시작한다 (사용자 확정 2026-08-13 · 첫 질문 문장은 2026-12-27 개정, #1119)

자산을 넣을지·남길지·뺄지 정할 때 **첫 질문은 하나다: 이게 사용자가 에이전트에게 맡긴 일에서
목표를 이루게 돕는가.** "결정론적인가" · "구현 가능한가" · "보안상 좋은가"는 **그 다음**이고, 첫 질문을
통과 못 한 자산은 나머지를 아무리 잘 만족해도 넣지 않는다. 방향의 SSOT 는 `docs/NORTH_STAR.md`
다 — 여기 옮겨 적지 않는다.

**기술적 타당성은 목적 적합성의 증거가 아니다.** 이 기준이 실제로 판정을 뒤집은 첫 사례 = ADR-072.

## 설치자 디스크는 한 원칙으로 다룬다 (사용자 확정 2026-09-27, #551) ⬜

install · update · uninstall(`--reinstall` · 위저드 경로 포함)은 CLI 조합 · 이전 판 · 첫 설치 여부가
달라도 **같은 원칙**으로 파일을 다룬다. 버그와 새 경로는 경우별 예외를 더하지 말고 이 원칙에 맞춰
단순하게 풀고, 맞출 수 없으면 원칙 자체를 바꾸는 결정(ADR)으로 올린다.

- **하네스 몫은 설치 기록 하나가 정한다.** 디스크 존재는 근거가 아니다(ADR-096).
  기록 없는 옛 판(v26.161 이하)의 바이트 그대로인 파일 · `AGENTS.md` 절은 **백업하고 치운다** — 소유 주장이 아니다(닫힌 지문 `src/legacy-fingerprints.ts`, 생성물 · 손으로 고치지 않는다). 백업을 생략하는 것은 그 자리가 현행 번들에 있어 현행 판으로 다시 채워질 때만이다(ADR-111, 사용자 확정 2026-10-12).
- **하네스 파일**(통째로 하네스 것 — 룰 · 에이전트 · 스킬 · 훅 · 앵커): 쓰고 치운다. 설치자가 고친
  파일이면 **그 파일 하나만** 백업한다. 폴더 통째 백업·이동은 하지 않는다.
- **함께 쓰는 파일**(설치자 파일 안의 하네스 몫 — 루트 `CLAUDE.md` import 줄 · `AGENTS.md` 하네스 절 ·
  `.claude/settings.json` 훅 · `.mcp.json` 서버 · `.codex/config.toml` · `opencode.json` · `.gitignore` 줄):
  세 동작 모두 **하네스 몫만** 더하고 · 바꾸고 · 뺀다. 첫 설치도 예외가 아니다.
- **설치자 파일**(기록에 없는 것): 하네스 자리 밖이면 세 동작 모두 건드리지 않는다. 하네스 자리(룰 · 에이전트 · 스킬 · 훅 · 앵커가 가는 경로 — `.agents/rules/` · `.agents/skills/<id>` 의 같은 자리도)에 같은 이름으로 있으면 **그 파일 하나**를 백업하고 하네스 판을 쓰며(`displaced` 로 기록), 하네스 판을 치운 뒤 제자리로 되돌린다 — uninstall(전량 · `--cli`) · update 의 은퇴 회수 · `--reinstall` 모두 같은 함수다(`src/displaced.ts`) — 스킬 폴더 안 번들 밖 파일 정리(#477)만 되돌리지 않는다(원본은 백업에 남고 uninstall 이 되돌린다). 내용이 하네스 판과 같으면 그대로 둔다(사용자 결정 7, ADR-097 결정 3).
- 지우는 동작은 확인을 받고, 터미널이 없으면 명시 플래그를 요구한다. 화면은 같은 판정으로 **실제로
  한 일만** 말한다.

#551 이 찾은 어긋남은 v26.165.0 까지, 남아 있던 폴더 단위 동작(update 의 `.claude/` 통째 복사 · uninstall 의 CLI 폴더 통째 이동 · `--keep-templates`)은 v26.169.0 에서 고쳤고(#746), 되돌리기의 나머지 반은 v26.170.0 에서 닫았다(#782). 원칙과 다른 곳이 새로 보이면 이슈로 올린다 — 이 절을 강제하는 자동 검사는 없다(프로즈뿐).

## 세션 재앵커 (순서대로)

1. `docs/NORTH_STAR.md` 와 `docs/SPEC.md` — 왜·어디로, 그리고 지금 범위. SessionStart 훅이 둘을 안내한다
2. 열린 일 = GitHub 이슈와 마일스톤(`gh issue list --state open`). 진행 중 사이클 문서가 있으면
   `docs/plans/*-todo.md` 에 있고, 끝난 것은 `docs/archive/plans/` 로 옮긴다
3. 최신 ADR — `docs/decisions/` (번호는 디렉터리에서 확인)
4. `.claude/CLAUDE.md` — 한 세션이 중심을 잡고, 판정은 테스트가 한다

## Stack & 명령 (실측 2026-07-27)

TypeScript + tsup 번들 · Node 20+ · vitest · biome. 배포 = npm `@uzysjung/agent-harness`(CalVer).

| 목적 | 명령 |
|---|---|
| 전체 게이트 | `npm run ci` = typecheck + lint + test:coverage + build. **약 14초** |
| 테스트만 | `npm test` — **coverage gate 를 놓친다**(branches 86 미달이 안 잡힌다) |
| 상주 비용 | `npm run cost:report [track]` · baseline 갱신 `npm run cost:baseline` |
| 실환경 검증 | `bash test/docker/run.sh <시나리오>` — 호스트에서 실 CLI 설치·실행은 ✅ 차단된다 |
| 문서 drift 확인 | `bash templates/scripts/spec-drift-check.sh ship` — 룰이 가리키는 `.uzys-agent-harness/` 경로는 설치받은 프로젝트 전용이다(이 리포는 자기 자신에 미설치) |

`lint` 는 `src tests` 만 본다. `dist/` 는 생성물이라 직접 고치지 않는다(원본은 `src/`).

## Layout

`src/` — 진입 `index.ts`·`cli.ts` / `installer.ts` 설치 파이프라인 /
**`manifest.ts` = 무엇을 어디에 깔지 정하는 배선 SSOT** / `commands/` 명령별 /
`codex`·`opencode`·`antigravity` CLI별 변환 / `external-assets.ts` 카탈로그.

**`templates/` 는 npm 으로 낯선 사람 프로젝트에 나가는 배포물이고 `.claude/` 는 우리 개발용이다.**
같은 이름의 파일이 양쪽에 있고 내용이 다르다 — 하나를 보고 다른 하나를 말하지 않는다.

## 검증 게이트 — 무엇이 무는가 (실측 2026-07-27)

| 시점 | 판정 주체(누가 막나) | 미충족 시 |
|---|---|---|
| 커밋 | 없음 | 차단 없음 |
| 머지(PR) | 에이전트 자신(로컬 리그레션 = typecheck + 영향 범위 테스트 + 변경 파일 lint — 전체 `npm run ci` 는 배포 전 몫, 사용자 확정 2026-10-30) + **독립 리뷰 에이전트**(문턱 = `.claude/rules/test-policy.md` §시점별 검증 — 보안 · DB · 돈·권한 · 되돌리기 어려운 변경 · 릴리즈 배선 · 뜻이 바뀐 중요한 문서. 그 밖은 리그레션만) | ⬜ **PR 에는 테스트 CI 가 없다**(CodeQL 만 돈다) — 프로즈가 유일한 방어 |
| 배포(tag `v*`) | 🧪 GitHub Actions `ci` + **`docker-e2e`(컨테이너 실설치 3종)** → `publish` 가 `needs: [ci, docker-e2e]` | 배선 확인(v26.140.0 · docker-e2e 는 2026-08-28 #369·#370) · **red→미게시 발화는 미관측** |
| 배포(tag `v*`) · 신호만 | ⬜ `docker-scenarios.yml` — 나머지 시나리오 15종 + 실 CLI 3종 | **게시를 막지 않는다**(ADR-079). red 를 사람이 봐야 한다 |

**릴리즈 커밋 후 태그 전 구간의 로컬 CI 는 구조적으로 red 다** — CHANGELOG→태그 역방향 게이트
때문이고, 순서는 `.claude/rules/ship-checklist.md` §릴리즈 커밋과 태그의 순서. red 를 보고 게이트를
고치지 마라.

## Boundaries

**Always (✅ 훅 자동, 실측 2026-09-13)**: `.claude/settings.json` 에 등록된 훅 명령 **3개** =
`.claude/hooks/` 의 실파일 3개 — SessionStart 북극성 · SPEC 안내 · 보호 파일(`.env*`·lock·인증서) 편집
차단 · 호스트 실 CLI 실행 차단. (배포판 `templates/hooks/` 는 2개 — `docker-only-realcli` 는 이
리포 전용이다.) **차단하는 훅 2개는 차단할 때마다 `.uzys-agent-harness/hook-blocks.log` 에 1줄
남긴다**(ADR-061).

**Ask First**: PR 머지 · 태그 push · npm 게시 · 되돌리기 어려운 공유 상태 변경. 단 **북극성(`docs/NORTH_STAR.md`) 기준으로 의심의 여지 없이 해야 하는 PR 은 AI 가 머지해도 된다**(필요한 리그레션 · 독립 리뷰 게이트를 통과한 것 — 판단이 갈리면 묻는다, 사용자 확정 2026-11-30).
**커밋·push·PR 생성은 승인 불요** — 되돌리기 비싼 지점은 main 반영이다. 끼어든 일은 묻지 않고 이슈로 올린
뒤 보고에 한 줄로 적는다(이 리포만 · 사용자 2026-12-27, ADR-125).

**Never**: main 강제 푸시 · 리뷰 없는 main 직접 푸시 · main 삭제 · 시크릿 포함 푸시
→ **✅ GitHub 룰셋이 서버에서 거절**(실측 2026-08-02, `GH013` 음성 대조 확인). 로컬엔 아무것도
안 생긴다. `reset --hard` 와 브랜치 작업은 **⬜ 여전히 프로즈뿐** — 서버가 볼 수 없는 영역이다.
적용·재확인 = `bash templates/scripts/protect-branch.sh --dry-run`.

## 함정 (착수 전 확인 — 원칙형)

1. **로컬에 차단 훅을 더 얹지 마라.** 되돌릴 수 없는 것(main 보호)은 GitHub 룰셋이 서버에서
   맡는다(§Boundaries). 로컬 가드 신설은 기각 — 명령마다 검사하고 우회 플래그로 새고 클론마다
   재설치해야 한다. 남은 방향은 반대쪽이다: **되돌릴 수 있는 것을 막는 로컬 차단**(문서 동기화·
   `.env` 편집)의 강등을 정하는 일이 #1121 이다. `permissions` 는 `bypassPermissions` · deny/ask 0.
2. **차단 로그는 발화의 증거이지 옳음의 증거가 아니다.** 차단하는 훅 2개가
   `.uzys-agent-harness/hook-blocks.log` 에 탭 구분 `날짜·훅·대상` 1줄을 남긴다(ADR-061). 감사
   때는 차단 수가 아니라 **오탐부터** 대조한다 — 표본 현황·판정은 최신 감사 문서
   (`docs/plans/harness-fit-audit-2026-08-03.md`). `uninstall` 은 이 로그를 함께 지운다(감수).
3. **배포 룰 10종(개발 사본은 6종 — UI 트랙 전용 `ui-components` · `htmx-*-ui` 셋이 없다). 배포판만 `paths:` 를 쓴다**
   (`cli-development` = `**/*.sh` #284 · `ui-components` = `**/*.tsx`·`**/*.jsx` #725 · `htmx-fastapi-ui` =
   템플릿 확장자 · `htmx-fastify-ui` · `htmx-hono-ui` = `**/*.tsx`·`**/*.jsx` #820 · #935) — 개발 사본
   `.claude/rules/` 는 여전히 전부 무조건 상주다. **지연 로드는 Claude Code 한정 효과**다:
   설치본에 OpenCode 가 섞여 있으면 룰이 `AGENTS.md` **맨 끝 `## Harness Rules` 에 인라인으로 박혀**
   나가므로 `paths:` 가 없는 것과 같아 매 세션 상주한다(`src/rules-port.ts` renderRulesBlock).
   예외 둘 — ① Codex 가 없고 `AGENTS.md` 가 절 모델이고 그 실행이 `.agents/rules/` 를 다 썼으면 OpenCode 는
   `opencode.json` `instructions` 의 `.agents/rules/*.md` 로 그 파일을 읽는다(여전히 상주 ·
   `AGENTS.md` 에는 위치 안내만). OpenCode 단독이면 `instructions` 에 `rules/` 가 없다 —
   `tests/resident-reach-4cli.test.ts` 가 문다. 경위 = #300 · #338 · ADR-116. ② 그 밖에 그 실행이 룰 전부를
   룰 폴더에 썼으면 경로 룰만 그 파일을 가리키는 줄이다 — Antigravity 와 함께면 `.agents/rules/<룰>.md`(ADR-117),
   없이 Claude Code 와 함께면 `.claude/rules/<룰>.md`(ADR-118). OpenCode 가 섞여도 같다(ADR-119).
4. **문서·자산 변경의 영향 범위를 도구·grep 으로 고르지 마라** — 애매하면 그 변경이 공유하는 것을 따라 넓힌다(전체가 기본값은 아니다).
   근거 실측·전례 = `.claude/rules/test-policy.md` §영향 범위.
5. **버전 확인은 `package.json`·`git tag` 로 한다.** `package-lock.json` 은 게시 계약 밖이라
   오래 멈춰 있어 착각을 부른다. GitHub release 는 만들지 않는다 — 태그·npm 이 SSOT 다.
6. **uzys 자작 스킬의 SSOT 는 이 리포 번들(`templates/skills/`)이다**(ADR-062 — 이관 번복 사유는
   거기) — **스킬 본문에 단언하는 게이트가 이 리포에만 있다**. 개수도 이름도 여기 안 적는다 —
   열거는 자산 하나가 지워지는 순간 썩는다(자산 삭제 전례 = ADR-078 Consequences). 기준은 **`SKILL.md` 를
   읽어 그 *내용*에 단언하는가**이고(존재 확인·바이트 동일 대조는 아니다), **grep 한 번으로
   세지 마라** — 한국어 리터럴로 세면 영문으로 단언하는 2종을 놓치고 `templates/skills/`
   문자열로 세면 경로를 조립하는 1종을 놓친다(실측 2026-08-26). 배선 SSOT =
   `src/external-assets.ts` 의 `INTERNAL_BUNDLED_SKILL_IDS` / `DEV_METHOD_SKILL_IDS`
   (개수는 코드가 SSOT).

## 보고·의사결정 형식

**모든 답변**을 `user-centered-explanation` 규율로 쓴다 — 승인 요청 순간만이 아니다(사용자 확정
2026-08-03). 사용자에게는 **"무엇이 달라지는가"**로 말한다 — 경로·심볼·커밋 해시로 시작하는
초안은 그 자체가 다시 쓰라는 신호다. **보고와 결정 요청은 첫 줄에 결론이나 정할 것을 한 문장으로 두고**, 그 아래는 맥락 → 문제점 →
해결 순서를 지킨다(사용자 2026-12-27). 승인·선택 요청은 스킬의 기본 표(**맥락 · 문제점 · 해결방안 ·
추천방안**, 각각 이유와 함께 — 사용자 확정 2026-09-15, #465)로, 수치는 before → after 로 쓴다
("빨라짐"은 검증 불가라 미검증 주장과 구분되지 않는다).
실행 형식·예시 = `user-centered-explanation` 스킬 — 이 리포 번들이라
`templates/skills/user-centered-explanation/` 에서 바로 읽는다(ADR-062. 설치·네트워크 불요).

**위임 · 다단계 작업(피처 · 프로젝트 규모 이상)은 착수 전에 이해한 내용과 만들 방식을 보인다**(사용자
2026-12-27, ADR-125 — 빈칸을 채운 완성 브리프를 보이던 2026-09-13 방식을 바꿨다). 무엇 · 왜 · 누구 · 완료 기준이
비어 있으면 짐작으로 채우지 않고 묻는다. 나머지는 맥락으로 채우고 가정임을 표시한다 — 이해한 내용을 보이는 것이지 범위를 늘리는 것이 아니다. 범위가 정해진 일을 맡길
때는 `objective-brief` 의 전체 틀을, 기획 · 설계는 같은 스킬의 열린 일 형식을 쓴다. 기획은 문서로 읽게 하지 않고
프로토타입이나 쓰는 모습의 예로 보여 확인받는다. 한 줄 질문·조회·단일 수정·루틴 변경은 제외(스킬의 Do-NOT).
템플릿 = `templates/skills/objective-brief/`(이 리포 번들).
