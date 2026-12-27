import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { CONTINUOUS_SKILLS } from "../src/external-assets.js";
import { runInstall } from "../src/installer.js";
import { buildManifest, resolveRules } from "../src/manifest.js";
import { pathRulePointerTargets } from "../src/rules-port.js";
import { CLI_BASES, type CliBase, DEFAULT_OPTIONS, TRACKS } from "../src/types.js";
import { buildUpdateSpec } from "../src/update-mode.js";

/**
 * **네 CLI 중 어디에 설치해도 룰이 도달하는가.**
 *
 * WHY (실측 2026-08-12): 이 저장소가 파는 문장은 "4개 CLI 에 검증된 룰·훅·스킬을 설치한다"인데,
 * 실측하니 **룰은 Claude Code 에만** 갔다 — Codex · OpenCode · Antigravity 단독 설치는 룰 0종.
 * `.claude/rules/` 하나로만 나갔고 그 디렉터리는 `spec.cli` 에 claude 가 있을 때만 만들어진다.
 * 게다가 OpenCode 설치본은 `opencode.json` 의 `instructions` 글롭으로 그 없는 디렉터리를 가리키며
 * "자동 병합된다"고 안내까지 했다(#300 — 설치자에게 실제로 나가던 거짓말).
 *
 * 세 CLI 모두 룰을 받을 자리가 있으므로(각 CLI 공식 문서 확인) 공백은 능력 한계가 아니라 배선이었다.
 * 이 게이트는 그 배선을 문다. 도달을 **문서 대조가 아니라 실설치 산출물**로 판정하는 것이 요점이다
 * — 두 번 당한 형태가 "의도는 주석에 적혀 있는데 배선이 그러지 않은" 것이었다.
 */

const ROOT = resolve(import.meta.dirname, "..");

/**
 * 룰마다 도달을 알아보는 문장 = 그 룰 본문에서 **가장 긴 줄**. 손으로 고르지 않으니 룰 문장을 다듬거나 룰을 더해도 이 파일은
 * 그대로다. 비 Claude CLI 는 앵커 본문을 `AGENTS.md` 에 통째로 싣는다 — 앵커에도 있는 줄로 재면 룰이 0종이어도 도달로 보이므로
 * 앵커에 있는 줄은 고르지 않는다.
 */
const ANCHOR_TEXT = readFileSync(join(ROOT, "templates/CLAUDE.md"), "utf8");
const RULE_CANARIES: ReadonlyArray<readonly [string, string]> = resolveRules({
  tracks: ["tooling"],
}).map((rule) => {
  const [longest] = readFileSync(join(ROOT, `templates/rules/${rule}.md`), "utf8")
    .split("\n")
    .filter((line) => !ANCHOR_TEXT.includes(line))
    .sort((a, b) => b.length - a.length);
  if (!longest) throw new Error(`${rule}: 도달을 알아볼 문장이 없다`);
  return [rule, longest] as const;
});

/** `--cli <one>` 단독 설치 산출물. 설치는 비싸므로 CLI 당 한 번만 돌린다. */
interface Installed {
  dir: string;
  files: string[];
  /** project-relative 경로 → 내용. 텍스트로 읽히지 않는 파일은 담지 않는다. */
  text: Map<string, string>;
}

const installed = new Map<CliBase, Installed>();

/**
 * **조합 설치** — 위저드 2단계가 4 CLI 다중 선택이라 조합이 예외가 아니라 기본 시나리오다.
 *
 * 첫 판은 `--cli <one>` 단독만 돌렸고, 그래서 codex 와 opencode 가 **같은 프로젝트 루트
 * `AGENTS.md`** 를 쓴다는 사실을 통째로 놓쳤다 — 나중에 도는 transform 이 앞선 것을 덮어써
 * codex 룰이 0종이 됐다(독립 검증 C-1 실측). 파일을 공유하는 CLI 쌍이 있는 한 조합은 별개
 * 검사 대상이다.
 */
