# SPEC: 지금 범위

- Status: 새 목표를 정하는 중 (2026-12-27)
- issue_tracking: enabled — `gh-issue-workflow` 적극 단계. 이 저장소는 이슈를 백로그로 쓴다 (#318, 2026-08-29 확정)

정해 둔 사이클이 없다. 북극성을 다시 쓴 뒤 그에 맞춰 범위와 완료 기준을 새로 적는다. 그때까지는 아래 둘을 본다.

- 왜 · 어디로: `docs/NORTH_STAR.md`
- 지금 할 일: GitHub 이슈와 마일스톤 (`gh issue list --state open`)

직전 목표(문서 체계 재정비, 2026-08)는 닫았다. 전문 = `docs/archive/spec-doc-system-2026-08.md`, 닫은 이유 = ADR-125.

## DO NOT CHANGE (새 범위를 적을 때까지 이어 간다)

- `~/.claude/` 전역 — 사용자가 시킨 때 말고는 건드리지 않는다.
- `package.json` 의 `files`(게시 계약).
- 배포물(`templates/**`)에 이 저장소의 태그 · ADR 번호 · 홈 경로를 넣지 않는다.
- `docs/archive/spec-foundation-v26.38.md` 의 내용.

Non-Goals 는 `docs/NORTH_STAR.md` 의 것을 따른다.
