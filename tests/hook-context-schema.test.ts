import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

/**
 * 훅 stdout 이 **모델에 도달하는 스키마**인지 검사한다 (v26.137.0).
 *
 * 왜 게이트인가: 조용히 버려지는 훅 출력은 실패해도 아무 증상이 없다. 실측으로 확인한 실패:
 * `session-start.sh` 가 `{"priority","message"}` 를 뱉었는데 CLI 가 읽는 필드가 아니라
 * **유효 JSON 인 채로 폐기**됐다 — hook attachment 40건 중 모델이 보는 `content` 가 채워진 것은
 * 1건뿐이었고, 그 1건조차 `git pull` 출력이 앞에 붙어 JSON 이 **깨진** 덕분이었다. 즉 고아 프로세스
 * 경고도 SPEC 앵커도 한 번도 의도대로 도달한 적이 없다. 프로즈로는 이걸 못 잡는다 — 훅이 "돌긴
 * 도는데" 화면에 아무 흔적이 없기 때문이다.
 *
 * 대상은 **`templates/settings.json` 의 배선에서 derive** 한다. 훅 이름을 여기 적으면 그게 곧
 * 두 번째 하드코딩 사본이 되고, 새로 배선된 훅이 검사를 빠져나간다 (no-false-ship "열거 말고 훑어라").
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

interface Settings {
  hooks?: Record<string, Array<{ hooks?: Array<{ command?: string }> }>>;
}

/** 배선에서 `.claude/hooks/<name>.sh` 를 뽑는다. 스킬 사이드카 훅은 이 검사 대상이 아니다. */
function wiredHooks(event: string): string[] {
  const settings = JSON.parse(
    readFileSync(join(ROOT, "templates/settings.json"), "utf8"),
  ) as Settings;
  const out: string[] = [];
  for (const group of settings.hooks?.[event] ?? []) {
    for (const h of group.hooks ?? []) {
      const m = /\.claude\/hooks\/([\w.-]+\.sh)/.exec(h.command ?? "");
      if (m?.[1]) out.push(m[1]);
    }
  }
  return out;
}

const SESSION_START = wiredHooks("SessionStart");

describe("SessionStart 훅의 출력 스키마", () => {
  let dir = "";

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "harness-hook-schema-"));
    // git 스텁 — ⓐ 네트워크/부작용 차단 ⓑ **stdout 오염을 일부러 만든다.** 실제 사고가
    // `git pull` 의 "Already up to date." 가 JSON 앞에 붙어 벌어졌으므로, 그 조건에서도
    // 계약이 지켜지는지 보는 것이 이 테스트의 핵심이다.
    const stub = join(dir, "git");
    writeFileSync(
      stub,
      '#!/bin/sh\ncase "$1" in\n  rev-parse) echo "main" ;;\n  pull) echo "Already up to date." ;;\n  *) : ;;\nesac\n',
      "utf8",
    );
    chmodSync(stub, 0o755);
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("검사 대상이 배선에서 실제로 뽑힌다 (0건이면 게이트가 죽은 것)", () => {
    expect(SESSION_START.length).toBeGreaterThan(0);
  });

  // 설치자에게 나가는 **배포판**을 돈다 — 계약을 지켜야 하는 것은 우리가 파는 사본이다.
  // 바이트 동일성은 일부러 요구하지 않는다: 이 리포의 사건 기록은 `.claude/` 사본에만 두고
  // 배포판에는 원칙만 남기는 것이 기존 규칙(`templates-distribution-hygiene`)이다.
  const copies = SESSION_START.map((name) => ({ name, dirLabel: "templates" as const }));

  it.each(copies)("$dirLabel/hooks/$name 의 stdout 이 CLI 가 읽는 스키마다", ({
    name,
    dirLabel,
  }) => {
    const stdout = execFileSync("bash", [join(ROOT, dirLabel, "hooks", name)], {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ""}` },
      timeout: 10_000,
    });

    let parsed: unknown;
    expect(
      () => {
        parsed = JSON.parse(stdout);
      },
      `${name} 의 stdout 이 유효 JSON 이 아니다. 앞에 다른 명령의 출력이 섞였을 가능성이 크다 — 실제로 그렇게 깨진 적이 있다:\n${stdout.slice(0, 200)}`,
    ).not.toThrow();

    const hs = (parsed as { hookSpecificOutput?: Record<string, unknown> }).hookSpecificOutput;
    expect(
      hs,
      `${name} 이 \`hookSpecificOutput\` 없이 출력했다. CLI 가 모르는 필드는 **유효 JSON 이어도 조용히 버려진다** — ` +
        "훅은 도는데 모델은 아무것도 못 본다. 실제로 그 상태로 출하됐었다.",
    ).toBeDefined();
    expect(hs?.hookEventName).toBe("SessionStart");
    expect(
      typeof hs?.additionalContext === "string" && (hs.additionalContext as string).length > 0,
      `${name} 의 additionalContext 가 비어 있다 — 도달은 하지만 전달할 내용이 없다.`,
    ).toBe(true);
  });
});

