/**
 * 기록 접근자 `recorded()` · `excludedIds` · `kindOf` (#551 · ADR-097 · 설계 §1.2 "데이터 모델" · §5).
 *
 * 핵심은 옛 스캔 필드 필터(Q1 · B2): 옛 판의 `policyFiles`·`skillFiles` 는 디스크를 훑어 적은 값이라 설치자
 * 파일이 섞여 있고, 그것을 소유로 읽으면 uninstall 이 백업 없이 지운다. 필터에 걸린 항목은 "기록 없음" 이다.
 */

import { describe, expect, it } from "vitest";
import type { InstallLog } from "../src/install-log.js";
import { judge } from "../src/judge.js";
import { RETIRED_AGENT_IDS, RETIRED_AGENTS } from "../src/manifest.js";
import { excludedIds, kindOf, ownersOf, recorded, recordedOwner } from "../src/recorded.js";

function log(
  over: Omit<Partial<InstallLog>, "spec"> & { spec?: Partial<InstallLog["spec"]> } = {},
): InstallLog {
  const { spec, ...rest } = over;
  return {
    schemaVersion: 1,
    installedAt: "2026-09-27T00:00:00.000Z",
    scope: "project",
    spec: { tracks: ["tooling"], cli: ["claude"], ...spec },
    templates: {},
    assets: [],
    ...rest,
  };
}

const GIT_POLICY = ".claude/rules/git-policy.md";

describe("recorded — 네 필드의 경로 기준을 숨긴다", () => {
  it("로그가 없으면 none", () => {
    expect(recorded(null, GIT_POLICY)).toEqual({ state: "none" });
  });

  it("externalFiles(프로젝트 상대) · 앵커 sha 는 쓰는 순간 적은 값 — 그대로 sha", () => {
    const l = log({
      spec: { cli: ["codex"] },
      externalFiles: [{ path: "AGENTS.md", sha256: "a" }],
      templates: { rootClaudeMd: { path: "CLAUDE-uzys-harness.md", sha256: "b" } },
    });
    expect(recorded(l, "AGENTS.md")).toEqual({ state: "sha", sha256: "a" });
    expect(recorded(l, "CLAUDE-uzys-harness.md")).toEqual({ state: "sha", sha256: "b" });
  });

  it("policyFiles 는 `.claude/` 상대 · skillFiles 는 `.claude/skills/` 상대로 적혀 있다", () => {
    const l = log({
      policyFiles: [{ path: "rules/git-policy.md", sha256: "p" }],
      skillFiles: [{ path: "north-star/SKILL.md", sha256: "s" }],
    });
    expect(recorded(l, GIT_POLICY)).toEqual({ state: "sha", sha256: "p" });
    expect(recorded(l, ".claude/skills/north-star/SKILL.md")).toEqual({
      state: "sha",
      sha256: "s",
    });
  });

  it("rootFiles 는 sha 없이 기록 — displaced 는 소유가 아니다", () => {
    const l = log({
      records: "writer",
      rootFiles: [
        { path: ".mcp.json", change: "created", notes: [] },
        { path: ".claude/agents/reviewer.md", change: "displaced", notes: ["x.backup-1"] },
      ],
    });
    expect(recorded(l, ".mcp.json")).toEqual({ state: "no-sha" });
    expect(recorded(l, ".claude/agents/reviewer.md")).toEqual({ state: "none" });
  });
});

describe("recorded — 옛 스캔 필드 필터(Q1)", () => {
  const scanned = {
    policyFiles: [
      { path: "rules/git-policy.md", sha256: "p" },
      { path: "agents/data-analyst.md", sha256: "d" }, // tooling 트랙은 고르지 않는 에이전트
    ],
  };

  it("고르지 않은 트랙의 같은 이름 설치자 파일은 소유가 아니다", () => {
    expect(recorded(log(scanned), ".claude/agents/data-analyst.md")).toEqual({ state: "none" });
    expect(
      recorded(log({ ...scanned, spec: { tracks: ["data"] } }), ".claude/agents/data-analyst.md"),
    ).toEqual({
      state: "sha",
      sha256: "d",
    });
  });

  it("claude 가 깔리지 않은 로그의 스캔 값은 소유가 아니다(BLOCKER-5)", () => {
    expect(recorded(log({ ...scanned, spec: { cli: ["codex"] } }), GIT_POLICY)).toEqual({
      state: "none",
    });
  });

  it("설치자가 뺀 것(옛 baselineExclude · 새 excluded)은 소유가 아니다", () => {
    expect(
      recorded(
        log({ ...scanned, spec: { baselineExclude: ["baseline:rules/git-policy"] } }),
        GIT_POLICY,
      ),
    ).toEqual({
      state: "none",
    });
    expect(
      recorded(log({ ...scanned, excluded: ["baseline:rules/git-policy"] }), GIT_POLICY),
    ).toEqual({ state: "none" });
    const skills = log({
      skillFiles: [{ path: "north-star/SKILL.md", sha256: "s" }],
      spec: { skillExclude: ["north-star"] },
    });
    expect(recorded(skills, ".claude/skills/north-star/SKILL.md")).toEqual({ state: "none" });
  });

  it('새 판 로그(records: "writer")는 필터 없이 읽는다', () => {
    const l = log({ ...scanned, records: "writer", spec: { cli: ["codex"] } });
    expect(recorded(l, ".claude/agents/data-analyst.md")).toEqual({ state: "sha", sha256: "d" });
  });
});

