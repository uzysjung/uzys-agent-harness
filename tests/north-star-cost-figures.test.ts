import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { residentCost } from "../src/context-cost.js";
import { buildAssetSpec, buildManifest } from "../src/manifest.js";
import { DEFAULT_OPTIONS, type Track } from "../src/types.js";

// 문서가 광고하는 상주 비용 수치 ↔ 실제 계측의 정합 게이트. 수치는 2026-12-11 에 NORTH_STAR 에서
// docs/METRICS.md 로 옮겼다(#1055) — 파일 이름은 이 게이트를 가리키는 문서들 때문에 그대로 둔다.
//
// 왜 필요한가: 이 수치는 `npm run cost:report` 가 파일에서 derive 하는데 NORTH_STAR 는 그것을
// **수기로 옮겨 적는다**. 같은 사실이 두 곳에 있으면 한쪽만 갱신되고, 그게 이미 3번 일어났다 —
// v26.117.0 최초 계측 · ADR-045 에서 +246 갱신 · 그리고 v26.121.0 에서 CL-v2 description 을
// 정직화하느라 110자 늘리면서 **수치 정정 커밋 자신이** 새 stale(5,440 vs 실측 5,467)을 낳았다.
//
// "실측"이라는 단어를 달고 틀린 값을 광고하는 것은 no-false-ship 위반이고, 이 문서는 제품의
// 차별화 주장이 걸린 곳이라 특히 그렇다. 규약(프로즈)으로 2번 실패했으므로 게이트로 내린다
// (recurrence-prevention 사다리: 기록 → 룰 → 구조).
//
// 왜 tolerance 를 두지 않는가: 근사 허용은 "조금 틀린 것은 괜찮다"를 제도화한다. 수치가
// 바뀌었으면 문서도 바뀌어야 한다 — 그 강제가 이 게이트의 전부다.

const TRACK: Track = "tooling";
const northStar = readFileSync(new URL("../docs/METRICS.md", import.meta.url), "utf8");

/** cost:report 와 동일한 경로로 실측한다 (scripts/context-cost-report.mjs 참조). */
function measured() {
  // installer 와 같은 derive (#320) — 손조립 spec 은 번들 스킬을 계측에서 빠뜨린다.
  const spec = buildAssetSpec({ tracks: [TRACK], options: DEFAULT_OPTIONS });
  return residentCost(buildManifest(spec).filter((e) => e.applies(spec)));
}

/**
 * 내역 표기는 `<라벨> N개 ~T` 한 형태다 (ADR-053 로 개수 축이 1차가 되면서 통일).
 * 두 값을 **한 정규식에서** 뽑는 이유: 따로 뽑으면 문서에서 개수만 갱신되고 토큰이 남는
 * 부분 stale 을 게이트가 못 본다 — 그게 이 파일이 존재하는 실패 유형 자체다.
 */
function statedFigures(label: string): { items: number; tokens: number } {
  const m = new RegExp(`${label}\\s*([\\d,]+)개\\s*~([\\d,]+)`).exec(northStar);
  if (!m?.[1] || !m?.[2])
    throw new Error(
      `docs/METRICS.md 에서 "${label}" 의 (개수, 토큰) 표기를 못 찾았다 — ` +
        "표기가 바뀌었으면 이 게이트도 같이 고쳐라",
    );
  return { items: Number(m[1].replace(/,/g, "")), tokens: Number(m[2].replace(/,/g, "")) };
}

