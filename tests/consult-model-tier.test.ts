import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

/**
 * consult advisor 래퍼의 **모델 선택** 규약.
 *
 * WHY: 래퍼가 모델을 버전 문자열로 박아 두면 CLI 가 그 버전을 은퇴시키는 날 스킬 전체가
 * 죽는다 — agy 는 모르는 모델을 `invalid model selection` (exit 1) 으로 즉사시킨다. 그래서
 * 기본값은 **버전이 아니라 티어(family)** 이고, 실제 모델은 호출 시점에 `agy models` 에서
 * 고른다. codex 쪽은 반대 방향의 같은 원칙 — `-m` 을 아예 안 붙여 CLI 자신의 기본값을 쓴다.
 *
 * 이 테스트가 지키는 것은 "모델 이름이 소스에 상수로 굳지 않는다" + "티어를 요청했는데 다른
 * 가족이 대신 답하지 않는다" 두 가지다. 후자가 없으면 잘못된 모델의 답이 맞는 답처럼 보인다.
 *
 * 2026-08-02 복원(스킬 복원 사이클 AC4): ADR-060 이 삭제한 게이트를 399e225 에서 복원했다.
 * gemini-consult + codex-consult 가 **external-model-consult 한 스킬로 통합**되므로 래퍼 2종의
 * 경로만 통합 스킬 아래로 재조준했다 — 단언은 원본 그대로다. 아래 "번들 스킬 래퍼" 절은 원래부터
 * 훑기(글롭)라 통합의 영향을 받지 않는다.
 */
const ROOT = resolve(__dirname, "..");
const CONSULT_SCRIPTS = join(ROOT, "templates/skills/external-model-consult/scripts");
const GEMINI = join(CONSULT_SCRIPTS, "gemini-ask.sh");
const CODEX = join(CONSULT_SCRIPTS, "codex-ask.sh");

/**
 * 실측 `agy models` 출력(2026-07-26) + **일부러 순서를 어긋낸 한 줄**
 * (`gemini-3.2-pro-high` 를 3.1 뒤에 둔다). agy 는 관측상 가족별 최신순으로 나열하지만
 * 그 순서에 기대면 나열 순서가 바뀌는 날 조용히 낡은 모델을 고른다 — "첫 매치" 구현을
 * 이 한 줄이 떨어뜨린다.
 */
const STUB_MODELS = [
  "gemini-3.6-flash-high",
  "gemini-3.6-flash-medium",
  "gemini-3.6-flash-low",
  "gemini-3.5-flash-high",
  "gemini-3.1-pro-high",
  "gemini-3.2-pro-high",
  "gemini-3.1-pro-low",
  "claude-sonnet-4-6",
  "claude-opus-4-6-thinking",
  "gpt-oss-120b-medium",
];

/**
 * 실측 `agy models` 출력(2026-11-30) — Google 이 가족 이름을 버전 번호(pro · flash)에서 원소 이름
 * (neon · hydrogen · carbon · argon)으로 바꿨다. 탭 뒤 표시 이름까지 실제 모양 그대로 둔다 — 래퍼가
 * 그 꼬리를 슬러그로 착각하면 안 된다. `gemini-pro-orchestrator-neon` 은 버전 없는 라우팅 슬러그라
 * neon 가족으로 잡히면 안 된다.
 */
const STUB_MODELS_2026_11 = [
  "gemini-4-neon-high\tGemini 4 Neon (High)",
  "gemini-4-neon-xhigh\tGemini 4 Neon (XHigh)",
  "gemini-4-neon-medium\tGemini 4 Neon (Medium)",
  "gemini-4-neon-low\tGemini 4 Neon (Low)",
  "gemini-4-carbon-high\tGemini 4 Carbon (High)",
  "gemini-4-hydrogen-xhigh\tGemini 4 Hydrogen (XHigh)",
  "gemini-4-hydrogen-low\tGemini 4 Hydrogen (Low)",
  "gemini-pro-orchestrator-neon\tOrchestrator (Neon)",
  "gemini-3.8-flash-high\tGemini 3.8 Flash (High)",
  "claude-opus-5-5-high\tClaude Opus 5.5 (High)",
  "gpt-oss-120b-medium\tGPT-OSS 120B (Medium)",
];

let dir = "";
let logPath = "";

/**
 * 스텁 CLI. 래퍼가 `env -i` 로 환경을 털어내므로 로그 경로를 **파일에 구워 넣는다** —
 * 환경변수로 넘기면 allowlist 에 걸려 스텁이 아무것도 못 남긴다.
 */