describe("recorded — 기록 있음 · sha 없음(#557 · A8)", () => {
  it("로그가 그 CLI 를 말하고 기록 트랙의 대상인데 파일별 sha 만 없으면 no-sha", () => {
    expect(recorded(log(), GIT_POLICY)).toEqual({ state: "no-sha" });
    expect(recorded(log(), ".uzys-agent-harness/protect-branch.sh")).toEqual({ state: "no-sha" });
  });

  it("대상이 아니거나 · CLI 가 없거나 · 뺐거나 · 새 판 로그면 none", () => {
    expect(recorded(log(), ".claude/agents/data-analyst.md")).toEqual({ state: "none" });
    expect(recorded(log(), ".claude/rules/my-own.md")).toEqual({ state: "none" });
    expect(recorded(log({ spec: { cli: ["codex"] } }), GIT_POLICY)).toEqual({ state: "none" });
    expect(recorded(log({ excluded: ["baseline:rules/git-policy"] }), GIT_POLICY)).toEqual({
      state: "none",
    });
    expect(recorded(log({ records: "writer" }), GIT_POLICY)).toEqual({ state: "none" });
  });

  // #761 B3 — 스캔 필드가 있는데 그 경로가 없으면 하네스가 쓴 적 없는 자리(첫 접촉). 위 `log()` 픽스처는 필드 자체가 없다
  it("스캔 필드가 있는데 경로가 없으면 none — 정책(policyFiles)", () => {
    const l = log({ policyFiles: [{ path: "rules/test-policy.md", sha256: "x" }] });
    expect(recorded(l, GIT_POLICY)).toEqual({ state: "none" });
  });

  // #761 B-2 — update 는 정책 기준선을 디렉터리 단위로 다시 찍는다(`--only hooks` 면 `hooks/` 만). 필드가 없던 옛 로그에 그렇게
  // 생긴 필드는 다른 디렉터리의 기록이 아니다
  it("B-2 — 다른 디렉터리 항목만 든 policyFiles 는 그 디렉터리의 기록이 아니다 — no-sha", () => {
    const l = log({ policyFiles: [{ path: "hooks/session-start.sh", sha256: "x" }] });
    expect(recorded(l, GIT_POLICY)).toEqual({ state: "no-sha" });
  });

  // #761 B3 — 옛 스캔은 `.claude/skills/` 를 한 번에 다 적었다. 다른 스킬만 든 skillFiles 에서 이 스킬 항목이 없으면 하네스가 깔지 않은
  // 자리다(손으로 만든 폴더 → 첫 접촉). #796 PR-0 이 폴더 단위로 바꿔 no-sha 로 뒤집혔던 것을 되돌린다(pra-review-loss HIGH-1)
  it("스캔 필드가 있는데 경로가 없으면 none — 스킬(skillFiles)", () => {
    const skill = ".claude/skills/north-star/SKILL.md";
    expect(recorded(log(), skill)).toEqual({ state: "no-sha" }); // 대조군 — 필드 없음
    const l = log({ skillFiles: [{ path: "spec-scaling/SKILL.md", sha256: "x" }] });
    expect(recorded(l, skill)).toEqual({ state: "none" });
  });

  // #796 BLOCKER-1 — 은퇴 경로 항목(옛 스캔 · `retiredClaims` 가 이어 적은 것)은 그 디렉터리를 훑은 기록이 아니다. `--only hooks`
  // 가 `rules/nextjs.md` 하나를 이어 적은 policyFiles 가 하네스 룰 전부를 첫 접촉으로 뒤집으면 안 된다
  it("BLOCKER-1 — 은퇴 경로 항목만 든 policyFiles 는 그 디렉터리의 기록이 아니다 — no-sha", () => {
    const claimOnly = log({ policyFiles: [{ path: "rules/nextjs.md", sha256: "x" }] });
    expect(recorded(claimOnly, GIT_POLICY)).toEqual({ state: "no-sha" });
    // 은퇴한 트랙 에이전트(ADR-129)도 같다 — 이어 적은 하나가 그 폴더의 다른 에이전트를 설치자 것으로 뒤집지 않는다
    const agentClaim = log({ policyFiles: [{ path: "agents/strategist.md", sha256: "x" }] });
    expect(recorded(agentClaim, ".claude/agents/reviewer.md")).toEqual({ state: "no-sha" });
    // 대조군 — 같은 디렉터리의 은퇴 아닌 항목이 있으면 다 훑은 기록이다
    const scanned = log({
      policyFiles: [
        { path: "rules/nextjs.md", sha256: "x" },
        { path: "rules/test-policy.md", sha256: "y" },
      ],
    });
    expect(recorded(scanned, GIT_POLICY)).toEqual({ state: "none" });
  });

  it("스캔 범위 밖(.installed-tracks)은 필드가 있어도 isTarget 으로 no-sha(A8)", () => {
    const tracks = ".claude/.installed-tracks";
    const l = log({ policyFiles: [{ path: "rules/test-policy.md", sha256: "x" }] });
    expect(recorded(l, tracks, { isTarget: (p) => p === tracks })).toEqual({ state: "no-sha" });
  });

  it("다른 CLI 경로는 호출부가 대상 목록을 줄 때만 no-sha — 모르면 none(안전한 쪽)", () => {
    const codex = log({ spec: { cli: ["codex"] } });
    const hook = ".codex/hooks/session-start.sh";
    expect(recorded(codex, hook)).toEqual({ state: "none" });
    expect(recorded(codex, hook, { isTarget: (p) => p === hook })).toEqual({ state: "no-sha" });
    expect(
      recorded(log({ spec: { cli: ["claude"] } }), hook, { isTarget: (p) => p === hook }),
    ).toEqual({
      state: "none",
    });
  });
});

