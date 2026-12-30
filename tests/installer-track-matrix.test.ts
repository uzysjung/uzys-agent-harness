/**
 * Track 매트릭스 검증 — 11 Track × external asset 매핑 (v0.5.0).
 *
 * SPEC: docs/specs/new-tracks-pm-growth.md AC3 (이전 docs/specs/cli-rewrite-completeness.md F4, AC2)
 *
 * 각 Track에 대해 runExternalInstall이 정확히 어떤 자산 ID들을 호출하는지 검증.
 * 실제 spawn은 mock으로 차단 (no real `claude plugin install`).
 *
 * 매핑 출처: src/external-assets.ts (bash setup-harness.sh@911c246~1 등가).
 */
import type { SpawnSyncReturns } from "node:child_process";
import { describe, expect, it, vi } from "vitest";
import {
  EXTERNAL_ASSETS,
  INTERNAL_BUNDLED_SKILL_IDS,
  isAssetSelected,
} from "../src/external-assets.js";
import { type ExternalInstallerDeps, runExternalInstall } from "../src/external-installer.js";
import { buildManifest } from "../src/manifest.js";
import { hasDevTrack } from "../src/track-match.js";
import { DEFAULT_OPTIONS, type OptionFlags, TRACKS, type Track } from "../src/types.js";

type SpawnFn = NonNullable<ExternalInstallerDeps["spawn"]>;

function ok(): SpawnSyncReturns<string> {
  return { pid: 0, output: [], stdout: "", stderr: "", status: 0, signal: null };
}

function makeMockSpawn(): SpawnFn {
  return vi.fn(() => ok()) as unknown as SpawnFn;
}

function runForTrack(
  tracks: Track[],
  options: Partial<OptionFlags> = {},
  // v26.81.0 (ADR-022) — 자산 opt-in 은 forceInclude(--with <id>) 로 전달.
  forceInclude: string[] = [],
): { ids: string[] } {
  const report = runExternalInstall(
    {
      tracks,
      options: { ...DEFAULT_OPTIONS, ...options },
      cli: ["claude"],
      ...(forceInclude.length > 0 ? { userOverride: { forceInclude, forceExclude: [] } } : {}),
    },
    { spawn: makeMockSpawn(), log: () => {}, warn: () => {}, assets: EXTERNAL_ASSETS },
  );
  return { ids: report.attempted.map((r) => r.asset.id) };
}

describe("Track matrix — assets called per track", () => {
  it("#709 — data/tooling 은 frontend-design 을 안 받는다 · 고르면 받는다", () => {
    for (const t of ["data", "tooling"] as const)
      expect(runForTrack([t]).ids, `${t} 가 frontend-design 을 받았다`).not.toContain(
        "frontend-design",
      );
    expect(runForTrack(["data"], {}, ["frontend-design"]).ids).toContain("frontend-design");
  });

  it("#709 #715 대조군 — UI 트랙은 frontend-design 을 받고 full 도 vercel-cli 는 미리 받지 않는다", () => {
    expect(runForTrack(["csr-fastapi"]).ids).toContain("frontend-design");
    const full = runForTrack(["full"]).ids;
    expect(full).toContain("frontend-design");
    expect(full).not.toContain("vercel-cli");
  });

  // #492 — 이 자리를 지키던 세 판(addy-agent-skills · ecc-plugin · --with-prune)은 자산과
  // 플래그가 함께 은퇴했다. 계약(“opt-in 은 --with 로만 들어온다 · 다른 opt-in 을 끌고 오지
  // 않는다”)은 살아 있는 자산으로 그대로 잰다.
  it("--with bmad-method adds bmad only (다른 opt-in 은 안 딸려 온다)", () => {
    const { ids } = runForTrack(["tooling"], {}, ["bmad-method"]);
    expect(ids).toContain("bmad-method");
    expect(ids).not.toContain("openspec");
  });
});