function writeStub(name: string, body: string): string {
  const p = join(dir, name);
  writeFileSync(p, `#!/usr/bin/env bash\nLOG="${logPath}"\n${body}`);
  chmodSync(p, 0o755);
  return p;
}

function agyStub(models: readonly string[] = STUB_MODELS): string {
  return writeStub(
    "agy",
    `if [ "\${1:-}" = "models" ]; then
  printf '%b\\n' ${models.map((m) => `'${m}'`).join(" ")}
  exit 0
fi
printf '%s\\n' "$@" > "$LOG"
echo "stub reply"
`,
  );
}

function codexStub(): string {
  return writeStub(
    "codex",
    `printf '%s\\n' "$@" > "$LOG"
prev=""
for a in "$@"; do
  if [ "$prev" = "-o" ]; then printf 'stub reply\\n' > "$a"; fi
  prev="$a"
done
echo "progress noise"
`,
  );
}

/** spawnSync: 성공 경로의 stderr 도 봐야 한다 — 해석된 모델이 거기로 나간다. */
function run(
  script: string,
  args: string[],
  env: Record<string, string>,
): { code: number; err: string } {
  const r = spawnSync("bash", [script, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, ...env },
  });
  return { code: r.status ?? -1, err: r.stderr ?? "" };
}

/**
 * 스텁이 실제로 받은 argv (한 줄에 한 인자).
 *
 * 로그 부재를 **단언으로** 드러낸다 — 파일이 없으면 래퍼가 CLI 를 아예 안 부른 것이고,
 * 그건 실패다. 빈 배열로 눙치면 `not.toContain("-m")` 류가 거짓 통과한다(래퍼가 아무것도
 * 안 해도 통과). readFileSync 의 ENOENT 로 죽는 것보다 실패 사유가 읽힌다.
 */
function sentArgs(): string[] {
  expect(existsSync(logPath), "스텁 CLI 가 호출되지 않았다 — 래퍼가 CLI 를 실행하지 않았다").toBe(
    true,
  );
  return readFileSync(logPath, "utf8").trimEnd().split("\n");
}

function modelOf(args: string[]): string | undefined {
  return args.find((a) => a.startsWith("--model="))?.slice("--model=".length);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "consult-tier-"));
  logPath = join(dir, "argv.log");
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("external-model-consult — 래퍼 2종이 통합 스킬 아래에 실재한다", () => {
  it.each([
    ["gemini-ask.sh", GEMINI],
    ["codex-ask.sh", CODEX],
  ])("%s", (name, path) => {
    expect(
      existsSync(path),
      `${name} 이 통합 스킬(templates/skills/external-model-consult/scripts/) 아래에 없다 — ` +
        "래퍼가 없으면 아래 티어 규약 전부가 검증 대상 자체를 잃는다",
    ).toBe(true);
  });
});

