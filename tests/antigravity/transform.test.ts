import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runAntigravityTransform } from "../../src/antigravity/transform.js";
import { stripClaudeFrontmatter } from "../../src/rules-port.js";

const HARNESS_ROOT = resolve(__dirname, "../..");

/** 이전 판(v26.164.0)이 쓰던 본문 — 원본에서 Claude frontmatter 만 벗긴 것 + 끝 줄바꿈. */
function previousBody(rule: string): string {
  const source = readFileSync(join(HARNESS_ROOT, "templates/rules", `${rule}.md`), "utf8");
  return `${stripClaudeFrontmatter(source)}\n`;
}

// #631 — Antigravity 는 `trigger` frontmatter 가 없는 `.agents/rules/*.md` 를 조용히 버린다(공식 문서, 2026-10-11).
describe("runAntigravityTransform — rules carry Antigravity trigger frontmatter (#631)", () => {
  let projectDir = "";

  beforeEach(() => {
    projectDir = mkdtempSync(join(tmpdir(), "agy-proj-"));
  });
  afterEach(() => {
    rmSync(projectDir, { recursive: true, force: true });
  });

  it("paths 가 없던 룰은 always_on, Claude paths 가 있던 룰은 glob + globs — 본문은 이전 판과 바이트 동일", () => {
    runAntigravityTransform({
      harnessRoot: HARNESS_ROOT,
      projectDir,
      rules: ["git-policy", "cli-development"],
      baseline: new Map(),
    });
    const always = readFileSync(join(projectDir, ".agents/rules/git-policy.md"), "utf8");
    const glob = readFileSync(join(projectDir, ".agents/rules/cli-development.md"), "utf8");
    const alwaysHead = "---\ntrigger: always_on\n---\n\n";
    const globHead = '---\ntrigger: glob\nglobs: "**/*.sh, **/*.bash"\n---\n\n';
    expect(always.startsWith(alwaysHead)).toBe(true);
    expect(glob.startsWith(globHead)).toBe(true);
    expect(always.slice(alwaysHead.length)).toBe(previousBody("git-policy"));
    expect(glob.slice(globHead.length)).toBe(previousBody("cli-development"));
  });

  it("옛 앵커 .agents/rules/uzys-harness.md 는 만들지 않는다 — 원칙·맥락은 루트 AGENTS.md 가 맡는다 (ADR-103)", () => {
    const report = runAntigravityTransform({
      harnessRoot: HARNESS_ROOT,
      projectDir,
      rules: ["git-policy"],
      baseline: new Map(),
    });
    expect(existsSync(join(projectDir, ".agents/rules/uzys-harness.md"))).toBe(false);
    expect("rulesFile" in report).toBe(false);
    expect(report.harnessRuleFiles).toEqual([join(projectDir, ".agents/rules/git-policy.md")]);
    expect(report.skillFiles).toHaveLength(0);
  });
});

// v26.87.0 — dev-method skills against the REAL templates/skills/ (need actual SKILL.md source).
describe("runAntigravityTransform — dev-method skills (v26.87.0 multi-CLI routing)", () => {
  let project = "";

  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "agy-devmethod-"));
  });
  afterEach(() => {
    rmSync(project, { recursive: true, force: true });
  });

  it("선택한 dev-method skill 만 렌더 (선택 안 한 id 는 빠짐)", () => {
    const report = runAntigravityTransform({
      harnessRoot: HARNESS_ROOT,
      projectDir: project,
      selectedInternalSkills: ["compaction-handoff"],
      baseline: new Map(),
    });
    expect(existsSync(join(project, ".agents/skills/compaction-handoff/SKILL.md"))).toBe(true);
    expect(existsSync(join(project, ".agents/skills/recurrence-prevention"))).toBe(false);
    expect(report.skillFiles).toHaveLength(1);
  });
});
