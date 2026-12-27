import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  assetTrustTier,
  DEV_METHOD_SKILL_IDS,
  EXTERNAL_ASSETS,
  type ExternalAsset,
  experimentalOptInCandidates,
  filterApplicableAssets,
  INTERNAL_BUNDLED_SKILL_IDS,
  REMOVED_CATALOG_ASSETS,
  shouldInstallAsset,
  TRUST_TIER,
} from "../src/external-assets.js";
import { hasUiTrack } from "../src/track-match.js";
import { DEFAULT_OPTIONS, type OptionFlags, TRACKS, type Track } from "../src/types.js";

const NO_OPTIONS: OptionFlags = { ...DEFAULT_OPTIONS };
const REPO_ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");

describe("Trust Tier (v26.71.0, PRD v26-71; v26.79.0 SSOT derive)", () => {
  // v26.79.0 — tier 는 이제 ExternalAsset.tier 필수 필드 (컴파일러가 누락 차단).
  //   TRUST_TIER 는 거기서 derive. 따라서 검증해야 할 WHY 가 바뀌었다:
  //   "라벨 누락"(컴파일 에러로 불가)이 아니라 → derive 가 lossless 한가 (중복 id 금지).
  it("자산 id 는 유일 — 중복 시 TRUST_TIER derive(Object.fromEntries)가 tier 를 silent drop", () => {
    const ids = EXTERNAL_ASSETS.map((a) => a.id);
    const dups = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dups).toEqual([]);
    // derive 가 전 자산을 1:1 반영 (key 수 === 자산 수).
    expect(Object.keys(TRUST_TIER)).toHaveLength(EXTERNAL_ASSETS.length);
  });

  // v26.80.0 (Phase P — 보안 wedge): npm/npx-run 자산은 전부 정확 semver pin.
  //   WHY: vetting 은 시점 검증인데 @latest/unpinned 는 미래 코드 실행 — hijacked vetted
  //   repo 가 사용자에게 직행하는 구멍 (ADR-021 "지속 검증되는 큐레이션" 주장과 모순).
  //   bump 는 A2 자산 audit 주기에 Docker 검증 후 (COMPATIBILITY.md §pinning).
  it("npm/npx-run 자산은 전부 정확 semver pinned — @latest/range/이름 인라인 금지", () => {
    for (const a of EXTERNAL_ASSETS) {
      const m = a.method;
      if (m.kind !== "npm" && m.kind !== "npx-run") continue;
      expect(m.version, `${a.id} version 은 정확 semver`).toMatch(/^\d+\.\d+\.\d+$/);
      // pkg/cmd 는 bare 이름 — "@latest"/"@1.2.3" 인라인 재발 금지 (scoped @scope/ 는 허용).
      const name = m.kind === "npm" ? m.pkg : m.cmd;
      expect(name, `${a.id} 이름에 버전 인라인 금지`).not.toMatch(/@(latest|next|\d)/);
    }
  });
});

