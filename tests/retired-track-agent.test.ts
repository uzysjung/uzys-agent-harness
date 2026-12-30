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
import {
  hashContent,
  type InstallLog,
  installLogPath,
  readInstallLog,
} from "../src/install-log.js";
import { runInstall } from "../src/installer.js";
import type { Track } from "../src/types.js";
import { runUpdateMode, type UpdateModeReport } from "../src/update-mode.js";

const ROOT = resolve(__dirname, "..");
const AGENT = ".claude/agents/strategist.md";
const SHIPPED = readFileSync(
  join(__dirname, "fixtures/legacy-26.200/agents/strategist.md"),
  "utf8",
);
/** 트랙과 무관하게 에이전트를 다 깔던 판(v26.151.0 이하)의 바이트. */
const OLDER = readFileSync(join(__dirname, "fixtures/legacy-26.125/agents/strategist.md"), "utf8");
const MINE = "# my own strategist\n";

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "retired-track-agent-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** 은퇴 전 판이 쓴 기록 — 이 판의 writer 는 "체크섬을 가려냈다"는 표시를 달기 때문에(ADR-130) 옛 기록은 표시 없이 직접 쓴다. */
const writeOldLog = (log: InstallLog): void => {
  const { checksumsSettled: _, ...old } = log;
  writeFileSync(installLogPath(dir), JSON.stringify(old));
};
const read = (p: string): string => readFileSync(join(dir, p), "utf8");
const put = (p: string, text: string): void => {
  mkdirSync(dirname(join(dir, p)), { recursive: true });
  writeFileSync(join(dir, p), text);
};
const backups = (): string[] =>
  readdirSync(join(dir, ".claude/agents")).filter((n) => n.startsWith("strategist.md.backup-"));

function install(tracks: Track[]): void {
  runInstall({
    runExternal: null,
    harnessRoot: ROOT,
    projectDir: dir,
    mode: "add",
    spec: { tracks, options: { withCodexTrust: false }, cli: ["claude"], projectDir: dir },
  });
}

function uninstall(options: { track?: string }): void {
  uninstallAction(
    { projectDir: dir, yes: true, ...options },
    {
      log: () => {},
      err: () => {},
      exit: () => undefined as never,
      resolveHarnessRoot: () => ROOT,
    },
  );
}

/** 은퇴 전 판이 남긴 설치본 — 디스크의 파일과 그 기록. `scanned` 는 디스크를 훑어 적던 옛 기록(writer 표시 없음). */
function installed(
  tracks: Track[],
  live: string,
  o: { scanned?: boolean; aside?: string; recordSha?: string } = {},
): void {
  install(tracks);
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
  writeOldLog(log);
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

  it.each([
    false,
    true,
  ])("옛 스캔이 고친 바이트를 하네스 것으로 적었어도 내용이 백업에 남는다 — 스캔 기록 %s", (scanned) => {
    // v26.133~161 은 다른 CLI 를 더할 때 디스크를 다시 훑어, 고친 파일의 체크섬을 "하네스가 쓴 것" 으로 적었다
    installed(["executive"], `${SHIPPED}\n내 편집\n`, { scanned });
    update();
    expect(existsSync(join(dir, AGENT))).toBe(false);
    expect(backups().map((n) => read(`.claude/agents/${n}`))).toEqual([`${SHIPPED}\n내 편집\n`]);
  });

  it("비켜 둔 것이 설치자 파일이 아니라 더 옛 하네스 판이면 되살리지 않는다", () => {
    installed(["tooling", "executive"], SHIPPED, { aside: OLDER });
    update();
    expect(existsSync(join(dir, AGENT))).toBe(false);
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
    uninstall({ track: "executive" });
    expect(read(AGENT)).toBe(MINE);
    expect(readInstallLog(dir)?.spec.tracks).toEqual(["tooling"]);
  });

  it("에이전트 폴더를 링크로 둔 설치본은 치우지 않는 대신 지워도 된다고 말한다", () => {
    installed(["executive"], SHIPPED);
    renameSync(join(dir, ".claude/agents"), join(dir, "shared-agents"));
    symlinkSync(join(dir, "shared-agents"), join(dir, ".claude/agents"));
    const report = update();
    expect(read(AGENT)).toBe(SHIPPED);
    expect(report.retiredAgents).toEqual(["strategist"]);
  });
});

