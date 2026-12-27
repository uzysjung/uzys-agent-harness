import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { runInstall } from "../src/installer.js";
import { DEFAULT_OPTIONS, type Track } from "../src/types.js";

/**
 * **설치 보고의 스킬 목록이 실제로 깔린 것과 같은가 (독립 리뷰 HIGH-2).**
 *
 * `installer.ts` 의 카테고리 집계가 `type === "dir"` 인 스킬만 센다. 그래서 통일 이전에는
 * 그 한 스킬이 파일 단위라 **설치 화면의 `skills (N)` 에서 빠져 있었다** — 디렉터리는
 * 만들어지는데 보고에는 없는 상태다. 통일로 +1 이 됐고 그게 옳은 값인데, **그 수치를 무는
 * 테스트가 없었다.** 화면 숫자와 실제가 어긋나는 것은 이 저장소가 반복해서 겪은 형태다(#320 H1).
 */
describe("설치 보고 ↔ 실제 설치 (#409 HIGH-2)", () => {
  it.each([
    "tooling",
    "executive",
    "full",
  ] as ReadonlyArray<Track>)("track=%s — 보고된 스킬 목록 = 실제로 만들어진 스킬 디렉터리", (track) => {
    const projectDir = mkdtempSync(join(tmpdir(), "report-skills-"));
    try {
      const report = runInstall({
        harnessRoot: resolve(__dirname, ".."),
        projectDir,
        spec: { tracks: [track], options: DEFAULT_OPTIONS, cli: ["claude"], projectDir },
        mode: "add",
        runExternal: () => ({ attempted: [], succeeded: 0, skipped: 0, excludedByCli: [] }),
      } as never) as { categories?: { skills: string[] } };
      const reported = [...(report.categories?.skills ?? [])].sort();
      const installed = readdirSync(join(projectDir, ".claude", "skills"), {
        withFileTypes: true,
      })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort();
      expect(
        reported,
        `설치 화면이 ${reported.length}종이라 하는데 실제로 만들어진 것은 ${installed.length}종이다.\n` +
          "화면 숫자와 실제가 어긋나면 설치자가 받은 것을 잘못 안다.",
      ).toEqual(installed);
    } finally {
      rmSync(projectDir, { recursive: true, force: true });
    }
  });
});
