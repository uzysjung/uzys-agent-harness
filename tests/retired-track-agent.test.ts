/**
 * ADR-129 (#1128) — 은퇴한 트랙 에이전트(`strategist`)의 자리는 **깔던 트랙이 기록된 설치본에서만** 하네스 것이다.
 *
 * 설치자에게 달라지는 것: `executive` · `full` 로 깐 사람은 `update` · `uninstall --track` 이 그 파일을 치우고, 비켜 둔 자기 원본이 있으면
 * 돌려받는다. 그 밖의 트랙으로 깐 사람이 같은 이름으로 쓴 자기 에이전트는 건드리지 않는다 — 옛 스캔 기록이 그 파일을 적어 두었어도 그렇다.
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uninstallAction } from "../src/commands/uninstall.js";
import { hashContent, readInstallLog, writeInstallLog } from "../src/install-log.js";
import { runInstall } from "../src/installer.js";
import type { Track } from "../src/types.js";
import { runUpdateMode, type UpdateModeReport } from "../src/update-mode.js";

const ROOT = resolve(__dirname, "..");
const AGENT = ".claude/agents/strategist.md";
const SHIPPED = readFileSync(
  join(__dirname, "fixtures/legacy-26.170/agents/strategist.md"),
  "utf8",
);
const MINE = "# my own strategist\n";

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "retired-track-agent-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const read = (p: string): string => readFileSync(join(dir, p), "utf8");
const put = (p: string, text: string): void => {
  mkdirSync(dirname(join(dir, p)), { recursive: true });
  writeFileSync(join(dir, p), text);
};
const backups = (): string[] =>
  readdirSync(join(dir, ".claude/agents")).filter((n) => n.startsWith("strategist.md.backup-"));

/** 은퇴 전 판이 남긴 설치본 — 디스크의 파일과 그 기록. `scanned` 는 디스크를 훑어 적던 옛 기록(writer 표시 없음). */
function installed(
  tracks: Track[],
  live: string,
  o: { scanned?: boolean; aside?: string; recordSha?: string } = {},
): void {
  runInstall({
    runExternal: null,
    harnessRoot: ROOT,
    projectDir: dir,
    mode: "add",
    spec: { tracks, options: { withCodexTrust: false }, cli: ["claude"], projectDir: dir },
  });
  put(AGENT, live);
  const log = readInstallLog(dir);
  if (log === null) throw new Error("설치 기록이 없다");
  if (o.scanned) delete log.records;
  log.policyFiles = [
    ...(log.policyFiles ?? []),
    { path: "agents/strategist.md", sha256: o.recordSha ?? hashContent(live) },
  ];
  if (o.aside !== undefined) {
    const backup = `${AGENT}.backup-20261201T000000`;
    put(backup, o.aside);
    log.rootFiles = [
      ...(log.rootFiles ?? []),
      { path: AGENT, change: "displaced", notes: [backup] },
    ];
  }
  writeInstallLog(dir, log);
}

const update = (): UpdateModeReport => runUpdateMode(dir, join(ROOT, "templates"), ROOT);

describe("깔던 트랙이 기록된 설치본 — 하네스 것으로 치운다", () => {
  it.each([
    ["쓰는 순간 적은 기록", false],
    ["디스크를 훑어 적던 옛 기록", true],
  ])("고치지 않은 파일은 백업 없이 빠진다 — %s", (_, scanned) => {
    installed(["executive"], SHIPPED, { scanned });
    update();
    expect(existsSync(join(dir, AGENT))).toBe(false);
    expect(backups()).toEqual([]);
  });

  it("고친 파일은 백업에 남고 화면이 '당신이 고쳤다' 고 말한다", () => {
    installed(["full"], `${SHIPPED}\n내 편집\n`, { recordSha: hashContent(SHIPPED) });
    const report = update();
    expect(existsSync(join(dir, AGENT))).toBe(false);
    expect(backups().map((n) => read(`.claude/agents/${n}`))).toEqual([`${SHIPPED}\n내 편집\n`]);
    expect(report.judged?.find((j) => j.path === AGENT)?.line).toMatch(/you edited it — saved as/);
  });

  it("비켜 둔 설치자 원본이 있으면 제자리로 돌아오고, 그것을 지우라고 하지 않는다", () => {
    installed(["executive"], SHIPPED, { aside: MINE });
    const report = update();
    expect(read(AGENT)).toBe(MINE);
    expect(report.retiredAgents).toEqual([]);
    update();
    expect(read(AGENT)).toBe(MINE);
  });

  it("`uninstall --track executive` 도 치우고 원본을 되돌린다", () => {
    installed(["executive", "tooling"], SHIPPED, { aside: MINE });
    uninstallAction(
      { projectDir: dir, yes: true, track: "executive" },
      {
        log: () => {},
        err: () => {},
        exit: () => undefined as never,
        resolveHarnessRoot: () => ROOT,
      },
    );
    expect(read(AGENT)).toBe(MINE);
    expect(readInstallLog(dir)?.spec.tracks).toEqual(["tooling"]);
  });

  it("에이전트 폴더를 링크로 둔 설치본은 치우지 않는 대신 지워도 된다고 말한다", () => {
    // 옛 판의 지문에 없는 바이트(v26.170 이후) — 하네스 것이라는 근거가 기록의 체크섬뿐이다
    const later = `${SHIPPED}\n<!-- later release -->\n`;
    installed(["executive"], later);
    renameSync(join(dir, ".claude/agents"), join(dir, "shared-agents"));
    symlinkSync(join(dir, "shared-agents"), join(dir, ".claude/agents"));
    const report = update();
    expect(read(AGENT)).toBe(later);
    expect(report.retiredAgents).toEqual(["strategist"]);
  });
});

describe("깐 적 없는 트랙의 설치본 — 설치자 것이다", () => {
  it("옛 스캔 기록이 적어 둔 자기 에이전트를 update 가 건드리지도, 지우라고 하지도 않는다", () => {
    installed(["tooling"], MINE, { scanned: true });
    const report = update();
    expect(read(AGENT)).toBe(MINE);
    expect(backups()).toEqual([]);
    expect(report.retiredAgents).toEqual([]);
  });
});
