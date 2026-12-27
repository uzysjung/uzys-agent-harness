import { describe, expect, it } from "vitest";
import { buildRouterChoices, describeInstall, type InstallRecordView } from "../src/router.js";
import type { DetectedInstall } from "../src/state.js";

const existingState: DetectedInstall = {
  state: "installed",
  log: null,
  tracks: ["tooling", "csr-fastapi"],
  hasClaudeDir: true,
  traces: [],
};

const noTracksState: DetectedInstall = { ...existingState, tracks: [] };

/** 메뉴는 기록이 있을 때만 뜬다(#699) — 정상 설치본의 기록. */
const record: InstallRecordView = { clis: ["claude"], scope: "project", repair: null };

describe("buildRouterChoices", () => {
  // #533 (D1) — 기설치 메뉴는 세 항목이다. Add 는 Update 로 합쳐졌고, Remove(고를 수 없는 항목)는
  // 빠졌고, Reinstall 은 `install --reinstall` 플래그가 됐다.
  it("returns 3 choices in stable order — update, uninstall, exit", () => {
    const choices = buildRouterChoices(existingState, record);
    expect(choices.map((c) => c.value)).toEqual(["update", "uninstall", "exit"]);
    for (const gone of ["add", "remove", "reinstall"]) {
      expect(choices.map((c) => c.value as string)).not.toContain(gone);
    }
  });

  it("disables nothing on a healthy install", () => {
    const choices = buildRouterChoices(existingState, record);
    expect(choices.filter((c) => !c.enabled)).toEqual([]);
  });

  // (이전 "add hint 에 감지된 트랙" 단언의 자리 이동 — #533 D2 에서 트랙은 메뉴 머리글이 읊는다.)
  it("includes detected tracks in the menu header", () => {
    const header = describeInstall(existingState, record);
    expect(header).toContain("tooling");
    expect(header).toContain("csr-fastapi");
  });

  it("falls back to '(none detected)' when tracks empty", () => {
    expect(describeInstall(noTracksState, record)).toContain("none detected");
  });
});
