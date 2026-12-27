import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { residentCost } from "../src/context-cost.js";
import { INTERNAL_BUNDLED_SKILL_IDS } from "../src/external-assets.js";
import { buildAssetSpec, buildManifest } from "../src/manifest.js";
import { DEFAULT_OPTIONS, TRACKS, type Track } from "../src/types.js";

/**
 * 상주 컨텍스트 비용의 **성장** 게이트 (v26.136.0 · ADR-083) — 설치한 전원이 매 세션 읽는 양이 아무도 모르게 늘지 않게 한다.
 * 작을수록 좋다는 뜻이 아니다(사용자 확정 2026-08-30) — 필요해서 늘리는 것은 기준선을 올리면 된다.
 *
 * 막은 것: 기본 설치에 자산을 끼워 넣어 상주가 느는 것을 걸러 되돌린 적이 있다(ADR-032).
 */
interface BaselineEntry {
  items: number;
  tokens: number;
}

const baseline = JSON.parse(
  readFileSync(new URL("../context-cost-baseline.json", import.meta.url), "utf8"),
) as {
  tracks: Record<string, { directive: BaselineEntry }>;
  /** 스킬 id → descriptor 토큰 상한. */
  skillDescriptors: Record<string, number>;
};

/** `npm run cost:report` 와 같은 경로로 잰다 — 설치기와 같은 derive(`buildAssetSpec`)를 부른다(#320). */
function measure(track: Track): ReturnType<typeof residentCost> {
  const spec = buildAssetSpec({ tracks: [track], options: DEFAULT_OPTIONS });
  return residentCost(buildManifest(spec).filter((e) => e.applies(spec)));
}

const HOW_TO_RAISE =
  "상주는 설치한 전원이 매 세션 읽는다. 이 증가가 필요하면 `npm run cost:baseline` 로 기준선을 올려 " +
  "**같은 커밋에** 담고 이유를 본문에 적는다:";

describe("상주 컨텍스트 비용 ratchet (ADR-083)", () => {
  // 두 축을 나란히 본다 — 한 축만 보면 룰 10개를 큰 파일 하나로 합치는 것이 개선으로 보인다.
  // 기준선에 없는 트랙은 0 으로 읽어 여기서 걸린다.
  it.each([
    ["항목 수", "items"],
    ["토큰", "tokens"],
  ] as const)("지시문 %s 가 어느 트랙에서도 기준선을 넘지 않는다", (_label, axis) => {
    const grown = TRACKS.flatMap((track) => {
      const cap = baseline.tracks[track]?.directive[axis] ?? 0;
      const actual = measure(track).directive[axis];
      return actual > cap ? [`${track}: ${cap} → ${actual}`] : [];
    });
    expect(grown, HOW_TO_RAISE).toEqual([]);
  });

  // 총합은 막지 않는다 — 자산을 더하면 느는 것이 정상이다. 스킬마다 상한만 둔다. 모집단은 번들 스킬 전체이고(opt-in 포함),
  // 기준선에 없는 스킬은 0 으로 읽어 걸린다 — 기준선 한 줄을 지워 상한을 없앨 수 없다.
  it("스킬 descriptor 가 기준선을 넘지 않는다", () => {
    const base = buildAssetSpec({ tracks: [...TRACKS], options: DEFAULT_OPTIONS });
    const all = { ...base, selectedInternalSkills: INTERNAL_BUNDLED_SKILL_IDS };
    const actual = residentCost(buildManifest(all).filter((e) => e.applies(all)))
      .perSkillDescriptor as Record<string, number>;
    const grown = Object.entries(actual).flatMap(([id, tokens]) => {
      const cap = baseline.skillDescriptors[id] ?? 0;
      return tokens > cap ? [`${id}: ${cap} → ${tokens}`] : [];
    });
    expect(
      grown,
      `${HOW_TO_RAISE} 깎으면 스킬이 안 불린다(#333) — 늘린 이유가 발화면 올리는 것이 맞다`,
    ).toEqual([]);
  });
});
