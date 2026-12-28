import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isLegacyHarnessAgentsMd } from "../src/agents-md-merge.js";
import {
  isLegacyHarnessFile,
  LEGACY_AGENTS_MD_PREAMBLE_KEYS,
  legacyPreambleKey,
} from "../src/legacy-fingerprints.js";

const FIXTURES = join(__dirname, "fixtures/legacy-agents-md");
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

/**
 * #774 (ADR-111) — 옛 판의 하네스 바이트 지문은 생성기 하나가 **양끝 고정** 범위(git 태그 v26.70.0~v26.169.0)에서 만든 닫힌 목록이다.
 * 테스트는 생성기를 돌리지 않는다(git 태그 의존 · 재생산은 `cmp` 명령이 본다) — 알려진 옛 바이트를 알아보고 설치자 편집은
 * 못 알아보는지를 본다. 틀리면 남의 파일을 우리 것으로 보고 치우거나, 옛 하네스 파일을 남긴다.
 */
describe("#774 옛 판 하네스 지문 — 생성물", () => {
  it("ⓑ 알려진 옛 바이트를 알아본다 — v26.125.0 의 은퇴 스킬 · ecc 커맨드 · 옛 앵커", () => {
    // 각 sha = `git show v26.125.0:<templates 경로> | shasum -a 256` (설계 §3.2 ⓑ)
    expect(
      isLegacyHarnessFile(
        ".claude/skills/strategic-compact/SKILL.md",
        "6bfc63c380eb89886335ad033f759a4ff3f1b1ae2c5a143598bb628e38c6e769",
      ),
    ).toBe(true);
    expect(
      isLegacyHarnessFile(
        ".claude/commands/ecc/e2e.md",
        "fdc040d9d32ca1c4bcc53ccca32042983f9132240fcaca5144de51e4385b9479",
      ),
    ).toBe(true);
    expect(
      isLegacyHarnessFile(
        ".claude/CLAUDE.md",
        "5a167acf64d246b278f878228f07cf76fe2a808e201d3d82c1c0274f50d736de",
      ),
    ).toBe(true);
  });

  it("`.agents/skills/<rel>` 은 `.claude/skills/<rel>` 과 같은 지문으로 조회한다(옛 codex 변환의 바이트 사본) · 다른 자리는 아니다", () => {
    const skill = "6bfc63c380eb89886335ad033f759a4ff3f1b1ae2c5a143598bb628e38c6e769";
    expect(isLegacyHarnessFile(".agents/skills/strategic-compact/SKILL.md", skill)).toBe(true);
    expect(isLegacyHarnessFile(".agents/rules/strategic-compact/SKILL.md", skill)).toBe(false);
    expect(isLegacyHarnessFile(".claude/skills/other/SKILL.md", skill)).toBe(false);
  });

  it("ⓒ 설치자가 한 줄 고친 바이트는 못 알아본다 — v26.169.0 룰 + `MINE-EDIT`", () => {
    // 고정 바이트(`git show v26.169.0:templates/rules/git-policy.md`) — 현행 배포 룰을 고쳐도 이 테스트는 지문과 무관하게 깨지지 않는다
    const rule = readFileSync(join(FIXTURES, "git-policy-v26.169.0.md"), "utf8");
    expect(isLegacyHarnessFile(".claude/rules/git-policy.md", sha(rule)), "픽스처 자기검증").toBe(
      true,
    );
    expect(isLegacyHarnessFile(".claude/rules/git-policy.md", sha(`${rule}\nMINE-EDIT\n`))).toBe(
      false,
    );
  });

  it("ⓔ 머리 지문 6 키가 실제 옛 템플릿(codex · opencode · antigravity × v26.140.0 · v26.150.0)에서 전부 참이다", () => {
    const dir = join(FIXTURES, "templates");
    const files = readdirSync(dir).sort();
    expect(files).toHaveLength(6);
    const keys = new Set<string>();
    for (const f of files) {
      const text = readFileSync(join(dir, f), "utf8");
      expect(isLegacyHarnessAgentsMd(text), f).toBe(true);
      keys.add(legacyPreambleKey(text) ?? "");
    }
    expect(keys).toEqual(new Set(LEGACY_AGENTS_MD_PREAMBLE_KEYS));
    // 컨테이너 실설치본(v26.100.0 · v26.140.0)도 — 제목의 프로젝트 이름은 머리에 들지 않는다
    for (const f of ["v26.100.0-codex.AGENTS.md", "v26.140.0-codex.AGENTS.md"]) {
      expect(isLegacyHarnessAgentsMd(readFileSync(join(FIXTURES, f), "utf8")), f).toBe(true);
    }
  });
});