describe("METRICS 상주 비용 수치 ↔ 실측", () => {
  const r = measured();

  it("두 축과 합계가 각각 실측과 일치한다 (ADR-083)", () => {
    // 이 줄이 빨간불이면 고칠 곳은 테스트가 아니라 docs/METRICS.md 다: npm run cost:report 를 돌려
    // 나온 값을 옮겨 적어라.
    //
    // **축을 따로 문다**: 합계만 재면 지시문이 늘고 발화 표면이 줄어 상쇄될 때 통과한다.
    // 그 둘은 판정이 정반대라(지시문 증가 = 나쁨, 발화 표면 증가 = 자산 추가) 상쇄가 곧 은폐다.
    const axes = [
      ["지시문", r.directive.items, r.directive.tokens],
      ["발화 표면", r.firing.items, r.firing.tokens],
      ["합계", r.items.total, r.total],
    ] as const;
    for (const [label, items, tokens] of axes) {
      expect(statedFigures(label), `${label} 축`).toEqual({ items, tokens });
    }
  });

  it("표면별 내역 4개가 각각 실측과 일치한다 (개수·토큰 양축)", () => {
    // 축 소계만 재면 그 안에서 두 표면이 반대로 움직일 때 통과한다 — 내역까지 고정해야 가드다.
    const surfaces = [
      ["rules", r.items.rules, r.rules],
      ["CLAUDE\\.md", r.items.claudeMd, r.projectClaudeMd],
      ["agent", r.items.agents, r.agentDescriptors],
      ["skill", r.items.skills, r.skillDescriptors],
    ] as const;
    for (const [label, items, tokens] of surfaces) {
      expect(statedFigures(label), `${label} 내역`).toEqual({ items, tokens });
    }
  });

  it("11개 트랙 수치를 문서에 복제하지 않는다 (SSOT = baseline)", () => {
    // doc-governance: 같은 사실을 두 곳에 두면 한쪽이 썩는다. tooling 만 문서에 두는 이유는
    // 위 두 게이트가 그것만 대조하기 때문이다 — 대조되지 않는 수치를 늘리면 그게 곧 stale 밭이다.
    // 게이트 없이 옮겨 적힌 트랙명이 있으면 여기서 잡는다.
    const ungated = [
      "csr-supabase",
      "csr-fastify",
      "csr-fastapi",
      "ssr-htmx",
      "ssr-htmx-fastify",
      "ssr-htmx-hono",
      "ssr-nextjs",
    ];
    const leaked = ungated.filter((t) => new RegExp(`${t}\\s*[:\\s]*\\d`).test(northStar));
    expect(leaked, `게이트 없는 트랙 수치가 문서에 복제됐다: ${leaked.join(", ")}`).toEqual([]);
  });

  it("실측 수치를 실제로 읽고 있다 (시어터 방지)", () => {
    // 위 단언들이 0 == 0 으로 통과하는 상태를 막는다. residentCost 가 빈 계획을 받거나
    // 정규식이 아무것도 못 잡으면 이 테스트가 먼저 죽는다.
    expect(r.total).toBeGreaterThan(1000);
    expect(r.rules).toBeGreaterThan(0);
    expect(r.skillDescriptors).toBeGreaterThan(0);
    expect(r.agentDescriptors).toBeGreaterThan(0);
    expect(r.projectClaudeMd).toBeGreaterThan(0);
    // 개수 축도 같은 시어터 방지가 필요하다 — 0개짜리 계획을 받아도 0 == 0 은 통과한다.
    expect(r.items.total).toBeGreaterThan(10);
    expect(r.items.rules).toBeGreaterThan(0);
    expect(r.items.skills).toBeGreaterThan(0);
    expect(r.items.agents).toBeGreaterThan(0);
    // 설치는 CLAUDE.md 를 **둘** 놓는다 — 앵커 `.claude/CLAUDE.md` + 스캐폴드 루트 `CLAUDE.md`.
    // 1 이 나오면 한쪽이 계측에서 빠진 것이고, 그게 v26.140.0 까지의 상태였다.
    expect(r.items.claudeMd).toBe(2);
    // 축이 0 이면 위 축 단언이 0 == 0 으로 통과한다.
    expect(r.directive.tokens).toBeGreaterThan(0);
    expect(r.firing.tokens).toBeGreaterThan(0);
    expect(r.directive.tokens + r.firing.tokens).toBe(r.total);
  });
});