/**
 * git 이 아니거나 첫 커밋 전인 프로젝트에서 브랜치를 오표시하는 회귀를 막는다 (#580).
 *
 * git 을 스텁하지 않고 **실제 git** 을 실제 임시 디렉터리에서 돌린다 — 이슈의 재현이 그
 * 형태이고, 스텁은 `rev-parse`/`symbolic-ref` 의 실제 실패 모드(첫 커밋 전에도 성공하는가)를
 * 가려 버린다.
 */
describe("session-start.sh 의 브랜치 표시 (#580)", () => {
  const HOOK = join(
    resolve(dirname(fileURLToPath(import.meta.url)), ".."),
    "templates/hooks/session-start.sh",
  );
  let dir = "";

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "harness-branch-display-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  // 러너에는 git 신원이 없다(`Author identity unknown` — v26.162.0 릴리즈 CI 가 여기서 red). 커밋에 신원을 싣는다
  function commit(cwd: string, message: string): void {
    execFileSync(
      "git",
      [
        "-c",
        "user.name=test",
        "-c",
        "user.email=test@example.com",
        "commit",
        "-q",
        "--allow-empty",
        "-m",
        message,
      ],
      { cwd },
    );
  }

  function branchOf(cwd: string): string {
    const stdout = execFileSync("bash", [HOOK], { cwd, encoding: "utf8", timeout: 10_000 });
    const ctx = (JSON.parse(stdout) as { hookSpecificOutput: { additionalContext: string } })
      .hookSpecificOutput.additionalContext;
    return /Branch: ([^.]*)\./.exec(ctx)?.[1] ?? "";
  }

  it("git 이 아닌 디렉터리에서는 그렇다고 말한다 — 'detached' 를 쓰지 않는다", () => {
    expect(branchOf(dir)).toBe("not a git repo");
  });

  it("git init 직후 첫 커밋 전에는 브랜치 이름을 말한다 — 'HEAD' 를 쓰지 않는다", () => {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    const branch = branchOf(dir);
    expect(branch).not.toBe("HEAD");
    expect(branch).not.toBe("detached");
    expect(branch.length).toBeGreaterThan(0);
  });

  it("커밋이 있으면 대조군대로 브랜치 이름을 말한다", () => {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    const before = branchOf(dir);
    commit(dir, "x");
    expect(branchOf(dir)).toBe(before);
  });

  it("진짜 detached HEAD(커밋을 체크아웃)에서는 'detached' 를 말한다", () => {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    commit(dir, "x");
    commit(dir, "y");
    execFileSync("git", ["checkout", "-q", "HEAD~1"], { cwd: dir });
    expect(branchOf(dir)).toBe("detached");
  });
});

describe("session-start.sh 의 북극성 안내 (#1067 — 사용자 결정 2026-12-21)", () => {
  const HOOK = join(
    resolve(dirname(fileURLToPath(import.meta.url)), ".."),
    "templates/hooks/session-start.sh",
  );
  let dir = "";

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "harness-north-star-note-"));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  function contextOf(cwd: string): string {
    const stdout = execFileSync("bash", [HOOK], { cwd, encoding: "utf8", timeout: 10_000 });
    return (JSON.parse(stdout) as { hookSpecificOutput: { additionalContext: string } })
      .hookSpecificOutput.additionalContext;
  }

  function put(rel: string): void {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), "# x\n");
  }

  it("SPEC 과 북극성이 다 있으면 SPEC 안내는 그대로 두고 북극성도 실제 경로로 안내한다", () => {
    put("docs/SPEC.md");
    put("docs/NORTH_STAR.md");
    const ctx = contextOf(dir);
    expect(ctx).toContain("read docs/SPEC.md first");
    expect(ctx).toContain("read docs/NORTH_STAR.md too");
  });

  it("SPEC 이 없어도 북극성이 있으면 안내한다 — 루트에 둔 북극성은 루트 경로로", () => {
    put("NORTH_STAR.md");
    const ctx = contextOf(dir);
    expect(ctx).toContain("No SPEC found.");
    expect(ctx).toContain("read NORTH_STAR.md too");
  });

  it("북극성 문서가 없으면 북극성을 말하지 않는다 — 없는 파일을 읽게 하지 않는다", () => {
    put("docs/SPEC.md");
    expect(contextOf(dir)).not.toMatch(/north star/i);
  });
});