const COMBOS: ReadonlyArray<ReadonlyArray<CliBase>> = [
  ["codex", "opencode"],
  ["claude", "codex"],
  // #944 (ADR-116) — Codex 가 없으면 OpenCode 는 `AGENTS.md` 가 아니라 `instructions` 로 `.agents/rules/` 를 읽는다
  ["opencode", "antigravity"],
  // #948 (ADR-117) — OpenCode 없이 Antigravity 와 함께면 Codex 의 경로 룰은 `AGENTS.md` 가 가리키는 `.agents/rules/<룰>.md` 다
  ["codex", "antigravity"],
  [...CLI_BASES],
];
const combos = new Map<string, Installed>();

function walk(dir: string, rel = "", out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(join(dir, e.name), r, out);
    else out.push(r);
  }
  return out;
}

function install(cli: ReadonlyArray<CliBase>, label: string): Installed {
  const dir = mkdtempSync(join(tmpdir(), `reach-${label}-`));
  runInstall({
    harnessRoot: ROOT,
    projectDir: dir,
    spec: { cli: [...cli], tracks: ["tooling"], options: { ...DEFAULT_OPTIONS }, projectDir: dir },
    runExternal: null,
  });
  return snapshot(dir);
}

function snapshot(dir: string): Installed {
  const files = walk(dir);
  const text = new Map<string, string>();
  for (const f of files) {
    try {
      text.set(f, readFileSync(join(dir, f), "utf8"));
    } catch {
      // 바이너리/읽기 실패는 도달 판정 대상이 아니다.
    }
  }
  return { dir, files, text };
}

beforeAll(() => {
  for (const cli of CLI_BASES) installed.set(cli, install([cli], cli));
  for (const combo of COMBOS) combos.set(combo.join("+"), install(combo, combo.join("-")));
});

/**
 * **그 CLI 가 실제로 읽는 자리**에 이 문자열이 있는가.
 *
 * 첫 판은 설치 트리 전체를 문자열 검색했다. 그러면 룰을 `.codex/rules/`(Codex 가 읽지 않는
 * 자리)로 내보내도 전 스위트가 green 이다 — 독립 검증 H-3 이 변이로 실증했다. 도달은 "파일이
 * 어딘가 있다"가 아니라 "그 CLI 의 로딩 경로 안에 있다"이므로, CLI 별 목적지를 명시한다.
 */
const RULE_DESTINATION: Record<CliBase, (f: string, inst: Installed) => boolean> = {
  // Claude Code — `.claude/rules/<name>.md`
  claude: (f) => f.startsWith(".claude/rules/"),
  // Codex — 룰 디렉터리가 없다. `AGENTS.md` 계층이 유일한 자동 로딩 경로다. #948 — 그 파일의 경로 룰 포인터가 가리키는
  // `.agents/rules/<룰>.md` 는 Codex 가 그 파일을 고치기 전에 읽는다(실 Codex 15/15 — 로더가 아니라 모델이 따른다).
  codex: (f, inst) => f === "AGENTS.md" || pointedFiles(inst).has(f),
  // OpenCode — 프로젝트 루트 `AGENTS.md` 를 자동으로 읽고, `opencode.json` 의 `instructions` 가 가리키는 파일을 함께 읽는다
  // (공식: "combined with your AGENTS.md"). #944 — Codex 가 없는 조합은 룰을 `instructions` 의 `.agents/rules/*.md` 로 받는다.
  // #960 (ADR-119) — 그 파일의 경로 룰 포인터가 가리키는 룰 파일도 OpenCode 가 그 파일을 고치기 전에 읽는다(실 OpenCode 6/6 — Codex 와 같다).
  opencode: (f, inst) =>
    f === "AGENTS.md" || instructionFiles(inst).has(f) || pointedFiles(inst).has(f),
  // Antigravity — `.agents/rules/*.md` 워크스페이스 룰.
  antigravity: (f) => f.startsWith(".agents/rules/"),
};

