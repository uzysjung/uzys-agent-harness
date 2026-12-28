import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { copyFile, ensureProjectSkeleton } from "../src/fs-ops.js";

describe("fs-ops", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "ch-fsops-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("copyFile creates parent dirs and copies content", () => {
    writeFileSync(join(dir, "src.txt"), "hello");
    copyFile(join(dir, "src.txt"), join(dir, "out/nested/x.txt"));
    expect(readFileSync(join(dir, "out/nested/x.txt"), "utf8")).toBe("hello");
  });

  it("copyFile throws when source does not exist", () => {
    expect(() => copyFile(join(dir, "no-such.txt"), join(dir, "out.txt"))).toThrow(
      /Source not found/,
    );
  });

  it("ensureProjectSkeleton creates the expected .claude/ subtree", () => {
    ensureProjectSkeleton(dir);
    for (const sub of [
      ".claude/commands/uzys",
      ".claude/rules",
      ".claude/skills",
      ".claude/agents",
      ".claude/hooks",
      "docs/decisions",
    ]) {
      expect(existsSync(join(dir, sub))).toBe(true);
    }
  });
});