/**
 * #761 B-1 — 외부 CLI 렌더(owned-writer)의 첫 접촉 판정도 같은 규칙이다: `externalFiles` 가 **아예 없는** 옛 로그(≤v26.132)의
 * 산출물은 `no-sha`(하네스 것) · 필드가 있는데 경로가 없을 때만 `none`(첫 접촉).
 */
describe("recordedOwner — 외부 기록 필드가 없는 옛 로그(B-1)", () => {
  const SKILL = ".agents/skills/north-star/SKILL.md";
  const legacy = log({ spec: { cli: ["claude", "codex"] } });

  it("externalFiles 필드가 없고 · writer 가 아니고 · 그 CLI 가 기록에 있으면 하네스 것(no-sha)", () => {
    expect(recordedOwner(legacy)(SKILL)).toBe(true);
    expect(recordedOwner(legacy)(".codex/hooks/session-start.sh")).toBe(true);
    expect(recorded(legacy, SKILL, { isTarget: () => true })).toEqual({ state: "no-sha" });
  });

  it("필드가 있는데 경로가 없으면 none — 첫 접촉", () => {
    const l = log({
      spec: { cli: ["claude", "codex"] },
      externalFiles: [
        { path: ".uzys-agent-harness/check-absence.sh", sha256: "x" },
        { path: ".agents/skills/other/SKILL.md", sha256: "y" },
      ],
    });
    expect(recordedOwner(l)(SKILL)).toBe(false);
    expect(recorded(l, SKILL, { isTarget: () => true })).toEqual({ state: "none" });
  });

  it("B-2 — 헬퍼만 든 externalFiles(옛 로그에 `--only rules` 가 만든 것)는 외부 자리의 기록이 아니다 — no-sha", () => {
    const l = log({
      spec: { cli: ["claude", "codex"] },
      externalFiles: [{ path: ".uzys-agent-harness/check-absence.sh", sha256: "x" }],
    });
    expect(recordedOwner(l)(SKILL)).toBe(true);
    expect(recorded(l, SKILL, { isTarget: () => true })).toEqual({ state: "no-sha" });
  });

  it("writer 로그 · 그 CLI 가 기록에 없는 로그 · 로그 없음은 none", () => {
    expect(
      recordedOwner(log({ spec: { cli: ["claude", "codex"] }, records: "writer" }))(SKILL),
    ).toBe(false);
    expect(recordedOwner(log({ spec: { cli: ["claude"] } }))(SKILL)).toBe(false);
    expect(recordedOwner(null)(SKILL)).toBe(false);
  });

  it("대조군 — claude 도 쓰는 헬퍼 자리는 외부 필드 규칙 밖이다(필드가 있어도 no-sha 그대로)", () => {
    const l = log({ externalFiles: [{ path: "AGENTS.md", sha256: "x" }] });
    expect(recorded(l, ".uzys-agent-harness/protect-branch.sh")).toEqual({ state: "no-sha" });
  });
});