describe("gemini-ask.sh — 티어로 고르고, 모델은 agy models 에서 derive 한다", () => {
  it("기본(auto)은 가장 새 Gemini 줄에서 agy 가 먼저 나열한 가족 — 그 가족의 가장 높은 effort (2026-11-30 → neon xhigh)", () => {
    const r = run(GEMINI, ["hello"], {
      AGY_BIN: agyStub(STUB_MODELS_2026_11),
      GEMINI_CONSULT_TIER: "",
    });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-4-neon-xhigh");
    expect(r.err).toContain("auto → newest Gemini family 'neon'");
  });

  it("auto 는 이름이 바뀌어도 따라간다 — 새 줄(5)이 나오면 코드 수정 없이 그 가족으로, flash 는 제외", () => {
    const renamed = [
      "gemini-6-flash-high\tGemini 6 Flash (High)",
      ...STUB_MODELS_2026_11,
      "gemini-5-xenon-high\tGemini 5 Xenon (High)",
      "gemini-5-xenon-low\tGemini 5 Xenon (Low)",
    ];
    const r = run(GEMINI, ["hello"], { AGY_BIN: agyStub(renamed), GEMINI_CONSULT_TIER: "" });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-5-xenon-high");
  });

  it("auto 는 옛 이름 목록(pro · flash)에서도 flash 를 건너뛰고 pro 의 최신 버전을 고른다", () => {
    const r = run(GEMINI, ["hello"], { AGY_BIN: agyStub(), GEMINI_CONSULT_TIER: "" });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-3.2-pro-high");
  });

  it("GEMINI_CONSULT_TIER 로 기본 가족을 고정할 수 있다", () => {
    const r = run(GEMINI, ["hello"], {
      AGY_BIN: agyStub(STUB_MODELS_2026_11),
      GEMINI_CONSULT_TIER: "hydrogen",
    });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-4-hydrogen-xhigh");
  });

  it("가족 이름은 상수 목록이 아니다 — agy 가 주는 가족이면 -t 로 고른다 (hydrogen · carbon)", () => {
    const h = run(GEMINI, ["-t", "hydrogen", "hello"], { AGY_BIN: agyStub(STUB_MODELS_2026_11) });
    expect(h.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-4-hydrogen-xhigh");
    const c = run(GEMINI, ["-t", "carbon", "hello"], { AGY_BIN: agyStub(STUB_MODELS_2026_11) });
    expect(c.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-4-carbon-high");
  });

  it("-e 는 가족 안의 effort 를 고른다 — 없는 effort 는 exit 3, 모르는 값은 exit 2", () => {
    const ok = run(GEMINI, ["-t", "hydrogen", "-e", "low", "hello"], {
      AGY_BIN: agyStub(STUB_MODELS_2026_11),
    });
    expect(ok.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-4-hydrogen-low");
    expect(ok.err).toContain("tier 'hydrogen' (low) → model 'gemini-4-hydrogen-low'");
    const missing = run(GEMINI, ["-t", "carbon", "-e", "low", "hello"], {
      AGY_BIN: agyStub(STUB_MODELS_2026_11),
    });
    expect(missing.code).toBe(3);
    const bad = run(GEMINI, ["-e", "ultra", "hello"], { AGY_BIN: agyStub(STUB_MODELS_2026_11) });
    expect(bad.code).toBe(2);
    expect(bad.err).toContain("unknown effort");
  });

  it("버전 없는 라우팅 슬러그(gemini-pro-orchestrator-neon)는 가족 모델로 잡지 않는다", () => {
    const onlyRouter = ["gemini-pro-orchestrator-neon\tOrchestrator (Neon)"];
    const r = run(GEMINI, ["-t", "neon", "hello"], { AGY_BIN: agyStub(onlyRouter) });
    expect(r.code).toBe(3);
  });

  it("옛 이름 pro 도 agy 가 주면 그대로 된다 — 가족 안에서 **버전이 가장 높은** 것 (나열 순서가 아니라)", () => {
    const r = run(GEMINI, ["-t", "pro", "hello"], { AGY_BIN: agyStub() });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("gemini-3.2-pro-high");
  });

  it("flash 는 거부한다 — 외부 왕복은 판단용이다 (사용자 결정 2026-07-26)", () => {
    // 이 스킬이 존재하는 이유가 곧 정책의 근거다: 외부 왕복을 감수하는 건 **판단**이 필요할
    // 때뿐이고(번역투 아닌 한국어·서로 무너지지 않는 페르소나·내가 놓친 지적), 그런 호출에서
    // 싼 티어는 정확히 사러 온 것을 깎는다. 다시 돌려야 하는 왕복이 제대로 한 왕복보다 비싸다.
    // 삭제가 아니라 **거부**로 두는 이유: 지우기만 하면 누가 flash 를 되살려도 아무도 안 막는다.
    const r = run(GEMINI, ["-t", "flash", "hello"], { AGY_BIN: agyStub() });
    expect(r.code).toBe(2);
    expect(r.err).toContain("refused");
  });

  it("-t claude 는 agy 가 주는 Claude 모델로 간다 (Gemini quota 와 별도 풀)", () => {
    const r = run(GEMINI, ["-t", "claude", "hello"], { AGY_BIN: agyStub() });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("claude-opus-4-6-thinking");
  });

  it("-m 은 티어 해석을 건너뛰고 그대로 넘긴다 (agy settings 의 custom model 경로)", () => {
    const r = run(GEMINI, ["-m", "some-custom-model", "hello"], { AGY_BIN: agyStub() });
    expect(r.code).toBe(0);
    expect(modelOf(sentArgs())).toBe("some-custom-model");
  });

  it("agy 가 안 주는 가족은 exit 3 + 가진 목록 — 조용히 기본 티어로 떨어지지 않는다", () => {
    const r = run(GEMINI, ["-t", "turbo", "hello"], { AGY_BIN: agyStub() });
    expect(r.code).toBe(3);
    expect(r.err).toContain("no 'turbo' model");
    expect(r.err).toContain("gemini-3.1-pro-high");
  });

  it("티어는 정규식에 들어가므로 소문자 낱말만 받는다 — 그 밖은 exit 2", () => {
    const r = run(GEMINI, ["-t", "neon|claude", "hello"], { AGY_BIN: agyStub() });
    expect(r.code).toBe(2);
    expect(r.err).toContain("unknown tier");
  });

  it("요청한 티어가 목록에 없으면 exit 3 + 가진 목록 노출 — 다른 가족으로 대체 금지", () => {
    // 대체하면 "Claude 의견을 받았다" 고 믿는데 실제로는 Gemini 가 답한 상태가 된다.
    const geminiOnly = STUB_MODELS.filter((m) => m.startsWith("gemini-"));
    const r = run(GEMINI, ["-t", "claude", "hello"], { AGY_BIN: agyStub(geminiOnly) });
    expect(r.code).toBe(3);
    expect(r.err).toContain("no 'claude' model");
    expect(r.err).toContain("gemini-3.6-flash-high"); // 무엇이 있었는지 보여준다
  });

  it("어떤 모델이 답했는지 stderr 로 알린다 — 해석 결과가 안 보이면 버전 비의존이 검증 불가다", () => {
    // 버전을 안 박는 대신 매 호출 해석하므로, **무엇으로 해석됐는지**가 보여야 한다.
    // 안 보이면 낡은 모델로 조용히 떨어져도 알 길이 없다.
    const r = run(GEMINI, ["-t", "pro", "hello"], { AGY_BIN: agyStub() });
    expect(r.err).toContain("tier 'pro' → model 'gemini-3.2-pro-high'");
  });

  it("flag 순서 유지: --model 은 -p 앞, 프롬프트는 -p 바로 뒤 (사이에 끼면 agy 가 프롬프트를 무시)", () => {
    run(GEMINI, ["-t", "pro", "hello"], { AGY_BIN: agyStub() });
    expect(sentArgs()).toEqual(["--model=gemini-3.2-pro-high", "-p", "hello"]);
  });
});

describe("codex-ask.sh — 기본은 codex 자신의 모델", () => {
  it("-m 없이 부르면 codex 에 -m 을 넘기지 않는다 (사용자 config 의 기본 모델을 그대로 탄다)", () => {
    const r = run(CODEX, ["hello"], { CODEX_BIN: codexStub() });
    expect(r.code).toBe(0);
    expect(sentArgs()).not.toContain("-m");
  });

  it("-m 을 명시하면 그때만 넘긴다", () => {
    const r = run(CODEX, ["-m", "some-model", "hello"], { CODEX_BIN: codexStub() });
    expect(r.code).toBe(0);
    const args = sentArgs();
    expect(args).toContain("-m");
    expect(args[args.indexOf("-m") + 1]).toBe("some-model");
  });
});

/**
 * 열거하지 말고 훑는다 — 새 advisor 래퍼가 생겨도 이 게이트를 고칠 필요가 없어야 한다
 * (recurrence-prevention 스킬 Step 3a "Write the gate as a sweep, not a list").
 */
describe("번들 스킬 래퍼는 모델 이름을 상수로 굳히지 않는다", () => {
  const scripts = readdirSync(join(ROOT, "templates/skills"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => {
      const scriptDir = join(ROOT, "templates/skills", d.name, "scripts");
      try {
        return readdirSync(scriptDir)
          .filter((f) => f.endsWith(".sh"))
          .map((f) => join(scriptDir, f));
      } catch {
        return [];
      }
    });

  it("훑을 대상이 실제로 잡힌다 — 0건이면 이 게이트는 아무것도 안 보는 것이다", () => {
    expect(scripts.length).toBeGreaterThan(0);
  });

  it.each(
    scripts.map((p) => [basename(p), p] as const),
  )("%s 의 MODEL 기본값은 비어 있다 (버전은 CLI 에서 derive)", (_name, path) => {
    const m = readFileSync(path, "utf8").match(/^MODEL="\$\{[A-Z_]+:-(.*)\}"/m);
    if (!m) return; // 모델 개념이 없는 스크립트는 해당 없음
    expect(
      m[1],
      `모델 기본값에 '${m[1]}' 이 박혀 있다. CLI 가 그 모델을 은퇴시키면 래퍼 전체가 ` +
        "죽는다 — 티어 키워드로 두고 실제 모델은 호출 시점에 CLI 목록에서 고를 것.",
    ).toBe("");
  });

  /**
   * 래퍼에 flag 를 늘려놓고 SKILL.md 에 안 적으면 그 경로는 아무도 못 쓴다.
   *
   * **2026-08-30 재판정(#363/#364 와 같은 묶음, #362): 남긴다.** 이 파일에서 유일하게 문서를
   * 읽는 블록이라 재판정 대상이었지만, 읽는 것은 **문장의 뜻이 아니라 코드에서 derive 한 flag
   * 집합**이다. 기대값을 사람이 적지 않고 `getopts` 문자열에서 뽑으므로, 문서를 같은 뜻으로 다시
   * 써도 통과하고(정당한 개정을 막지 않는다) 래퍼에 flag 가 늘면 반드시 문다. 뜻을 무는 검사가
   * 양쪽으로 틀리는 것과 성격이 다르다 — `change-management.md` §자산은 자기 변경 요청 없이
   * 건드리지 않는다 가 금지하는 형태가 아니다.
   *
   * 재판정 중에 **조용한 통과 구멍**을 하나 닫았다: 정규식이 안 맞으면 `return` 으로 빠져나가
   * 단언 0건으로 초록이었다. 래퍼가 `getopts` 표기를 바꾸면 이 게이트가 통째로 장식이 되는데
   * 화면에는 ✓ 만 보인다. 이제 spec 추출 실패 자체를 실패로 판정한다.
   */
  it.each(
    scripts.map((p) => [basename(p), p] as const),
  )("%s 의 getopts flag 는 전부 같은 스킬의 SKILL.md 에 적혀 있다", (_name, path) => {
    const src = readFileSync(path, "utf8");
    // 옵션을 안 받는 스크립트(`detect-project.sh` 등)는 해당 없음 — 여기서 빠진다.
    if (!/\bgetopts\b/.test(src)) return;
    const spec = src.match(/while\s+getopts\s+"([^"]+)"/)?.[1];
    // getopts 는 쓰는데 spec 추출이 실패했다 = 표기가 바뀌었다. 예전엔 여기서 조용히
    // 빠져나가 **단언 0건으로 초록**이었다 — 게이트가 통째로 장식이 되는데 화면엔 ✓ 만 보인다.
    expect(
      spec,
      `${_name}: getopts 를 쓰는데 spec 을 못 뽑았다 — 이 블록이 단언 0건으로 통과한다. 추출을 고쳐라.`,
    ).toBeDefined();
    const doc = readFileSync(resolve(path, "../../SKILL.md"), "utf8");
    for (const letter of (spec as string).replace(/:/g, "")) {
      expect(doc, `-${letter} 가 문서에 없다 — 래퍼에만 있는 옵션은 없는 것과 같다`).toContain(
        `-${letter} `,
      );
    }
  });
});

/**
 * #411 — 래퍼의 이식형 timeout 이 1초 간격으로 폴링해서, CLI 가 즉시 끝나도 호출마다 최대
 * 1초를 놀았다. 전체 스위트가 붐비면 케이스당 ~1.3초가 vitest 기본 5초에 닿아 결함 없이 red 가
 * 났다(릴리즈 CI 관측 2회). 폴링을 200 ms 로 내렸다 — 아래 단언이 그 계약이다:
 * timeout 은 여전히 문다(초 단위 예산이 틱으로 환산돼도 exit 124).
 */
describe("래퍼 폴링 간격 (#411)", () => {
  it("timeout 은 여전히 문다 — 1초 예산에 3초 걸리는 CLI 는 exit 124", () => {
    writeStub(
      "agy",
      `if [ "\${1:-}" = "models" ]; then
  printf '%s\\n' ${STUB_MODELS.map((m) => `'${m}'`).join(" ")}
  exit 0
fi
sleep 3
echo "too late"
`,
    );
    const started = Date.now();
    // 기본 가족(neon)이 아니라 이 스텁이 주는 pro 를 고른다 — 이 테스트가 보는 것은 모델 선택이 아니라 timeout 이다.
    const r = run(GEMINI, ["-t", "pro", "hello"], {
      AGY_BIN: join(dir, "agy"),
      GEMINI_CONSULT_TIMEOUT: "1",
    });
    const elapsed = Date.now() - started;
    expect(r.code).toBe(124);
    expect(r.err).toMatch(/killed after 1s/);
    // 예산 1초 + SIGTERM 뒤 유예 2초 안에 돌아와야 한다 — 3초를 다 기다렸다면 kill 이 안 먹은 것.
    expect(elapsed).toBeLessThan(4500);
  }, 10_000);
});