describe("shouldInstallAsset — experimental opt-in (v26.71.1, PRD v26-71 R6/AC4)", () => {
  // WHY: R6 = "T3(Experimental) 는 경고 + opt-in (pre-check 안 함)". AC4 = opt-in only.
  //   v26.71.0 은 recommendedExternalAssets(pre-check)에만 적용 → 비대화형 install 경로
  //   (filterApplicableAssets→shouldInstallAsset)에 누락 → experimental 이 default 설치되던 버그.
  //   이 describe 는 condition-only 미설치 + forceInclude 시 설치(선택권 유지)를 고정한다.
  it("experimental(T3) 은 condition 매치만으론 미설치 (opt-in only)", () => {
    const rw = EXTERNAL_ASSETS.find((a) => a.id === "railway-skills");
    if (!rw) throw new Error("railway-skills missing");
    expect(assetTrustTier("railway-skills")).toBe("experimental");
    // 2026-08-02 사용자 결정 (ADR-063) — railway-skills 가 opt-in 이 되면서 카탈로그에
    //   "condition 은 매치하는데 T3" 인 자산이 0개가 됐다. 실 entry 로 재면 condition 이
    //   false 라서 통과하고 T3 게이트는 아무것도 안 문다 → condition 만 되돌린 사본으로
    //   게이트 자체를 계속 고정한다 (id 유지 = TRUST_TIER 조회가 여전히 experimental).
    const trackConditioned: ExternalAsset = {
      ...rw,
      condition: { kind: "any-track", tracks: ["csr-fastify"] },
    };
    expect(
      shouldInstallAsset(trackConditioned, { tracks: ["csr-fastify"], options: NO_OPTIONS }),
    ).toBe(false);
    // 실 entry 도 물론 미설치 — 다만 사유가 tier 가 아니라 opt-in condition 이다.
    expect(shouldInstallAsset(rw, { tracks: ["csr-fastify"], options: NO_OPTIONS })).toBe(false);
  });

  it("experimental 도 forceInclude(--with / interactive 체크) 시 설치 (강제 차단 아님 — AC4)", () => {
    const rw = EXTERNAL_ASSETS.find((a) => a.id === "railway-skills");
    if (!rw) throw new Error("railway-skills missing");
    expect(
      shouldInstallAsset(rw, {
        tracks: ["csr-fastify"],
        options: NO_OPTIONS,
        userOverride: { forceInclude: ["railway-skills"], forceExclude: [] },
      }),
    ).toBe(true);
  });

  it("experimentalOptInCandidates 는 forceInclude(--with) 된 것 제외 (이미 설치되므로)", () => {
    const ids = experimentalOptInCandidates({
      tracks: ["csr-fastify"],
      options: NO_OPTIONS,
      userOverride: { forceInclude: ["railway-skills"], forceExclude: [] },
    }).map((a) => a.id);
    expect(ids).not.toContain("railway-skills"); // 이미 opt-in → 힌트 불필요
  });
});

