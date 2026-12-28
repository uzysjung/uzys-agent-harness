import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  assetCliSupport,
  EXTERNAL_ASSETS,
  INTERNAL_BUNDLED_SKILL_IDS,
} from "../src/external-assets.js";
import { CLI_BASES } from "../src/types.js";

// WHY: unscoped `agent-harness` 는 npm 에 실재하는 제3자 패키지다
//   (`agent-harness@0.0.1`, maintainer quuu — 본 프로젝트와 무관, 2025-08 게시).
//   안내 문서가 `npx agent-harness` 로 표기하면 사용자가 복붙 시 제3자 코드를 실행한다
//   = 공급망 hijack. "보안 vetting 큐레이터" 를 wedge 로 내세우는 제품의 자기배신이라
//   게시 전 0건이어야 한다. 정답은 항상 scoped: `npx -y @uzysjung/agent-harness`.
//   출처: 2026-06-13 전체 서비스 감사 SUPPLY-1 / UX-1 (service-audit-roadmap.md).
//
//   이 테스트가 실패하면 = 누군가 안내 문서에 scope 를 빠뜨렸다는 뜻.
//   "광고 ≠ 실동작" drift 재발 차단 (no-false-ship: derive 또는 가드 없이 머지 금지).

// 사용자가 그대로 복붙할 수 있는 "설치 안내" 표면.
const GUIDE_FILES = [
  "README.md",
  "README.ko.md",
  "docs/USAGE.md",
  "docs/WORKFLOWS.md",
  "docs/COMPATIBILITY.md",
];

// `npx [-y] agent-harness …` 에서 패키지명이 바로 `agent-harness`(=제3자) 인 경우.
// scoped 정답 `npx -y @uzysjung/agent-harness` 는 `@` 때문에 매칭되지 않는다.
const BARE_NPX = /npx\s+(?:-y\s+)?agent-harness\b/g;

describe("문서 공급망 안전 (audit SUPPLY-1)", () => {
  for (const rel of GUIDE_FILES) {
    it(`${rel}: scope 없는 'npx agent-harness' 0건 — 제3자 quuu 패키지 실행 차단`, () => {
      const text = readFileSync(rel, "utf-8");
      const hits = text.match(BARE_NPX) ?? [];
      expect(
        hits,
        `${rel} 에 scope 누락 안내 발견: ${JSON.stringify(hits)} — 'npx -y @uzysjung/agent-harness' 로 교체할 것`,
      ).toEqual([]);
    });
  }
});

// WHY: 릴리즈 커밋 관례가 `package.json` bump만 하고 CHANGELOG 를 갱신하지 않아 v26.88.1 이후
//   7릴리즈(v26.89~95)가 미기록으로 drift 했다 (#196 에서 소급 backfill). 근본 차단은 구조적
//   게이트여야 한다 — no-false-ship: "주석/체크리스트 경고는 차단 수단으로 인정하지 않는다".
//   이 테스트는 현재 배포 버전(package.json)에 대응하는 CHANGELOG 항목이 없으면 `npm run ci` 를
//   실패시킨다. 릴리즈 커밋이 버전을 bump 하는 순간 로컬 게이트가 CHANGELOG 항목을 강제 → drift
//   재발이 구조적으로 불가능해진다. (`[Unreleased]` 는 항목이 아니므로 통과시키지 않는다.)
describe("CHANGELOG 현행성 게이트 (drift 재발 차단)", () => {
  it("package.json 현재 버전에 대응하는 CHANGELOG 항목이 존재한다", () => {
    const version = (JSON.parse(readFileSync("package.json", "utf-8")) as { version: string })
      .version;
    const changelog = readFileSync("CHANGELOG.md", "utf-8");
    const header = `## [v${version}]`;
    expect(
      changelog.includes(header),
      `CHANGELOG.md 에 '${header}' 항목이 없음 — 릴리즈 전 이 버전의 변경 내역을 [Unreleased] 아래에 추가하거나 버전 헤더로 승격할 것 (릴리즈 커밋이 package.json 만 bump 하면 이 게이트가 막는다).`,
    ).toBe(true);
  });
});

// WHY (v26.138.0 거짓출하): 위 게이트는 `package.json → CHANGELOG` **한 방향만** 본다. 그래서
//   PR #257 이 package.json 을 26.138.0 으로 bump 하고 CHANGELOG 항목까지 넣었지만 **태그를 안 밀어**
//   릴리즈 워크플로가 아예 안 돈 상태가 green 으로 통과했다 — npm 게시도 없이 "배포 완료 · npm 라이브"
//   로 보고됐다(코드는 v26.139.0 에 포함돼 살아 있으니 "동작한다"는 참, "배포됐다"가 거짓).
//   빠진 축은 반대 방향이다: **CHANGELOG 항목 → 태그 실재**. 계열 일부에만 있는 축은 빠진 쪽이
//   입증 책임을 진다(feedback_surface_symmetry, 4회차).
//   면제는 **표식이 있는 쪽** (no-false-ship: "기본값 = 검사"). 표식은 헤딩 **바로 다음 줄**에
//   단독으로 있어야 하고 사유가 비면 무효 — 산문에 같은 문자열이 섞여도 면제되지 않는다.
const RELEASE_HEADING = /^## \[(v\d+\.\d+\.\d+)\]/;
const NO_TAG_MARKER = /^<!--\s*release-tag:none\s+(\S.*?)\s*-->$/;

interface ChangelogTagAudit {
  readonly headings: readonly string[];
  readonly exempted: readonly string[];
  readonly matched: readonly string[];
  readonly missing: readonly string[];
  readonly tagCount: number;
}

