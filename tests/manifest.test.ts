import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { INTERNAL_BUNDLED_SKILL_IDS } from "../src/external-assets.js";
import { buildManifest, resolveRules } from "../src/manifest.js";
import { TRACKS } from "../src/types.js";

describe("resolveRules", () => {
  it("does not include DEV rules for executive-only", () => {
    const rules = resolveRules({ tracks: ["executive"] });
    expect(rules).not.toContain("test-policy");
  });

  // 2026-08-02 정비 — 기술스택 상세 룰 8종(shadcn·nextjs·htmx·pyside6·database·api-contract·
  //   data-analysis·tauri)이 배포에서 빠져 트랙 매핑에 남은 것은 `cli-development` 하나다.
  //   그래도 union 축은 계속 물어야 한다: 트랙을 섞었을 때 한쪽 트랙의 룰이 빠지면 그건
  //   매핑이 아니라 덮어쓰기다.
  it("appends per-track rules union", () => {
    const mixed = resolveRules({ tracks: ["tooling", "executive"] });
    expect(mixed).toContain("cli-development");

    expect(resolveRules({ tracks: ["executive"] })).not.toContain("cli-development");
  });
});

describe("buildManifest", () => {
  // ADR-090 (#452) — ECC 폴백 에이전트 축이 은퇴로 비었고(그 계약의 표본은 스킬 쪽 C2 테스트가
  // 이어받는다), 그 자리에 **트랙 조건부 강등**이 들어왔다. 두 에이전트는 전 트랙 상주였는데
  // 도메인을 안 고른 설치자에게는 열릴 일이 없어 descriptor 만 물고 있었다.
  it("data-analyst · strategist: 도메인 트랙에만 깔린다 (ADR-090 강등)", () => {
    const entry = (id: string) =>
      buildManifest({ tracks: [...TRACKS] }).find((e) => e.source === `agents/${id}.md`);
    const da = entry("data-analyst");
    const st = entry("strategist");
    expect(da, "data-analyst 가 manifest 에 없다").toBeDefined();
    expect(st, "strategist 가 manifest 에 없다").toBeDefined();

    expect(da?.applies({ tracks: ["data"] })).toBe(true);
    expect(da?.applies({ tracks: ["full"] })).toBe(true);
    expect(da?.applies({ tracks: ["tooling"] })).toBe(false);

    expect(st?.applies({ tracks: ["executive"] })).toBe(true);
    expect(st?.applies({ tracks: ["full"] })).toBe(true);
    expect(st?.applies({ tracks: ["tooling"] })).toBe(false);

    // 전 트랙 축이 통째로 죽지는 않았다 — 같은 조회로 reviewer 는 어느 트랙에나 깔린다.
    const rv = entry("reviewer");
    expect(rv?.applies({ tracks: ["tooling"] })).toBe(true);
    expect(rv?.applies({ tracks: ["executive"] })).toBe(true);
  });

  // v26.87.0 — dev-method skills (uzys 1st-party, internal). no-false-ship invariant:
  //   the copy is gated on selectedInternalSkills (computed by installer via isAssetSelected),
  //   NOT on track alone — so a wizard uncheck / `--without <id>` actually drops the copy.
  //   WHY a track-only gate would be wrong: it would ignore the user's deselection and still
  //   ship the skill, contradicting the advertised "selectable" surface.
  it("dev-method skill copies are gated by selectedInternalSkills (respect uncheck)", () => {
    // 2026-08-02 정비 (ADR-060) — 표본이 multi-persona-review(이관)에서 compaction-handoff
    //   (잔존 유일 번들)로 바뀌었다. 검증하는 술어는 그대로다.
    const m = buildManifest({ tracks: ["tooling"] });
    const entry = m.find((e) => e.source === "skills/compaction-handoff");
    // entry always present in manifest — applies() gates it (parity with uzys/* commands).
    expect(entry).toBeDefined();
    expect(entry?.target).toBe(".claude/skills/compaction-handoff");
    // selected (installer included it) → copied.
    expect(
      entry?.applies({ tracks: ["tooling"], selectedInternalSkills: ["compaction-handoff"] }),
    ).toBe(true);
    // a dev track but NOT in the selected set (user unchecked / --without) → dropped,
    //   even though another internal skill IS selected.
    expect(entry?.applies({ tracks: ["tooling"], selectedInternalSkills: ["other-skill"] })).toBe(
      false,
    );
    // selectedInternalSkills omitted → 카탈로그 조건 폴백(#602 — ui-visual-review 는 UI 트록에서
    // 선택된다). 빈 배열은 명시적 "아무것도 안 골랐다" → dropped.
    expect(entry?.applies({ tracks: ["tooling"] })).toBe(false);
    expect(entry?.applies({ tracks: ["tooling"], selectedInternalSkills: [] })).toBe(false);
  });

  it("every manifest source exists under templates/ (silent-skip guard)", () => {
    // installer 는 source 부재 시 예외 없이 skip 후 진행 — 룰/스킬명 오타가 "설치됨" 보고 +
    //   무설치(silent drift, v26.58~63 형태)가 되는 것을 구조 차단 (SOD v26.109.0 N-4).
    const templatesRoot = fileURLToPath(new URL("../templates", import.meta.url));
    const spec = {
      tracks: [...TRACKS],
      withTauri: true,
      selectedInternalSkills: [...INTERNAL_BUNDLED_SKILL_IDS],
    };
    for (const entry of buildManifest(spec)) {
      expect(
        existsSync(join(templatesRoot, entry.source)),
        `missing template: ${entry.source}`,
      ).toBe(true);
    }
  });
});
