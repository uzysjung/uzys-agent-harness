import { describe, expect, it } from "vitest";
import { DEV_METHOD_SKILL_IDS, EXTERNAL_ASSETS } from "../src/external-assets.js";
import { buildPageGroups, INSTALL_TARGET_PAGES } from "../src/prompts.js";

/**
 * #421 ② (사용자 결정 2026-09-20, ADR-092) — 방법론 스킬은 개별 행이다. ADR-028 의 번들 행
 * ("uzys 하네스 방법론 N종")은 하나만 빼고 싶어도 못 빼고 각각의 설명이 없어 되돌렸다.
 */
describe("wizard 렌더: 방법론 스킬 개별 행 (ADR-092)", () => {
  const rendered = () =>
    INSTALL_TARGET_PAGES.flatMap((p) => buildPageGroups(p.cats, new Set<string>()).flatItems);

  it("방법론 스킬 각각이 자기 행으로 렌더되고 설명(hint)이 붙는다", () => {
    const items = rendered();
    for (const id of DEV_METHOD_SKILL_IDS) {
      const row = items.find((i) => i.value === `asset:${id}`);
      expect(row, `방법론 스킬 ${id} 가 어떤 페이지에도 개별 행으로 없다`).toBeDefined();
      expect(
        row?.hint,
        `${id} 행에 설명이 없다 — 이름만으로는 체크를 풀지 말지 판단할 수 없다`,
      ).toBeTruthy();
    }
  });

  it("모든 카탈로그 자산이 어느 페이지엔가 개별 행으로 도달한다 (누락 0)", () => {
    const values = new Set(rendered().map((i) => i.value));
    for (const a of EXTERNAL_ASSETS) {
      expect(
        values,
        `자산 "${a.id}" 가 어떤 wizard 페이지에도 렌더되지 않음 → 선택 불가`,
      ).toContain(`asset:${a.id}`);
    }
  });
});
