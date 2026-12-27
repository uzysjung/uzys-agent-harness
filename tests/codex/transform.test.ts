import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runCodexTransform } from "../../src/codex/transform.js";
import { trackOnlyMcp } from "../helpers/harness-mcp.js";

const HARNESS_ROOT = resolve(__dirname, "../..");
/** #568 — 변환은 MCP 서버를 호출부에서 받는다(설치기와 같은 원천). */
const HARNESS_MCP = trackOnlyMcp(HARNESS_ROOT, ["tooling"]);

describe("runCodexTransform (E2E against templates/)", () => {
  let project: string;

  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "ch-codex-"));
  });

  afterEach(() => {
    rmSync(project, { recursive: true, force: true });
  });

  it("produces Codex baseline — config.toml + ported hooks (env rename); AGENTS.md is not its job (#642)", () => {
    const report = runCodexTransform({
      harnessRoot: HARNESS_ROOT,
      mcp: HARNESS_MCP,
      projectDir: project,
      baseline: new Map(),
    });
    expect(existsSync(report.configTomlPath)).toBe(true);
    // HOOK_NAMES = [session-start] — v26.115.0(ADR-043)에서 hito-counter 제거.
    expect(report.hookFiles).toHaveLength(1);
    // #642 — `AGENTS.md` 는 깔린 집합으로 렌더하는 주체 하나(`agents-md-transform.ts`)가 쓴다.
    expect(existsSync(join(project, "AGENTS.md"))).toBe(false);

    const config = readFileSync(report.configTomlPath, "utf8");
    expect(config).toContain("[[hooks.SessionStart]]");
    expect(config).toContain("[mcp_servers.");

    // Ported hooks rename CLAUDE_PROJECT_DIR → CODEX_PROJECT_DIR.
    for (const hook of report.hookFiles) {
      expect(readFileSync(hook, "utf8")).not.toContain("CLAUDE_PROJECT_DIR");
    }
  });

  it("throws when required template missing", () => {
    expect(() =>
      runCodexTransform({
        harnessRoot: "/no/such/root",
        mcp: HARNESS_MCP,
        projectDir: project,
        baseline: new Map(),
      }),
    ).toThrow(/required source missing/);
  });

  // v26.87.0 — dev-method skills → .agents/skills/<id>/SKILL.md (native, frontmatter 보존).
  describe("dev-method skills (v26.87.0 — multi-CLI routing)", () => {
    it("selected dev-method skill 만 렌더 (선택 안 한 id 는 빠짐)", () => {
      const report = runCodexTransform({
        harnessRoot: HARNESS_ROOT,
        mcp: HARNESS_MCP,
        projectDir: project,
        selectedInternalSkills: ["compaction-handoff"],
        baseline: new Map(),
      });
      expect(existsSync(join(project, ".agents/skills/compaction-handoff/SKILL.md"))).toBe(true);
      // 선택하지 않은 skill 은 빠지고 dev-method 1개만.
      expect(existsSync(join(project, ".agents/skills/recurrence-prevention"))).toBe(false);
      expect(report.skillFiles).toHaveLength(1);
    });
  });
});