/** `AGENTS.md` 의 경로 룰 포인터가 가리키는 설치본 파일 — 없는 파일은 도달이 아니다. */
function pointedFiles(inst: Installed): Set<string> {
  const targets = pathRulePointerTargets(inst.text.get("AGENTS.md") ?? "");
  return new Set(targets.filter((f) => inst.files.includes(f)));
}

/** 글롭 하나 → 정규식(`*` = 한 칸 · `**` = 여러 칸). OpenCode 의 `instructions` 상대 경로를 이 설치본 안에서 푼다. */
function globToRegExp(glob: string): RegExp {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i] ?? "";
    if (ch === "*" && glob[i + 1] === "*") {
      re += ".*";
      i++;
    } else if (ch === "*") re += "[^/]*";
    else re += ch.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

/** `opencode.json` 의 `instructions` 가 **실제로** 가리키는 설치본 파일 — 없는 파일은 도달이 아니다(#300). */
function instructionFiles(inst: Installed): Set<string> {
  const cfg = JSON.parse(inst.text.get("opencode.json") ?? "{}") as { instructions?: unknown };
  const globs = Array.isArray(cfg.instructions) ? cfg.instructions.map(String) : [];
  return new Set(inst.files.filter((f) => globs.some((g) => globToRegExp(g).test(f))));
}

function reaches(cli: CliBase, needle: string): boolean {
  const inst = installed.get(cli);
  if (!inst) throw new Error(`설치 산출물 없음: ${cli}`);
  const inDestination = RULE_DESTINATION[cli];
  for (const [path, body] of inst.text) {
    if (inDestination(path, inst) && body.includes(needle)) return true;
  }
  return false;
}

/**
 * ADR-085 — 상시 스킬 안내의 도달. 배포 앵커가 전역 6원칙과 바이트 동일해지며 앵커에서 빠진
 * `Skills that apply continuously` 를 설치기가 **깔린 스킬만** 골라 프로젝트 맥락에 쓴다. 생성물이라
 * 템플릿 파일을 훑는 reachability 게이트의 모집단 밖이고, 도달은 여기서 실설치로 잰다.
 *
 * 자리: Claude Code 는 루트 `CLAUDE.md` 의 관리 블록(그 파일이 앵커를 import 한다), Codex·OpenCode·Antigravity 는
 * `AGENTS.md`(ADR-103 — Antigravity 의 옛 앵커 파일은 은퇴). tooling 트랙은 `user-centered-explanation`
 * (has-dev-track)을 항상 깔므로 안내가 있어야 하고, 상시 스킬을 전부 빼면(음성 대조) 안내 절이
 * 한 CLI 에도 없어야 한다.
 */
describe("상시 스킬 안내가 4 CLI 전부에 도달한다 — 깔린 것만 (ADR-085)", () => {
  const NOTE = "## Skills that apply continuously";
  const NOTE_DESTINATION: Record<CliBase, (f: string) => boolean> = {
    claude: (f) => f === "CLAUDE.md",
    codex: (f) => f === "AGENTS.md",
    opencode: (f) => f === "AGENTS.md",
    antigravity: (f) => f === "AGENTS.md",
  };
  const noteReaches = (inst: Installed, cli: CliBase): boolean =>
    [...inst.text].some(([p, body]) => NOTE_DESTINATION[cli](p) && body.includes(NOTE));

  for (const cli of CLI_BASES) {
    it(`${cli}: 상시 스킬을 깐 설치본의 로딩 경로에 안내가 있다`, () => {
      const inst = installed.get(cli);
      if (!inst) throw new Error(`설치 산출물 없음: ${cli}`);
      expect(noteReaches(inst, cli), `${cli} 에 상시 스킬 안내 미도달`).toBe(true);
      expect([...inst.text.values()].some((b) => b.includes("`user-centered-explanation`"))).toBe(
        true,
      );
    });
  }

  it("음성 대조 — 상시 스킬을 전부 빼면 어느 CLI 에도 안내 절이 없다", () => {
    const dir = mkdtempSync(join(tmpdir(), "reach-no-continuous-"));
    runInstall({
      harnessRoot: ROOT,
      projectDir: dir,
      spec: {
        cli: [...CLI_BASES],
        tracks: ["tooling"],
        options: { ...DEFAULT_OPTIONS },
        projectDir: dir,
        userOverride: { forceInclude: [], forceExclude: CONTINUOUS_SKILLS.map((s) => s.id) },
      },
      runExternal: null,
    });
    const inst = snapshot(dir);
    // 설치 자체는 됐다 — 0건 통과 방지.
    expect(inst.files.length).toBeGreaterThan(5);
    for (const cli of CLI_BASES) {
      expect(noteReaches(inst, cli), `${cli}: 뺀 스킬의 안내가 남아 있다`).toBe(false);
    }
  });
});