describe("external-assets EXTERNAL_ASSETS catalog", () => {
  // update 화면이 뺀 자산마다 "대신 `--with <replacedBy>`" 를 권한다 — 카탈로그에 없는 id 를 권하면 그 명령은 거절된다.
  it("#726 — 뺀 자산은 카탈로그 밖이고 권하는 대체 자산은 카탈로그 안이다", () => {
    const ids = new Set(EXTERNAL_ASSETS.map((a) => a.id));
    for (const [id, { replacedBy }] of Object.entries(REMOVED_CATALOG_ASSETS)) {
      expect(ids.has(id), `${id} 가 카탈로그에 되살아났다`).toBe(false);
      if (replacedBy !== undefined) expect(ids.has(replacedBy), replacedBy).toBe(true);
    }
  });

  // v26.87.0 — dev-method skills (uzys 1st-party, internal templates). Promise=Impl:
  //   official tier + has-dev-track condition + internal method = repo-bundled, core on
  //   dev tracks, NOT a github source (those repos don't exist → false-ship). drift 시 fail.
  it("dev-method skills: internal/official/has-dev-track", () => {
    const byId = (id: string) => EXTERNAL_ASSETS.find((a) => a.id === id);
    for (const id of DEV_METHOD_SKILL_IDS) {
      const a = byId(id);
      if (!a) throw new Error(`${id} missing`);
      expect(assetTrustTier(id)).toBe("official");
      expect(a.source).toBe("uzys");
      expect(a.condition.kind).toBe("has-dev-track");
      // internal method (repo-bundled) — NOT a github skill source (would crash at install).
      expect(a.method.kind).toBe("internal");
      if (a.method.kind !== "internal") throw new Error("not internal");
      expect(a.method.key).toBe(id);
    }
  });

  // 2026-08-02 복원 (ADR-062) — 여기 있던 `INTERNAL_BUNDLED == DEV_METHOD` 집합 등식을 교체했다.
  //   그 등식은 두 상수가 같던 시절에만 성립하는 **프록시**였고, 주석이 밝힌 진짜 의도는
  //   "번들 목록의 모든 id 가 실제로 templates/skills/<id> 로 존재"였다. 복원으로 superset 이
  //   진부분집합이 되는 순간(전 트랙 2종·opt-in 2종 합류) 등식은 의도와 무관하게 깨진다 —
  //   그래서 프록시를 실제 속성 둘로 바꾼다: ⓐ 디렉터리 실재 ⓑ 포함관계.
  //   (같은 교훈이 `tests/wizard-bundle.test.ts` 에 이미 기록돼 있다.)
  it("번들 스킬 목록 ⓐ 전 id 가 templates/skills/<id>/SKILL.md 로 실재 ⓑ DEV_METHOD ⊆ INTERNAL_BUNDLED", () => {
    // ⓐ 없으면 manifest dir copy 가 silent skip 되어 "카탈로그엔 있는데 안 깔린다"가 된다.
    for (const id of INTERNAL_BUNDLED_SKILL_IDS) {
      const skillMd = join(REPO_ROOT, "templates", "skills", id, "SKILL.md");
      expect(existsSync(skillMd), `${id}: templates/skills/${id}/SKILL.md 부재`).toBe(true);
    }
    // ⓑ dev-method 는 번들의 부분집합이다 — 빠지면 dir copy 대상에서 누락된 채 wizard 에만 뜬다.
    for (const id of DEV_METHOD_SKILL_IDS) {
      expect(INTERNAL_BUNDLED_SKILL_IDS, `${id}: dev-method 인데 번들 목록에 없다`).toContain(id);
    }
  });

  // WHY core-on-dev-tracks: official tier (not experimental) + has-dev-track → installs by
  //   default on any dev track, but forceExclude (wizard uncheck / --without) must drop it.
  it("dev-method skills install by default on dev tracks, droppable via forceExclude", () => {
    const handoff = EXTERNAL_ASSETS.find((a) => a.id === "compaction-handoff");
    if (!handoff) throw new Error("compaction-handoff missing");
    // tooling = dev track → default install.
    expect(shouldInstallAsset(handoff, { tracks: ["tooling"], options: NO_OPTIONS })).toBe(true);
    // executive (non-dev) → not installed.
    expect(shouldInstallAsset(handoff, { tracks: ["executive"], options: NO_OPTIONS })).toBe(false);
    // dev track but user unchecks in wizard / --without → dropped.
    expect(
      shouldInstallAsset(handoff, {
        tracks: ["tooling"],
        options: NO_OPTIONS,
        userOverride: { forceInclude: [], forceExclude: ["compaction-handoff"] },
      }),
    ).toBe(false);
  });
});

// 고르지 않은 것이 깔리거나 docs/TRACKS.md 가 약속한 것이 빠지면 설치자가 바로 겪는다.
it("트랙마다 기본으로 깔리는 외부 자산이 docs/TRACKS.md 의 약속과 같다", () => {
  const ui = ["frontend-design"];
  const react = [...ui, "react-best-practices", "shadcn-ui"];
  const supabase = ["supabase-agent-skills", "postgres-best-practices"];
  const expected: Record<Track, string[]> = {
    base: [],
    tooling: [],
    "csr-supabase": [...react, ...supabase],
    "csr-fastify": react,
    "csr-fastapi": react,
    "ssr-htmx": ui,
    "ssr-htmx-fastify": ui,
    "ssr-htmx-hono": ui,
    "ssr-nextjs": react,
    data: ["anthropic-data-plugin"],
    executive: ["anthropic-document-skills"],
    full: [...react, ...supabase, "anthropic-data-plugin", "anthropic-document-skills"],
    "project-management": [],
    "growth-marketing": [],
  };
  const bundled = new Set<string>([...INTERNAL_BUNDLED_SKILL_IDS, "ci-scaffold"]);
  for (const track of TRACKS) {
    const defaults = EXTERNAL_ASSETS.filter(
      (a) => !bundled.has(a.id) && shouldInstallAsset(a, { tracks: [track], options: NO_OPTIONS }),
    ).map((a) => a.id);
    expect(defaults.sort(), track).toEqual([...expected[track]].sort());
  }
});

