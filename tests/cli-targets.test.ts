/**
 * v0.7.0 — parseCliTargets unit tests.
 *
 * SPEC: docs/specs/cli-multi-select.md AC3, F2, OQ4.
 */

import { describe, expect, it } from "vitest";
import { parseCliTargets } from "../src/cli-targets.js";

describe("parseCliTargets — default + single", () => {
  it("비워 두면 기본 [claude]", () => {
    for (const input of [undefined, "", []]) {
      const r = parseCliTargets(input);
      expect(r.ok).toBe(true);
      expect(r.targets).toEqual(["claude"]);
      expect(r.warnings).toHaveLength(0);
    }
  });
});

describe("parseCliTargets — multi-select (repeatable)", () => {
  it("[claude, codex, opencode] all 3 → sorted", () => {
    const r = parseCliTargets(["opencode", "codex", "claude"]);
    expect(r.targets).toEqual(["claude", "codex", "opencode"]);
  });

  it("duplicates [claude, claude] → unique [claude]", () => {
    const r = parseCliTargets(["claude", "claude"]);
    expect(r.targets).toEqual(["claude"]);
  });
});

describe("parseCliTargets — alias removed (v0.8.0 BREAKING)", () => {
  it("'both' is invalid + migration hint", () => {
    const r = parseCliTargets("both");
    expect(r.ok).toBe(false);
    expect(r.error).toContain("Invalid --cli value: both");
    expect(r.error).toContain("v0.8.0 removed 'both' alias");
    expect(r.error).toContain("--cli claude --cli codex");
  });

  it("'all' is invalid + migration hint", () => {
    const r = parseCliTargets("all");
    expect(r.ok).toBe(false);
    expect(r.error).toContain("Invalid --cli value: all");
    expect(r.error).toContain("v0.8.0 removed 'all' alias");
    expect(r.error).toContain("--cli claude --cli codex --cli opencode");
  });
});

describe("parseCliTargets — invalid reject", () => {
  it("invalid mode 'rust' → ok=false + error", () => {
    const r = parseCliTargets("rust");
    expect(r.ok).toBe(false);
    expect(r.error).toContain("Invalid --cli value");
    expect(r.error).toContain("claude");
  });

  it("array with one invalid → ok=false", () => {
    const r = parseCliTargets(["claude", "rust"]);
    expect(r.ok).toBe(false);
  });

  // v0.7.1 — comma-separated 입력 힌트 (사용자 흔한 실수)
  it("comma-separated 'claude,codex' → ok=false + Tip 힌트 포함", () => {
    const r = parseCliTargets("claude,codex");
    expect(r.ok).toBe(false);
    expect(r.error).toContain("comma-separated not supported");
    expect(r.error).toContain("--cli A --cli B");
  });
});
