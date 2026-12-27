# Archive — 지도

완료·폐기된 계획 산출물을 격리해 둔 곳. **현행 SSOT 는 여기에 없다** — 현행은
`docs/SPEC.md` · `docs/specs/` · `docs/plans/` · `docs/decisions/` 다(열린 일은 GitHub 이슈)
(`.claude/rules/doc-governance.md` §현행 vs archive).

여기 있는 문서는 **그 시점의 기록**이다. 현재 동작의 근거로 인용하지 말 것 — 인용하면
"완료분을 미완으로 박제"하거나 폐기된 절차를 되살리게 된다.

| 디렉터리 | 무엇 | 종료 시점 |
|---|---|---|
| `phase1-foundation/` | 초기 기반 구축 plan/todo | — |
| `phase-4b/` | Phase 4b plan/spec/todo | — |
| `c2-install-matrix/` | C2 fresh-env 설치 매트릭스 CI (`install-matrix.yml` 신설) plan/todo | #131 (2026-05-31) 머지로 완료. 미체크로 남아 있던 "머지 후 dispatch" 항목은 실제로는 충족 — 매트릭스가 태그마다 돌고 있다 |
| `north-star-2026-12-11.md` | **직전 `docs/NORTH_STAR.md` 전문**(405줄) — 지표 정의의 경위 · Pillar · Phase Roadmap · 4-Gate · Trade-offs 를 담고 있다 | 2026-12-11 #1055 로 7개 항목 판으로 바꾸면서 내용 그대로 이동. 현행 방향은 `docs/NORTH_STAR.md`, 지표는 `docs/METRICS.md` |
| `north-star-changelog.md` | 북극성 변경 이력 | 계속 쌓인다(현행 문서에는 이력 절이 없다) |
| `resident-cost-history.md` | 상주 비용 수치가 바뀐 경위 | 계속 쌓인다. 현재 값은 `docs/METRICS.md` |
| `spec-foundation-v26.38.md` | **직전 `docs/SPEC.md`** — Foundation(v26.38) 시점의 Persistent Anchor. `DO NOT CHANGE 본문` 으로 보존돼 있었다 | 2026-07-29 사용자 승인으로 **내용 그대로 이동**. 옮긴 이유는 본문이 *"현재 목표로 읽지 말 것"* 이라 적혀 있는데 SessionStart 훅이 매 세션 "이걸 먼저 읽어라"고 안내해 **안내가 자기부정 문서를 지목**하고 있었기 때문이다. 내용 불변은 git 이력이 보증한다(해시 고정 테스트는 2026-09-21 #454 로 퇴역) |
| `plans/` | 끝난 사이클의 할 일 문서 16개 (2026-04 ~ 2026-09) | 2026-12-27 #1120 (ADR-125). 남아 있던 빈 체크박스는 대부분 이미 배포한 일 · 없앤 자산 · 닫힌 이슈의 것이다. 되돌릴 수 있는 차단을 낮추는 일과 보호 훅의 다른 CLI 도달은 #1121 로 옮겼다. `docs/specs/` 의 Draft 표기와 옛 계획 문서의 역할 중복은 설치자에게 닿지 않아 하지 않는다. 2026-07-26 에 적은 두 가지(기획서 · 할 일 문서 틀 설치, 테스트 방법론 스킬)도 하지 않는다(사용자 2026-12-27) |
| `spec-doc-system-2026-08.md` | **직전 `docs/SPEC.md`** — 문서 체계 재정비 사이클 | 2026-12-27 사용자 결정으로 닫음 (ADR-125 결정 8) |
| `todo-2026-12-27.md` | **직전 `docs/todo.md`** — 완료 이력과 옛 백로그 | 2026-12-27 #1120. 열린 일의 정본은 GitHub 이슈다 |