// #709 (ADR-101) — 트랙 기본값은 스택이 정한다 + MCP 서버의 선택 경로.
describe("#709 — 트랙 기본값 · railway-mcp-server 선택 항목", () => {
  const find = (id: string): ExternalAsset => {
    const a = EXTERNAL_ASSETS.find((x) => x.id === id);
    if (!a) throw new Error(`${id} missing`);
    return a;
  };

  it("frontend-design 은 UI 가 있는 트랙(csr-* · ssr-* · full)만 미리 체크한다 — data · tooling · base 는 아니다", () => {
    const c = find("frontend-design").condition;
    expect(c.kind).toBe("any-track");
    const tracks = c.kind === "any-track" ? [...c.tracks].sort() : [];
    expect(tracks).toEqual(TRACKS.filter((t) => hasUiTrack([t])).sort());
    for (const t of ["data", "tooling", "base"] as const) expect(tracks).not.toContain(t);
  });
});

describe("shouldInstallAsset — track conditions", () => {
  it("any-track condition matches when at least one track is in the set", () => {
    const dataPlugin = EXTERNAL_ASSETS.find((a) => a.id === "anthropic-data-plugin");
    if (!dataPlugin) throw new Error("anthropic-data-plugin missing");
    expect(shouldInstallAsset(dataPlugin, { tracks: ["data"], options: NO_OPTIONS })).toBe(true);
    expect(shouldInstallAsset(dataPlugin, { tracks: ["full"], options: NO_OPTIONS })).toBe(true);
    expect(shouldInstallAsset(dataPlugin, { tracks: ["tooling"], options: NO_OPTIONS })).toBe(
      false,
    );
  });
});

describe("filterApplicableAssets", () => {
  it("forceInclude (--with <id>) adds opt-in assets to base track set", () => {
    // v26.81.0 (ADR-022) — 옵션 플래그 → forceInclude 의미 전환 (동일 의도: 기본셋 + opt-in 추가).
    const apps = filterApplicableAssets(EXTERNAL_ASSETS, {
      tracks: ["tooling"] as Track[],
      options: NO_OPTIONS,
      userOverride: {
        forceInclude: ["bmad-method", "claude-security", "openspec"],
        forceExclude: [],
      },
    });
    const ids = apps.map((a) => a.id);
    expect(ids).toContain("bmad-method");
    expect(ids).toContain("claude-security");
    expect(ids).toContain("openspec");
  });
});

describe("v26.47.0 — shouldInstallAsset userOverride (Phase C full)", () => {
  // 2026-08-02 정비 — 표본 자산이 polars-K-Dense(제거)에서 anthropic-data-plugin 으로 바뀌었다.
  //   조건은 같다: `any-track ["data","full"]` + vetted/official.
  const dataPlugin = () => {
    const a = EXTERNAL_ASSETS.find((x) => x.id === "anthropic-data-plugin");
    if (!a) throw new Error("anthropic-data-plugin missing");
    return a;
  };

  it("forceExclude > condition: 매칭 자산도 강제 제외", () => {
    // data track 에서 추천이지만 사용자가 unchecked
    expect(
      shouldInstallAsset(dataPlugin(), {
        tracks: ["data"] as Track[],
        options: NO_OPTIONS,
        userOverride: { forceInclude: [], forceExclude: ["anthropic-data-plugin"] },
      }),
    ).toBe(false);
  });

  it("forceInclude > condition: 미매칭 자산도 강제 포함", () => {
    // tooling track 은 추천 X — 사용자가 명시 추가
    expect(
      shouldInstallAsset(dataPlugin(), {
        tracks: ["tooling"] as Track[],
        options: NO_OPTIONS,
        userOverride: { forceInclude: ["anthropic-data-plugin"], forceExclude: [] },
      }),
    ).toBe(true);
  });

  it("forceExclude > forceInclude (동시 명시 시 exclude 우선)", () => {
    expect(
      shouldInstallAsset(dataPlugin(), {
        tracks: ["data"] as Track[],
        options: NO_OPTIONS,
        userOverride: {
          forceInclude: ["anthropic-data-plugin"],
          forceExclude: ["anthropic-data-plugin"],
        },
      }),
    ).toBe(false);
  });
});