describe("excludedIds · ownersOf · kindOf", () => {
  it("excludedIds = 새 excluded + 옛 두 필드(읽기 폴백)", () => {
    const l = log({
      excluded: ["mcp:github"],
      spec: { baselineExclude: ["baseline:agents/reviewer"], skillExclude: ["north-star"] },
    });
    expect([...excludedIds(l)].sort()).toEqual([
      "baseline:agents/reviewer",
      "mcp:github",
      "north-star",
    ]);
    expect(excludedIds(null).size).toBe(0);
  });

  it("ownersOf — 소유 표의 경로 접두(N3)", () => {
    expect(ownersOf(".claude/rules/x.md")).toEqual(["claude"]);
    expect(ownersOf(".agents/skills/x/SKILL.md")).toEqual(["codex", "opencode", "antigravity"]);
    // ADR-103 — Antigravity 도 `AGENTS.md` 를 앵커로 읽는다
    expect(ownersOf("AGENTS.md")).toEqual(["codex", "opencode", "antigravity"]);
    expect(ownersOf("src/index.ts")).toEqual([]);
  });

  it("kindOf — 어댑터 표 = shared · 스캐폴드·advisory 기록 = advisory · 그 밖 = harness", () => {
    expect(kindOf(null, ".claude/settings.json")).toBe("shared");
    expect(kindOf(null, "AGENTS.md")).toBe("shared");
    expect(kindOf(null, ".github/workflows/ci.yml")).toBe("advisory"); // 옛 로그는 created 로 적었다
    expect(kindOf(null, ".env.example")).toBe("advisory");
    expect(
      kindOf(log({ rootFiles: [{ path: "_bmad/", change: "advisory", notes: [] }] }), "_bmad/"),
    ).toBe("advisory");
    expect(kindOf(null, GIT_POLICY)).toBe("harness");
  });
});

describe("recorded — 옛 로그의 은퇴 하네스 파일(#551 리뷰 B3 · P4)", () => {
  // v26.150 시절 로그 모양 — `clis` 없음 · 디스크 스캔 `policyFiles` · 앵커 sha
  const v150 = log({
    spec: { tracks: ["tooling"], cli: ["claude"] },
    templates: {
      claudeDir: ".claude/",
      rootClaudeMd: { path: "CLAUDE-uzys-harness.md", sha256: "a" },
    },
    policyFiles: [
      { path: "rules/git-policy.md", sha256: "g" },
      { path: "agents/code-reviewer.md", sha256: "c" },
      { path: "agents/plan-checker.md", sha256: "p" },
      { path: "hooks/task-brief-nudge.sh", sha256: "t" },
    ],
  });
  const RETIRED = [
    ".claude/agents/code-reviewer.md",
    ".claude/agents/plan-checker.md",
    ".claude/hooks/task-brief-nudge.sh",
  ];

  it.each(RETIRED)("%s → no-sha → uninstall · update 회수 = backup+remove", (path) => {
    const rec = recorded(v150, path);
    expect(rec).toEqual({ state: "no-sha" });
    const disk = "whatever is on disk\n";
    expect(judge({ op: "remove", kind: "harness", rec, disk, next: null }).verdict).toBe(
      "backup+remove",
    );
  });

  it("대조군 — 지금도 배포하는 rules/git-policy.md 는 옛 sha 그대로 sha", () => {
    expect(recorded(v150, GIT_POLICY)).toEqual({ state: "sha", sha256: "g" });
  });

  it("claude 가 없거나 · 설치자가 뺐거나 · 옛 스캔 기록이 없으면 은퇴 경로도 기록 없음(지우지 않는다)", () => {
    const codex = log({ ...v150, spec: { tracks: ["tooling"], cli: ["codex"] }, templates: {} });
    expect(recorded(codex, ".claude/agents/code-reviewer.md")).toEqual({ state: "none" });
    const excluded = log({ ...v150, excluded: ["baseline:agents/code-reviewer"] });
    expect(recorded(excluded, ".claude/agents/code-reviewer.md")).toEqual({ state: "none" });
    expect(recorded(v150, ".claude/rules/code-style.md")).toEqual({ state: "none" }); // policyFiles 에 없다
  });

  it("writer 가 이어받은 은퇴 항목도 no-sha — 옛 스캔 sha 로 백업 없이 지우지 않는다", () => {
    const writer = log({ ...v150, records: "writer" });
    expect(recorded(writer, ".claude/agents/code-reviewer.md")).toEqual({ state: "no-sha" });
  });

  it("같은 이름이 다시 배포되면 은퇴가 아니다 — 대상으로 읽는다", () => {
    const again = recorded(v150, ".claude/agents/code-reviewer.md", { isTarget: () => true });
    expect(again).toEqual({ state: "sha", sha256: "c" });
  });

  it("은퇴 에이전트 id 는 은퇴 경로에서 나오고, 대안 문구 목록과 같은 집합이다", () => {
    expect([...RETIRED_AGENT_IDS].sort()).toEqual(RETIRED_AGENTS.map((a) => a.id).sort());
  });
});