function auditChangelogTags(changelog: string, tags: readonly string[]): ChangelogTagAudit {
  const tagSet = new Set(tags);
  const lines = changelog.split("\n");
  const headings: string[] = [];
  const exempted: string[] = [];
  const matched: string[] = [];
  const missing: string[] = [];
  for (const [i, line] of lines.entries()) {
    const version = RELEASE_HEADING.exec(line)?.[1];
    if (!version) continue;
    headings.push(version);
    if (tagSet.has(version)) {
      matched.push(version);
    } else if (NO_TAG_MARKER.test((lines[i + 1] ?? "").trim())) {
      exempted.push(version);
    } else {
      missing.push(version);
    }
  }
  return { headings, exempted, matched, missing, tagCount: tags.length };
}

// 탐지기 자기검증 — "빈 결과는 부재의 증거가 아니다" (cli-development.md).
//   GitHub Actions 기본 체크아웃은 `fetch-depth: 1` 이라 태그가 없거나(0개) 체크아웃한 태그
//   하나만 있다. 그 상태에서 위 audit 은 "전 릴리즈 미태그" 라는 **엉뚱한 결론**을 낸다.
//   판정 경계는 튜닝값이 아니라 두 모집단의 구분선이다: 정상 클론이면 헤딩의 90%+ 가 태그와
//   매칭되고(실측 164 중 152), 얕은 클론이면 0~1 건이다. 절반은 그 사이 어디에 둬도 같은
//   결론이 나오는 자리 — 실제 drift 로 절반이 깨지려면 릴리즈 80여 건이 통째로 미태그여야 한다.
function tagReadFailure(audit: ChangelogTagAudit): string | null {
  if (audit.headings.length === 0) {
    return "CHANGELOG.md 에서 '## [vX.Y.Z]' 릴리즈 헤딩을 한 건도 못 찾음 — 헤딩 포맷이 바뀌어 이 게이트가 지금 아무것도 보지 않는다";
  }
  if (audit.tagCount === 0) {
    return "git 태그를 0개 읽었다 — 태그 조회 실패 또는 얕은 클론. 이 검사는 지금 아무것도 보지 않는다";
  }
  if (audit.matched.length * 2 < audit.headings.length) {
    return `git 태그(${audit.tagCount}개)가 CHANGELOG 릴리즈 헤딩 ${audit.headings.length} 건 중 ${audit.matched.length} 건만 설명한다 — 태그 목록을 제대로 못 읽었다고 본다. 이 검사는 지금 아무것도 보지 않는다`;
  }
  return null;
}

function readGitTags(): string[] {
  try {
    return execFileSync("git", ["tag", "-l"], { encoding: "utf-8" }).split("\n").filter(Boolean);
  } catch {
    // 조회 실패 = 빈 목록. 아래 tagReadFailure 가 "신뢰 불가" 로 **실패**시킨다 (통과 아님).
    return [];
  }
}

const SHALLOW_CLONE_FIX =
  "얕은 클론이면 워크플로 체크아웃에 `fetch-depth: 0` (필요 시 `fetch-tags: true`) 이 필요하다.";

describe("CHANGELOG → 태그 역방향 게이트 (v26.138.0 거짓출하 차단)", () => {
  const changelog = readFileSync("CHANGELOG.md", "utf-8");

  it("모든 릴리즈 헤딩에 대응하는 git 태그가 실재한다 (미게시는 표식으로만 면제)", () => {
    const audit = auditChangelogTags(changelog, readGitTags());
    expect(tagReadFailure(audit), `탐지기 자기검증 실패 — ${SHALLOW_CLONE_FIX}`).toBeNull();
    expect(
      audit.missing,
      `CHANGELOG.md 에 항목이 있으나 git 태그가 없는 릴리즈: ${JSON.stringify(audit.missing)} — 태그를 안 밀면 릴리즈 워크플로가 돌지 않아 npm 게시가 없다(v26.138.0 전례). 태그를 밀거나, 게시되지 않은 버전이면 헤딩 **바로 다음 줄**에 단독으로 '<!-- release-tag:none <사유> -->' 를 넣을 것.`,
    ).toEqual([]);
  });
});

// WHY (v26.102.0, ADR-031): 생성기만 커밋되고 재생성 문서가 빠진 채 "정직화 완료" 를 주장할 뻔했다. 설치자는 이 표로
//   고른 자산이 자기 CLI 에 닿는지 본다 — 각 행의 CLI 도달 라벨을 assetCliSupport(코드 SSOT)와 전수 대조한다.
describe("COMPATIBILITY.md 자산 표가 코드와 맞는다", () => {
  it("COMPATIBILITY.md 각 자산 행의 CLI 도달 라벨이 assetCliSupport 와 전수 일치", () => {
    const text = readFileSync("docs/COMPATIBILITY.md", "utf-8");
    const bundledOverride = new Set<string>(INTERNAL_BUNDLED_SKILL_IDS);
    for (const asset of EXTERNAL_ASSETS) {
      // 번들 스킬은 전용 override 라벨(4-CLI 상세 표기) — 도달 검증은 transform 테스트 담당.
      if (bundledOverride.has(asset.id)) continue;
      const row = text.split("\n").find((l) => l.startsWith(`| \`${asset.id}\` |`));
      expect(row, `COMPATIBILITY.md 에 자산 행 없음: ${asset.id}`).toBeDefined();
      const support = assetCliSupport(asset);
      const expectedReach =
        support.length === CLI_BASES.length
          ? `${CLI_BASES.length}-CLI`
          : support.length === 1 && support[0] === "claude"
            ? "Claude Code"
            : support.join("+");
      expect(
        row as string,
        `${asset.id}: CLI 열이 도달 범위(${expectedReach})와 불일치 — 'npm run gen:compat' 재실행 또는 derive 로직 확인`,
      ).toContain(`| ${expectedReach} (`);
    }
  });
});