// === v0.5.0 — 신규 Track 매핑 검증 (P2-T4 합집합 회귀 + P3-T2 신규 Track) ===
describe("Track matrix — v0.5.0 신규 Track", () => {
  // 2026-08-02 정비(ADR-060) 회귀 — north-star·gh-issue-workflow 는 COMMON_SKILL_DIRS(전 트랙
  // 무조건 설치)에서 카탈로그로 옮겼다. 조건 표현이 트랙 하나라도 빠뜨리면 그 트랙 설치자는
  // 조용히 잃는다 (리뷰 P1-3 이 지적한 강등 금지 — 이 테스트가 그 결정을 지킨다).
  //
  // 2026-08-02 복원(ADR-062) — **같은 결정을 지키되 표면을 옮겼다.** 두 스킬이 internal 로
  // 돌아가면서 `runExternalInstall` 의 시도 목록에서 빠졌고, 그 목록으로 계속 재면 "전 트랙
  // 도달"이 아니라 "전 트랙 미도달"만 확인하게 된다. 실제로 파일을 깔지 정하는 곳은 두 군데다:
  // installer 의 `selectedInternalSkills` 계산(isAssetSelected)과 manifest 항목의 `applies`.
  // 둘 다 트랙별로 돌린다 — 하나만 보면 선택은 됐는데 복사가 안 되는 경우를 놓친다.
  // 2026-08-02 AC9 — `objective-brief` 신설분을 같은 단언에 넣는다. 신설이라 "이관 전 범위 유지"는
  // 해당 없지만 **검사해야 할 성질은 같다**: 카탈로그 condition 이 any-track 인데 어느 트랙에서
  // 선택되지 않거나 선택만 되고 복사가 안 되면 그 트랙 설치자는 조용히 잃는다. 목록을 나누면
  // 신설 자산만 이 검사를 빠져나가는 두 번째 경로가 생긴다.
  // ADR-064 — `audit-harness-fit` 신설분도 같은 단언에 넣는다. 근거는 위 AC9 와 같다:
  // 목록을 나누면 신설 자산만 이 검사를 빠져나가는 경로가 또 생긴다.
  // ADR-105 (#726) — model-orchestration · external-model-consult · natural-korean 이 opt-in 에서 dev 트랙
  //   기본으로 옮겼다.
  // ADR-109 (#729) — multi-model-debate 는 dev 트랙 기본, 브라우저 위임 3종은 opt-in 번들 스킬로 들어왔다.
  //   opt-in 번들 스킬이 다시 생겼으니 "트랙만으로는 안 깔리고 --with 로만 깔린다"를 여기서 다시 문다.
  it("번들 스킬은 선언된 도달 범위대로 깔린다 — 전 트랙 · dev 트랙 · opt-in", () => {
    const allTrack = [
      "north-star",
      "gh-issue-workflow",
      "objective-brief",
      "audit-harness-fit",
      "compaction-handoff",
      "multi-persona-review",
    ];
    const devOnly = [
      "user-centered-explanation",
      "audit-service-gaps",
      "recurrence-prevention",
      "model-orchestration",
      "external-model-consult",
      "natural-korean",
      "multi-model-debate",
      "market-ready",
    ];
    // #971 — benchmark-checklist 도 opt-in 번들 스킬이다.
    const optIn = [
      "gemini-delegate",
      "chatgpt-delegate",
      "genspark-delegate",
      "benchmark-checklist",
    ];
    // ci-scaffold 는 번들 스킬이 아니라 `.github/workflows/` 를 쓰는 자산이다 — 선택만 트랙 전수로 잰다.
    for (const t of TRACKS) {
      expect(
        isAssetSelected("ci-scaffold", { tracks: [t], options: { ...DEFAULT_OPTIONS } }),
        `${t}: ci-scaffold 기본 여부가 dev 트랙과 다르다`,
      ).toBe(hasDevTrack([t]));
    }
    for (const t of TRACKS) {
      const ctx = { tracks: [t], options: { ...DEFAULT_OPTIONS } };
      // installer.ts 의 selectedInternalSkills 와 같은 계산.
      const selected = INTERNAL_BUNDLED_SKILL_IDS.filter((id) => isAssetSelected(id, ctx));
      const manifest = buildManifest({ tracks: [t], selectedInternalSkills: selected });
      const copied = (id: string) =>
        manifest
          .find((e) => e.source === `skills/${id}`)
          ?.applies({ tracks: [t], selectedInternalSkills: selected }) === true;

      for (const id of allTrack) {
        expect(selected, `${t}: ${id} 가 선택되지 않는다`).toContain(id);
        expect(copied(id), `${t}: ${id} 가 선택됐는데 manifest 가 복사하지 않는다`).toBe(true);
      }
      const isDev = hasDevTrack([t]);
      for (const id of devOnly) {
        expect(selected.includes(id), `${t}: ${id} dev-track 게이팅 불일치`).toBe(isDev);
        expect(copied(id), `${t}: ${id} 복사 여부가 선택과 불일치`).toBe(isDev);
      }
      // opt-in 은 트랙만으론 절대 안 깔린다 — 되면 사용자가 안 고른 자산을 설치하는 것이다.
      for (const id of optIn) {
        expect(selected, `${t}: opt-in ${id} 가 트랙만으로 설치된다`).not.toContain(id);
        expect(copied(id), `${t}: opt-in ${id} 가 트랙만으로 복사된다`).toBe(false);
      }
      // --with <id>(위저드 체크와 같은 forceInclude)로는 어느 트랙에서든 선택·복사된다.
      const withCtx = { ...ctx, userOverride: { forceInclude: [...optIn], forceExclude: [] } };
      const withSelected = INTERNAL_BUNDLED_SKILL_IDS.filter((id) => isAssetSelected(id, withCtx));
      const withManifest = buildManifest({ tracks: [t], selectedInternalSkills: withSelected });
      for (const id of optIn) {
        expect(withSelected, `${t}: --with ${id} 가 선택되지 않는다`).toContain(id);
        expect(
          withManifest
            .find((e) => e.source === `skills/${id}`)
            ?.applies({ tracks: [t], selectedInternalSkills: withSelected }),
          `${t}: --with ${id} 가 선택됐는데 manifest 가 복사하지 않는다`,
        ).toBe(true);
      }
    }
  });
});
