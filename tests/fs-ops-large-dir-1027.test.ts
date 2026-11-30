import { describe, expect, it, vi } from "vitest";

/**
 * #1027 — 설치자 프로젝트의 `.claude/worktrees/` 에 git worktree · `.venv` 가 4 GB 쌓여 있었고, update 가
 * 백업을 찾으려고 `.claude/` 를 훑다가 `Maximum call stack size exceeded` 로 아무것도 못 바꾸고 죽었다.
 * 원인은 하위 결과를 `out.push(...child)` 로 펼친 것 — 한 폴더 밑 파일 수가 엔진의 인자 한도를 넘으면 던진다.
 *
 * 디스크에 파일 수십만 개를 만들지 않고 같은 모양을 재현한다: `node:fs` 의 `readdirSync` 가 가짜 폴더 하나
 * 아래 `sub/` 에 파일 20만 개를 돌려주게 한다. 고치기 전 코드는 이 입력에서 던진다(음성 대조로 확인).
 */
const ROOT = "/__fake_1027__";
const SUB = `${ROOT}/sub`;
const MANY = 200_000;

const dirent = (name: string, kind: "dir" | "file" | "link") => ({
  name,
  isDirectory: () => kind === "dir",
  isFile: () => kind === "file",
  isSymbolicLink: () => kind === "link",
});

vi.mock("node:fs", async (importOriginal) => {
  const real = await importOriginal<typeof import("node:fs")>();
  const subEntries = Array.from({ length: MANY }, (_, i) => dirent(`f${i}`, "file"));
  return {
    ...real,
    existsSync: (p: string) => p === ROOT || p === SUB || real.existsSync(p),
    readdirSync: ((p: string, opts?: unknown) => {
      if (p === ROOT) return [dirent("sub", "dir"), dirent("top.txt", "file")];
      if (p === SUB) return subEntries;
      return (real.readdirSync as (a: string, b?: unknown) => unknown)(p, opts);
    }) as typeof real.readdirSync,
  };
});

const { listEntriesRecursive, listFilesRecursive } = await import("../src/fs-ops.js");

describe("#1027 — 파일이 아주 많은 폴더를 훑어도 스택이 넘치지 않는다", () => {
  it("listFilesRecursive 가 20만 개 아래에서 던지지 않고 전부 돌려준다", () => {
    const files = listFilesRecursive(ROOT);
    expect(files).toHaveLength(MANY + 1);
    expect(files[0]).toBe("sub/f0");
    expect(files.at(-1)).toBe("top.txt");
  });

  it("listEntriesRecursive(update · uninstall 의 백업 찾기)도 같다", () => {
    const entries = listEntriesRecursive(ROOT);
    expect(entries).toHaveLength(MANY + 1);
    expect(entries[MANY - 1]).toEqual({ rel: `sub/f${MANY - 1}`, link: false });
  });
});