describe("룰이 4 CLI 전부에 도달한다", () => {
  for (const cli of CLI_BASES) {
    it(`${cli}: 배포 룰 본문이 설치 산출물 안에 있다`, () => {
      // tooling 트랙이 받는 룰 전부. 한 종이라도 빠지면 그 CLI 사용자는 그 규율을 못 받는다.
      for (const [rule, needle] of RULE_CANARIES) {
        expect(reaches(cli, needle), `${cli} 에 ${rule} 미도달`).toBe(true);
      }
    });
  }
});

/**
 * 룰 본문이 지목하는 도구를 **배포 룰에서 뽑아** 대조한다. 목록을 여기 적으면 그게 두 번째
 * 하드코딩 사본이 되고, 이 저장소에서 그 형태가 이미 두 번 뒤처졌다 — 룰에 새 도구를 적고
 * 테스트 목록을 안 고치면 아무도 안 문다. 그래서 **모집단을 룰이 답하게** 한다.
 */
const TOOLS_NAMED_BY_RULES: ReadonlyArray<string> = (() => {
  const dir = join(ROOT, "templates", "rules");
  const found = new Set<string>();
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".md"))) {
    const body = readFileSync(join(dir, f), "utf8");
    for (const m of body.matchAll(/\.uzys-agent-harness\/([A-Za-z0-9._-]+\.sh)/g)) {
      found.add(`.uzys-agent-harness/${m[1]}`);
    }
  }
  return [...found].sort();
})();

const TOOL_RE = /\.uzys-agent-harness\/([A-Za-z0-9._-]+\.sh)/g;

/** 그 트랙에 **실제로 가는 룰**들이 지목하는 도구. */
function toolsNamedOnTrack(track: string): string[] {
  const found = new Set<string>();
  for (const rule of resolveRules({ tracks: [track] } as Parameters<typeof resolveRules>[0])) {
    const body = readFileSync(join(ROOT, "templates", "rules", `${rule}.md`), "utf8");
    for (const m of body.matchAll(TOOL_RE)) found.add(`.uzys-agent-harness/${m[1]}`);
  }
  return [...found].sort();
}

/** 그 트랙에 **실제로 깔리는** CLI 중립 `.sh`. */
function toolsShippedOnTrack(track: string): string[] {
  const spec = { tracks: [track], cli: ["claude"], options: {} } as unknown as Parameters<
    typeof buildManifest
  >[0];
  return buildManifest(spec)
    .filter((e) => e.applies(spec))
    .map((e) => e.target)
    .filter((t) => t.startsWith(".uzys-agent-harness/") && t.endsWith(".sh"))
    .sort();
}

describe("룰이 가리키는 도구도 함께 도달한다", () => {
  // 도달 결함은 트랙 단위로 생긴다("룰은 전 트랙 · 도구는 일부 트랙") — 트랙마다 양방향으로 맞댄다.
  it("어느 트랙이든 룰이 지목한 도구 == 그 트랙에 깔리는 도구", () => {
    expect(TOOLS_NAMED_BY_RULES.length).toBeGreaterThan(0);
    for (const track of TRACKS) {
      expect(toolsNamedOnTrack(track), track).toEqual(toolsShippedOnTrack(track));
    }
  });

  for (const cli of CLI_BASES) {
    it(`${cli}: 룰이 지목한 도구 ${TOOLS_NAMED_BY_RULES.length}종이 전부 설치된다`, () => {
      const files = installed.get(cli)?.files ?? [];
      for (const tool of TOOLS_NAMED_BY_RULES) expect(files).toContain(tool);
    });
  }
});

