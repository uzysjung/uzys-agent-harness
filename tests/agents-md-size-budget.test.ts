/**
 * B-T8 (v26.165.0 · ADR-103) — 렌더한 `AGENTS.md` 가 두 벤더 상한 안에 있다. 벤더 상한에 묶인 **계약 테스트 하나**다.
 *
 * - Antigravity: 룰 파일 하나(공식 문서 "any rule file (AGENTS.md, GEMINI.md, or .agents/rules/*.md)") 24,000 bytes 넘는
 *   부분은 잘린다(docs/rules, 확인 2026-10-11). Antigravity 가 이제 이 파일을 앵커로 읽는다.
 * - Codex: `project_doc_max_bytes` 기본 32 KiB — 합친 크기가 닿으면 거기서 읽기를 멈춘다(ADR-071).
 *
 * 재는 렌더 = 그 집합의 CLI + 그 트랙의 룰 + 빈 스캐폴드 + 상시 스킬 안내 전부. **설치자가 채운 Project Context 는 이 수에
 * 들지 않는다** — 넘는 만큼 뒤부터 잘리고, 뒤는 `## Harness Rules`(룰 사본)다(#944 · ADR-116). 이 테스트는 하네스 몫만으로
 * 상한을 넘지 않는지, 넘을 때 잘리는 것이 룰 사본뿐인지를 문다.
 */

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { withMarkedContinuousSkillsNote } from "../src/agents-md-merge.js";
import { AGENTS_MD_TEMPLATE, type AgentsMdCli, renderAgentsMd } from "../src/agents-md-render.js";
import { CONTINUOUS_SKILLS } from "../src/external-assets.js";
import { resolveRules } from "../src/manifest.js";
import { renderFillScaffold } from "../src/project-claude-merge.js";
import { type PathRuleFolder, portRules, renderRulesBlock } from "../src/rules-port.js";
import { TRACKS, type Track } from "../src/types.js";