describe("파일을 열거하지 않던 기록(v26.125 이하) — 백업하고 치운다", () => {
  const fieldless = (live = OLDER): void => {
    installed(["executive"], live, { scanned: true });
    const log = readInstallLog(dir);
    if (log === null) throw new Error("설치 기록이 없다");
    delete log.policyFiles;
    delete log.skillFiles;
    delete log.externalFiles;
    writeOldLog(log);
  };

  it("바로 `uninstall` 해도 라이브에 남지 않고 바이트는 백업에 있다", () => {
    fieldless();
    uninstall({});
    expect(existsSync(join(dir, AGENT))).toBe(false);
    expect(backups().map((n) => read(`.claude/agents/${n}`))).toEqual([OLDER]);
  });

  it.each([
    "update",
    "uninstall",
  ])("고친 파일은 `install` 을 먼저 해도 다음 `%s` 뒤 백업에 남는다", (last) => {
    const edited = `${OLDER}\n내 편집\n`;
    fieldless(edited);
    install(["executive"]);
    if (last === "update") update();
    else uninstall({});
    expect(existsSync(join(dir, AGENT))).toBe(false);
    expect(backups().map((n) => read(`.claude/agents/${n}`))).toEqual([edited]);
  });

  it("`install` 을 먼저 해도 다음 `update` 가 치운다 — 소유 근거를 이어받는다", () => {
    fieldless();
    install(["executive"]);
    update();
    expect(existsSync(join(dir, AGENT))).toBe(false);
    expect(read(".claude/agents/reviewer.md")).not.toBe("");
  });
});

describe("항목은 남아 있지만 뺐거나 트랙이 빠진 새 형식 기록", () => {
  const cases = [
    ["`--without` 으로 뺐다", ["executive"], ["baseline:agents/strategist"]],
    ["깔던 트랙이 기록에 없다(v26.163 이하는 트랙을 덮어썼다)", ["tooling"], undefined],
  ] as const;
  const carried = (
    tracks: ReadonlyArray<Track>,
    excluded: ReadonlyArray<string> | undefined,
    live: string,
    o: { aside?: string; recordSha?: string } = {},
  ): void => {
    installed([...tracks], live, o);
    const log = readInstallLog(dir);
    if (log === null) throw new Error("설치 기록이 없다");
    writeOldLog(excluded ? { ...log, excluded: [...excluded] } : log);
  };

  it.each(
    cases,
  )("%s — 그 자리에 새로 쓴 자기 에이전트를 update 가 그대로 둔다", (_, tracks, excluded) => {
    carried(tracks, excluded, MINE, { recordSha: hashContent(SHIPPED) });
    expect(update().retiredAgents).toEqual([]);
    expect(read(AGENT)).toBe(MINE);
    expect(backups()).toEqual([]);
  });

  it.each(
    cases,
  )("%s — 하네스 판이 막고 있던 원본은 uninstall 이 제자리에 되돌린다", (_, tracks, excluded) => {
    carried(tracks, excluded, SHIPPED, { aside: MINE });
    update();
    uninstall({});
    expect(read(AGENT)).toBe(MINE);
  });

  it.each(
    cases,
  )("%s — 옛 스캔이 하네스 것으로 적은 고친 내용은 uninstall 뒤에도 백업에 남는다", (_, tracks, excluded) => {
    carried(tracks, excluded, `${SHIPPED}\n내 편집\n`);
    update();
    uninstall({});
    expect(backups().map((n) => read(`.claude/agents/${n}`))).toEqual([`${SHIPPED}\n내 편집\n`]);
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