describe("CLI 를 함께 골라도 룰이 남는다 (파일을 공유하는 조합)", () => {
  for (const combo of COMBOS) {
    const label = combo.join("+");
    it(`${label}: 모든 선택 CLI 가 자기 자리에서 룰을 읽는다`, () => {
      const inst = combos.get(label);
      if (!inst) throw new Error(`조합 설치 없음: ${label}`);
      for (const cli of combo) {
        const inDestination = RULE_DESTINATION[cli];
        for (const [rule, needle] of RULE_CANARIES) {
          const found = [...inst.text].some(
            ([p, body]) => inDestination(p, inst) && body.includes(needle),
          );
          expect(found, `${label} 설치에서 ${cli} 가 ${rule} 을 못 받는다`).toBe(true);
        }
      }
    });
  }
});

describe("각 CLI 의 배선이 실재하는 파일을 가리킨다", () => {
  it("OpenCode: `instructions` 가 존재하지 않는 경로를 가리키지 않는다 (#300 의 본체)", () => {
    const inst = installed.get("opencode");
    if (!inst) throw new Error("opencode 설치 없음");
    const cfg = JSON.parse(inst.text.get("opencode.json") ?? "{}") as { instructions?: string[] };
    const globs = cfg.instructions ?? [];
    // #300 은 "글롭이 있는데 0건을 매치한다"였다. OpenCode 단독 설치는 `.agents/rules/` 가 없어 룰을 AGENTS.md 가 나른다 —
    // 글롭에 룰 항목이 있어서는 안 되고(있으면 빈 매치), 남은 항목은 전부 실재하거나 프로젝트가 나중에 만들 문서(`docs/…`)여야
    // 한다. 하네스 소유 경로를 가리키면서 비어 있으면 거짓이다.
    expect(
      globs.some((g) => g.includes("rules/")),
      "룰 글롭이 남아 있다 — OpenCode 단독에는 그 폴더가 없다",
    ).toBe(false);
    for (const g of globs) {
      expect(g.startsWith(".claude/"), `존재하지 않는 하네스 경로를 가리킨다: ${g}`).toBe(false);
      expect(g.startsWith(".opencode/"), `존재하지 않는 하네스 경로를 가리킨다: ${g}`).toBe(false);
    }
  });

  // #944 (ADR-116) — #300 의 "instructions 는 룰을 병합하지 않는다" 를 Codex 없는 조합에서만 뒤집는다: 그 글롭이 실재하는 룰 파일
  //   전부를 가리키고, 그때 `AGENTS.md` 에는 룰 본문이 없다(두 번 읽지 않는다).
  it("OpenCode+Antigravity: `instructions` 의 룰 글롭이 실재하는 `.agents/rules/*.md` 를 가리키고 AGENTS.md 에는 룰 본문이 없다", () => {
    const inst = combos.get("opencode+antigravity");
    if (!inst) throw new Error("조합 설치 없음");
    const matched = [...instructionFiles(inst)].filter((f) => f.startsWith(".agents/rules/"));
    const onDisk = inst.files.filter((f) => /^\.agents\/rules\/[^/]+\.md$/.test(f));
    expect(onDisk.length, "모집단 자기검증 — 룰 파일").toBeGreaterThan(3);
    expect(matched.sort()).toEqual(onDisk.sort());
    const agents = inst.text.get("AGENTS.md") ?? "";
    for (const [rule, needle] of RULE_CANARIES) {
      expect(agents.includes(needle), `${rule} 본문이 AGENTS.md 에도 있다 — 두 번 읽는다`).toBe(
        false,
      );
    }
  });

  it("Antigravity: 룰은 trigger frontmatter 를 단 워크스페이스 룰 · 앵커는 루트 AGENTS.md (#631 · ADR-103)", () => {
    const inst = installed.get("antigravity");
    const files = inst?.files ?? [];
    expect(files).toContain("AGENTS.md"); // 앵커 — Antigravity 가 frontmatter 없이 always_on 으로 읽는 자리
    expect(files).not.toContain(".agents/rules/uzys-harness.md");
    const rules = files.filter((f) => f.startsWith(".agents/rules/"));
    expect(rules.length).toBeGreaterThan(3);
    // frontmatter 가 없는 룰은 Antigravity 가 조용히 버린다 — 하나라도 빠지면 그 룰은 도달하지 않는다
    for (const f of rules) {
      expect(inst?.text.get(f) ?? "", f).toMatch(/^---\ntrigger: (always_on|glob)\n/);
    }
  });
});

