/**
 * #1147 (ADR-130) — v26.126~161 은 다른 CLI 를 더할 때 디스크를 다시 훑어, 설치자가 고친 파일의 체크섬을 "하네스가 쓴 것" 으로 적었다.
 *
 * 설치자에게 달라지는 것: 그런 기록이 남은 프로젝트에서 update · uninstall 이 고친 룰 · 에이전트 · 스킬을 백업 없이 덮거나 지우지 않는다.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { uninstallAction } from "../src/commands/uninstall.js";
import {
  hashContent,
  type InstallLog,
  installLogPath,
  readInstallLog,
} from "../src/install-log.js";
import { runInstall } from "../src/installer.js";
import type { CliBase } from "../src/types.js";
import { runUpdateMode } from "../src/update-mode.js";

const ROOT = resolve(__dirname, "..");
const EDITED = [
  ".claude/rules/git-policy.md",
  ".claude/agents/reviewer.md",
  ".claude/skills/north-star/SKILL.md",
] as const;
const MARK = "내가 고친 줄";

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "scan-checksums-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const install = (cli: CliBase[]): void => {
  runInstall({
    runExternal: null,
    harnessRoot: ROOT,
    projectDir: dir,
    mode: "add",
    spec: { tracks: ["tooling"], options: { withCodexTrust: false }, cli, projectDir: dir },
  });
};
const update = () => runUpdateMode(dir, join(ROOT, "templates"), ROOT);
const uninstall = (): void =>
  uninstallAction(
    { projectDir: dir, yes: true },
    {
      log: () => {},
      err: () => {},
      exit: () => undefined as never,
      resolveHarnessRoot: () => ROOT,
    },
  );
const log = (): InstallLog => {
  const l = readInstallLog(dir);
  if (l === null) throw new Error("설치 기록이 없다");
  return l;
};
/** 고친 줄이 남아 있는 파일 수 — 제자리든 백업이든. */
const kept = (): number =>
  readdirSync(dir, { recursive: true, withFileTypes: true }).filter(
    (e) =>
      e.isFile() &&
      !e.parentPath.includes(".uzys-agent-harness") &&
      readFileSync(join(e.parentPath, e.name), "utf8").includes(MARK),
  ).length;

/** 옛 판이 남긴 모양 — 세 파일을 고친 뒤 디스크를 다시 훑어 그 체크섬을 적었다. 가려냈다는 표시는 없다. */
function rescanned(o: { writer: boolean }): void {
  install(["claude"]);
  const sha = new Map<string, string>();
  for (const p of EDITED) {
    const text = `${readFileSync(join(dir, p), "utf8")}\n${MARK}\n`;
    writeFileSync(join(dir, p), text);
    sha.set(p, hashContent(text));
  }
  const { checksumsSettled: _, records, ...rest } = log();
  const relabel = (prefix: string, files: InstallLog["policyFiles"]) =>
    files?.map((f) => ({ ...f, sha256: sha.get(`${prefix}${f.path}`) ?? f.sha256 }));
  const old = {
    ...rest,
    ...(o.writer ? { records } : {}),
    policyFiles: relabel(".claude/", rest.policyFiles),
    skillFiles: relabel(".claude/skills/", rest.skillFiles),
  };
  writeFileSync(installLogPath(dir), JSON.stringify(old));
}

describe.each([
  ["옛 판이 쓴 기록", false],
  ["새 판의 install 이 이어받은 기록", true],
])("%s — 고친 내용이 남는다", (_, writer) => {
  it("update 는 새 판을 쓰고 고친 파일을 백업한다", () => {
    rescanned({ writer });
    const report = update();
    expect(kept()).toBe(EDITED.length);
    for (const p of EDITED) expect(readFileSync(join(dir, p), "utf8")).not.toContain(MARK);
    expect(report.judged?.find((j) => j.path === EDITED[1])?.line).toMatch(/you edited it/);
  });

  it("uninstall 은 고친 파일을 백업하고 치운다", () => {
    rescanned({ writer });
    uninstall();
    expect(kept()).toBe(EDITED.length);
  });

  it("다른 CLI 를 먼저 더해도 다음 update 가 백업한다", () => {
    rescanned({ writer });
    install(["codex"]);
    update();
    expect(kept()).toBe(EDITED.length);
  });
});

it("한 번 가려낸 기록은 다시 가리지 않는다 — 뒤 판의 바이트는 목록에 없어도 하네스 것이다", () => {
  install(["claude"]);
  const later = "뒤 판이 쓴 내용\n";
  writeFileSync(join(dir, EDITED[0]), later);
  // 디스크에 적힌 그대로 읽는다 — `readInstallLog` 는 표시가 없으면 메모리에서 달아 준다
  const l = JSON.parse(readFileSync(installLogPath(dir), "utf8")) as InstallLog;
  const policyFiles = l.policyFiles?.map((f) =>
    f.path === "rules/git-policy.md" ? { ...f, sha256: hashContent(later) } : f,
  );
  writeFileSync(installLogPath(dir), JSON.stringify({ ...l, policyFiles }));
  update();
  expect(readdirSync(join(dir, ".claude/rules")).filter((n) => n.includes(".backup-"))).toEqual([]);
});
