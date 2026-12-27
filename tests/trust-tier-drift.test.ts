import { describe, expect, it } from "vitest";
import { EXTERNAL_ASSETS, TRUST_TIER } from "../src/external-assets.js";
import { repoForAsset } from "../src/trust-tier-drift.js";

describe("repo 해석 — star 기반 자산 전부 repo 도출 필수", () => {
  it("모든 vetted/experimental 자산이 owner/repo 로 해석된다", () => {
    // WHY: 도출 실패한 자산은 driftTargets 에서 silently 누락 → drift CI 가 그 자산을 영영
    //      안 봄 (큐레이션이 썩어도 감지 불가). 새 자산 추가 시 이 테스트가 override 누락을 잡는다.
    const starBased = EXTERNAL_ASSETS.filter(
      (a) => TRUST_TIER[a.id] === "vetted" || TRUST_TIER[a.id] === "experimental",
    );
    const unresolved = starBased.filter((a) => !repoForAsset(a)).map((a) => a.id);
    expect(unresolved).toEqual([]);
  });
});