describe("update 를 돌려도 룰이 남는다 / 없던 룰은 새로 받는다", () => {
  // 이 축에는 게이트가 없었고, 독립 검증이 결함 3건을 그 자리에서 찾았다: ⓐ update 가
  // `AGENTS.md` 를 덮어써 codex 룰이 사라지고 ⓑ 기존 설치자는 새 룰 파일을 영원히 못 받고
  // ⓒ 비 Claude 단독 설치는 update 자체가 throw 했다. 설치 후 한 번 돌려 보는 것으로 셋 다 문다.
  const update = (dir: string): Installed => {
    runInstall({
      harnessRoot: ROOT,
      projectDir: dir,
      spec: buildUpdateSpec(dir, ["tooling"]),
      mode: "update",
      runExternal: null,
    });
    return snapshot(dir);
  };

  for (const cli of [
    ["claude", "codex"],
    ["codex", "opencode"],
    ["opencode", "antigravity"],
    ["antigravity"],
  ] as const) {
    const label = cli.join("+");
    it(`${label}: update 후에도 각 CLI 가 자기 자리에서 룰을 읽는다`, () => {
      const fresh = install([...cli], `upd-${cli.join("-")}`);
      const after = update(fresh.dir);
      for (const target of cli) {
        const inDestination = RULE_DESTINATION[target];
        for (const [rule, needle] of RULE_CANARIES) {
          const found = [...after.text].some(
            ([p, body]) => inDestination(p, after) && body.includes(needle),
          );
          expect(found, `${label} update 후 ${target} 가 ${rule} 을 잃었다`).toBe(true);
        }
      }
    });
  }

  it("이 릴리즈 이전 설치자도 update 로 새 룰을 받는다 (없던 파일을 만든다)", () => {
    // 구버전 상태 재현: Antigravity 룰 파일이 없었다. `refreshOnly` 는 없는 파일을 건너뛰므로, 기록된 CLI 라는
    // 근거(ADR-099 R2)가 없으면 이 사용자는 재설치 전에는 룰을 영영 못 받는다.
    const fresh = install(["antigravity"], "upd-legacy");
    for (const f of fresh.files.filter((p) => p.startsWith(".agents/rules/"))) {
      rmSync(join(fresh.dir, f));
    }
    expect(
      walk(fresh.dir).filter((f) => f.startsWith(".agents/rules/")),
      "구버전 재현 실패 — 룰 파일이 하나도 없어야 한다",
    ).toEqual([]);

    const after = update(fresh.dir);
    for (const [rule, needle] of RULE_CANARIES) {
      const found = [...after.text].some(
        ([p, body]) => p.startsWith(".agents/rules/") && body.includes(needle),
      );
      expect(found, `update 가 ${rule} 을 만들지 않았다`).toBe(true);
    }
  });

  it("비 Claude 단독 설치도 update 가 돈다 — 그리고 Claude 전용 파일을 만들지 않는다", () => {
    // `not.toThrow()` 만 보면 **무엇이 생겼는지**를 안 본다. pre-flight 를 푼 대가로 비 Claude
    // 단독 설치가 update 경로에 처음 도달했고, 그 경로가 앵커 동기화를 무조건 돌려
    // `CLAUDE-uzys-harness.md` 와 루트 `CLAUDE.md` 를 만들었다(독립 재검증 HIGH-1). 둘 다
    // Claude Code 전용 로딩 경로이고, 루트 `CLAUDE.md` 는 사용자 소유 이름이다.
    for (const cli of ["codex", "opencode", "antigravity"] as const) {
      const fresh = install([cli], `upd-solo-${cli}`);
      expect(existsSync(join(fresh.dir, ".claude"))).toBe(false);
      const before = new Set(fresh.files);
      expect(() => update(fresh.dir)).not.toThrow();
      const created = walk(fresh.dir).filter((f) => !before.has(f));
      expect(created, `${cli} update 가 Claude 전용 파일을 만들었다`).toEqual([]);
    }
  });

  it("claude 설치인데 `.claude/` 가 사라졌으면 막는다 — 반쪽 복원보다 재설치가 낫다", () => {
    // 룰만 복원되고 `settings.json`·훅이 없는 `.claude/` 는 이 저장소의 hook-wiring-parity 가
    // templates 쪽에서 금지하는 바로 그 상태다. update 로 그걸 만들 수 있으면 안 된다(M-R2).
    const fresh = install(["claude"], "upd-broken");
    rmSync(join(fresh.dir, ".claude"), { recursive: true, force: true });
    // 메시지도 상황을 짚어야 한다 — "설치가 없다"고 하면 로그를 눈으로 본 사람은 도구가
    // 틀렸다고 생각한다(재검증 LOW-R1).
    expect(() => update(fresh.dir)).toThrow(/broken install/);
  });

  it("비 Claude 설치에 `.claude/` 가 있어도 Claude 전용 파일을 만들지 않는다", () => {
    // 사용자가 만든 디렉터리든 이전 설치의 잔재든, `.claude/` 존재만으로 판정하면 고른 적 없는
    // CLI 때문에 루트에 Claude 전용 파일이 생긴다(재검증 MEDIUM-R3). 로그가 claude 를 말하지
    // 않으면 안 만든다 — 로그가 아예 없는 레거시 설치본은 예외로 남긴다(앵커 이행이 그 목적).
    const fresh = install(["codex"], "upd-strayclaude");
    mkdirSync(join(fresh.dir, ".claude"), { recursive: true });
    writeFileSync(join(fresh.dir, ".claude/notes.md"), "사용자 메모\n");
    const before = new Set(walk(fresh.dir));
    const after = update(fresh.dir);
    const created = after.files.filter((f) => !before.has(f) && !f.includes(".backup-"));
    expect(created, "고른 적 없는 CLI 때문에 파일이 생겼다").toEqual([]);
    // 사용자 파일은 제자리에 남는다.
    expect(existsSync(join(fresh.dir, ".claude/notes.md"))).toBe(true);
  });

  it("설치되지 않은 CLI 의 룰 디렉터리를 update 가 만들지 않는다 (`createInRefresh` 누수)", () => {
    // `createInRefresh` 는 refreshOnly 규율의 예외라, 조건이 뒤집히면 안 깐 CLI 에 디렉터리가
    // 생긴다. 그 불변식을 지키는 것이 코드 한 줄뿐이었고 아무도 안 물었다(독립 재검증 M-R1).
    for (const cli of [["claude"], ["claude", "codex"]] as const) {
      const fresh = install([...cli], `upd-leak-${cli.join("-")}`);
      const after = update(fresh.dir);
      const agentsRules = after.files.filter((f) => f.startsWith(".agents/rules/"));
      expect(agentsRules, `${cli.join("+")} 에 antigravity 룰이 생겼다`).toEqual([]);
    }
  });
});

describe("기존 계약 보존", () => {
  it("claude 미선택 설치는 `.claude/` 를 만들지 않는다 (v0.8.0 dead weight 회피)", () => {
    for (const cli of CLI_BASES) {
      const dir = installed.get(cli)?.dir ?? "";
      expect(existsSync(join(dir, ".claude")), `${cli} 가 .claude/ 를 만들었다`).toBe(
        cli === "claude",
      );
    }
  });
});