const ROOT = resolve(__dirname, "..");
const ANTIGRAVITY_LIMIT = 24_000;
const CODEX_LIMIT = 32 * 1024;
const TEMPLATE = readFileSync(join(ROOT, AGENTS_MD_TEMPLATE), "utf8");
const TEMPLATE_SECTIONS = new Set([...TEMPLATE.matchAll(/^## (.+)$/gm)].map((m) => m[1] ?? ""));

function render(
  tracks: ReadonlyArray<Track>,
  clis: ReadonlyArray<AgentsMdCli>,
  rulesViaInstructions = false,
  pathRulesViaFiles: PathRuleFolder | false = false,
): string {
  const rules = resolveRules({ tracks: [...tracks] });
  return renderAgentsMd({
    template: TEMPLATE,
    claudeMd: readFileSync(join(ROOT, "templates/CLAUDE.md"), "utf8"),
    projectName: "a-reasonably-long-project-name",
    projectContext: withMarkedContinuousSkillsNote(
      renderFillScaffold("agents-md"),
      CONTINUOUS_SKILLS.map((s) => s.id),
    ),
    harnessRules: renderRulesBlock(portRules(ROOT, rules), pathRulesViaFiles),
    clis,
    rulesViaInstructions,
  });
}

/** 바이트 단위 — `## Harness Rules` 절의 [시작, 끝). 절이 없으면 null. 끝 = 다음 템플릿 절 또는 파일 끝. */
function rulesSpan(text: string): { start: number; end: number; total: number } | null {
  const lines = text.split("\n");
  let offset = 0;
  let start = -1;
  let end = -1;
  for (const line of lines) {
    const name = /^## (.+?)\s*$/.exec(line)?.[1];
    if (name !== undefined && TEMPLATE_SECTIONS.has(name)) {
      if (start !== -1 && end === -1) end = offset;
      if (name === "Harness Rules") start = offset;
    }
    offset += Buffer.byteLength(line, "utf8") + 1;
  }
  const total = Buffer.byteLength(text, "utf8");
  if (start === -1) return null;
  return { start, end: end === -1 ? total : end, total };
}

/**
 * Antigravity 가 24,000 B 에서 자를 때 잃는 바이트 중 **룰 사본이 아닌 것**의 수 — 0 이어야 한다. 룰 사본은 Antigravity 가
 * `.agents/rules/` 로 따로 받는다(그 밖의 설치자 절 · `Protected Files` 는 다른 데서 못 받는다).
 */
function lostOutsideRules(text: string): number {
  const span = rulesSpan(text);
  const total = Buffer.byteLength(text, "utf8");
  if (total <= ANTIGRAVITY_LIMIT) return 0;
  const lost = total - ANTIGRAVITY_LIMIT;
  if (span === null) return lost;
  const lostRules = Math.max(0, span.end - Math.max(span.start, ANTIGRAVITY_LIMIT));
  return lost - lostRules;
}

/** 위저드가 만들 수 있는 두 트랙 조합 전부. 넘친 조합은 이름으로 낸다. */
const PAIRS: Array<[Track, Track]> = TRACKS.flatMap((a, i) =>
  TRACKS.slice(i + 1).map((b): [Track, Track] => [a, b]),
);
function overLimit(limit: number, renderPair: (pair: [Track, Track]) => string): string[] {
  return PAIRS.flatMap((pair) => {
    const bytes = Buffer.byteLength(renderPair(pair), "utf8");
    return bytes < limit ? [] : [`${pair.join(" + ")}: ${bytes} B`];
  });
}

describe("AGENTS.md 크기 — 벤더 상한 (B-T8)", () => {
  // #935 — htmx 화면 룰은 그 트랙에만 가서 `full` 이 가장 큰 렌더가 아니다. 트랙마다 잰다.
  it("트랙 하나 · 세 CLI — 어느 트랙도 Antigravity 24,000 B 를 넘지 않는다", () => {
    const over = TRACKS.flatMap((track) => {
      const bytes = Buffer.byteLength(
        render([track], ["codex", "opencode", "antigravity"]),
        "utf8",
      );
      return bytes < ANTIGRAVITY_LIMIT ? [] : [`${track}: ${bytes} B`];
    });
    expect(over).toEqual([]);
  });

  // #944 (ADR-116) — 룰이 인라인이면 두 트랙 조합은 24,000 B 를 넘을 수 있다. 그때 잘리는 것은 맨 끝의 룰 사본뿐이어야 한다 —
  //   설치자 절이나 `Protected Files` 가 잘리면 다른 데서 못 받는다. 룰을 앞으로 옮기면 여기서 red.
  it.each<[ReadonlyArray<AgentsMdCli>]>([
    [["codex", "antigravity"]],
    [["codex", "opencode", "antigravity"]],
    [["opencode", "antigravity"]],
  ])("%j · 인라인 룰 — 잘리는 것은 룰 사본뿐", (clis) => {
    const lost = PAIRS.filter((pair) => lostOutsideRules(render(pair, clis)) > 0);
    expect(lost.map((p) => p.join(" + "))).toEqual([]);
  });

  // 경로 룰이 포인터인 실행(#948 · #953 · #960)과 룰을 폴더로 받는 실행(#944)은 파일 전체가 그 CLI 의 상한 안이다.
  it.each<[ReadonlyArray<AgentsMdCli>, boolean, PathRuleFolder | false, number]>([
    [["opencode", "antigravity"], true, false, ANTIGRAVITY_LIMIT],
    [["antigravity"], false, false, ANTIGRAVITY_LIMIT],
    [["codex", "antigravity"], false, ".agents/rules", ANTIGRAVITY_LIMIT],
    [["codex", "opencode", "antigravity"], false, ".agents/rules", ANTIGRAVITY_LIMIT],
    [["codex"], false, ".claude/rules", CODEX_LIMIT],
    [["codex", "opencode"], false, ".claude/rules", CODEX_LIMIT],
  ])("%j (instructions=%s · 포인터=%s) — 두 트랙 조합 전부 %i B 안", (clis, viaInstructions, folder, limit) => {
    expect(overLimit(limit, (pair) => render(pair, clis, viaInstructions, folder))).toEqual([]);
  });
});
