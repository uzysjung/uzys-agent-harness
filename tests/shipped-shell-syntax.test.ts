import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { listFilesRecursive } from "../src/fs-ops.js";

/**
 * 배포물의 **셸 건전성** 게이트 (#327).
 *
 * WHY: `# WRITE` 주석을 줄이음(`\`) 뒤에 붙여 **배포될 `gh` 명령을 깨뜨렸다**. 붙여넣으면
 *   마일스톤이 `due_on` 없이 만들어지고 다음 줄이 `-f: command not found` 로 죽는다. 그때
 *   `npm run ci` 는 100 files / 1,501 tests 전부 초록이었다 — **아무 게이트도 안 물었다.**
 *   같은 사이클의 결함 6건이 전부 독립 리뷰어에게만 잡혔고 자기검증은 0건이었다.
 *
 * **검사가 둘이고, 범위가 서로 다른 이유**:
 *   ① `bash -n` = 문법 오류(따옴표 불균형 · `if`/`fi` 누락). **셸로 표시된 것만** 대상이다 —
 *      python 펜스를 bash 로 파싱하면 전부 red 가 된다.
 *   ② 줄이음 위생 = 줄 끝 `\` 뒤에 공백/주석이 오는 것. bash 는 이것을 "공백 한 칸짜리 인자 +
 *      주석"으로 **문법상 합법**하게 읽어 ①이 **exit 0 으로 통과시킨다**(실측). 사고가 정확히 이
 *      형태였으므로 ②가 없으면 이 게이트는 장식이다. ②는 파서가 필요 없으므로 **언어 표시와
 *      무관하게 모든 코드펜스**에 건다 — 게이트 범위가 *작성자가 붙인 라벨*에 걸려 있으면
 *      라벨을 빠뜨린 사람이 곧 실수한 사람이라 사고 원형이 그대로 빠져나간다.
 *
 * 대상은 **글롭으로 모은다**(열거 금지 — 열거는 두 번째 하드코딩 사본이 되어 썩는다):
 * `templates/**` 의 셸 스크립트 전부 + 마크다운 코드펜스 전부. 파일이 늘면 게이트를 고치지
 * 않아도 따라온다.
 *
 * **알려진 한계**(정직하게 — 이 줄들이 없으면 다음 사람이 덮인다고 오해한다):
 *   - `bash -n` 은 **문법**만 본다. 명령이 옳은 일을 하는지, 플래그가 실재하는지는 못 본다.
 *   - 플레이스홀더 치환은 `<a>` 처럼 **공백 없이 짝이 맞는 꺾쇠**를 한 토큰으로 만든다. 그 구간
 *     안에 있던 진짜 문법 파손은 함께 삼켜진다. 더 좁히면 실제
 *     플레이스홀더 오탐이 부활해 여기서 멈췄다.
 *   - 줄이음 검사는 줄 단위라 **리터럴 본문**이 `\` + 공백으로 끝나면 오탐한다 — 인용
 *     heredoc(`<<'EOF'`) 안, 또는 ```text 펜스의 LaTeX 줄바꿈(`\\  `) 같은 것. 코퍼스엔 없다.
 *     red 를 만나면 게이트 파손이 아니라 이 한계다.
 *   - 다른 펜스 **안에 중첩된** 펜스는 마크다운 리터럴 예시로 보고 세지 않는다(CommonMark).
 *     실제로 1건 있다(`skills/eval-harness/SKILL.md` 의 4-백틱 블록 안 `bash`) — 그 명령은
 *     `bash -n` 밖이다. 줄이음은 바깥 펜스 본문으로 계속 검사된다.
 *   - 개발 사본(`.claude/`)은 대상이 아니다. 대상은 **게시되는 것**이고, 그 목록은
 *     `package.json` 의 `files` 가 정한다 — `templates/` 글롭 + 거기에 **개별 지정된 `.sh`**
 *     (`templates/` 밖에 있어 글롭에 안 걸린다. 열거하지 않고 `files` 에서 derive 한다).
 *   - 그래도 `.sh` 파일과 마크다운 코드펜스만 본다. 배포되는 셸이 그 밖에도 있다 —
 *     `github-workflows/*.yml` 의 `run:` 스텝(실측 12줄)과 `settings.json` 의 훅 `"command"`(4건).
 *     전부 한 줄짜리 호출이라 위험은 낮지만 게이트 밖이다.
 *   - `bash -n` 은 **로컬 bash 버전**을 따른다(macOS 기본은 3.2). bash 4+ 전용 문법은 Linux 에서
 *     통과하고 macOS 에서 red 다. 릴리즈 CI 가 ubuntu + macos 양쪽을 돌아 태그 시점에 갈린다.
 */

const REPO_ROOT = resolve(__dirname, "..");
const TEMPLATES = join(REPO_ROOT, "templates");

/**
 * `package.json` 의 `files` 가 **개별 지정한 `.sh`**. `templates/` 밖에 있어 글롭이 못 잡는다 —
 * 실제로 `scripts/prune-ecc.sh` 하나가 게시되는데 게이트 밖이었다(독립 리뷰가 잡았다).
 * 열거하지 않고 `files` 에서 derive 하므로 게시 계약이 바뀌면 게이트가 따라온다.
 */
const SHIPPED_SH_OUTSIDE_TEMPLATES: readonly string[] = (
  (JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")).files ?? []) as string[]
).filter((f) => f.endsWith(".sh"));

/**
 * `bash -n` 으로 검사할 언어 표시. **`bash -n` 이 실제로 파싱할 수 있는 것만** 넣는다 —
 * 예컨대 `zsh` 는 `for f (a b) echo $f` 처럼 bash 가 거부하는 문법이 정상이라, 넣으면
 * 쓰는 데도 없이 오탐 경로만 생긴다.
 */
const SHELL_LANGS = new Set(["bash", "sh", "shell"]);

/**
 * `<이름>` 같은 **문서 플레이스홀더**는 bash 문법이 아니다 — 치환하지 않으면 정상 스니펫이
 * 전부 오탐된다(첫 검사기가 `<N>` 을 문법 오류로 잡아 폐기됐다).
 *
 * 셸 메타문자를 제외해 `<<'EOF'` · `<(cmd)` · `[[ "$a" < "$b" ]]` 를 건드리지 않고,
 * **꺾쇠 안쪽 양끝의 공백을 금지**해 `cat < in.txt >` 같은 리다이렉션 쌍을 삼키지 않는다
 * (`<한 줄>` 처럼 *가운데* 공백이 든 실제 플레이스홀더는 그대로 잡힌다).
 * 치환어에 줄바꿈이 없어 **행 번호가 보존된다** — 오류 위치를 원문 좌표로 되돌릴 수 있다.
 */
const DOC_PLACEHOLDER = /<(?![ \t])[^<>\n(){}$&|;"'`\\]+(?<![ \t])>/g;

/** 줄 끝 `\` 뒤에 공백(그리고 주석)이 오면 이음이 끊긴다. `\` 가 줄의 마지막이어야 한다. */
const DANGLING_CONTINUATION = /\\[ \t]+(#.*)?$/;

/** 여는 펜스: 들여쓰기 + ``` 또는 ~~~ 3개 이상 + info string. */
const FENCE_OPEN = /^([ \t]*)(`{3,}|~{3,})[ \t]*(.*)$/;

type Kind = "script" | "fence";

interface Snippet {
  /** `templates/...` 상대 경로. 실패 메시지가 클릭 가능해야 한다. */
  readonly file: string;
  readonly kind: Kind;
  /** 원문에서 이 스니펫의 첫 줄이 몇 번째 줄인가 (1-based). */
  readonly startLine: number;
  /** 셸로 표시된 펜스인가. `bash -n` 대상 여부를 가른다. 스크립트는 항상 true. */
  readonly isShell: boolean;
  readonly source: string;
}

interface Scan {
  readonly fences: Snippet[];
  /**
   * 닫히지 않은 펜스. **조용히 버리면 그 뒤의 스니펫까지 통째로 사라진다** — 닫는 걸 깜빡한
   * ```text 하나가 뒤따르는 정상 `bash` 펜스를 본문으로 흡수해 게이트를 초록으로 만든다.
   * 그래서 버리지 않고 모아 실패로 낸다.
   */
  readonly unclosed: string[];
}

/**
 * 코드펜스를 **줄 단위 상태머신**으로 모은다. 정규식 한 방으로 뽑으면 중첩 펜스(4-백틱 안의
 * 3-백틱)와 `~~~`·info string 을 틀리게 센다 — 커버리지가 그 오차만큼 새는 자리다.
 * 닫는 펜스 규칙(CommonMark): 여는 것과 **같은 문자 · 길이 이상 · info string 없음**.
 *
 * 줄 분해에 `\r?\n` 을 쓴다. `\n` 으로만 쪼개면 CRLF 파일의 모든 줄 끝에 `\r` 이 남아
 * 여는 펜스부터 매치되지 않고 **파일 전체가 게이트에서 조용히 사라진다**(실제로 그랬다).
 */
function scanFences(file: string, md: string): Scan {
  const fences: Snippet[] = [];
  const unclosed: string[] = [];
  const lines = md.split(/\r?\n/);
  let open: { indent: string; marker: string; lang: string; bodyStart: number } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (open === null) {
      const m = FENCE_OPEN.exec(line);
      if (m === null) continue;
      const marker = m[2] ?? "";
      const info = (m[3] ?? "").trim();
      // 백틱 펜스의 info string 에는 백틱이 올 수 없다(CommonMark) — 인라인 코드와의 구분.
      if (marker.startsWith("`") && info.includes("`")) continue;
      // `bash title="x"` 처럼 info 가 여러 토큰이면 **첫 토큰**이 언어다.
      const lang = (info.split(/[ \t]/)[0] ?? "").toLowerCase();
      open = { indent: m[1] ?? "", marker, lang, bodyStart: i + 1 };
      continue;
    }
    const fenceChar = open.marker.startsWith("`") ? "`" : "~";
    const closing = new RegExp(`^[ \\t]*${fenceChar}{${open.marker.length},}[ \\t]*$`);
    if (!closing.test(line)) continue;
    const indent = open.indent;
    fences.push({
      file,
      kind: "fence",
      startLine: open.bodyStart + 1,
      isShell: SHELL_LANGS.has(open.lang),
      source: lines
        .slice(open.bodyStart, i)
        .map((l) => (l.startsWith(indent) ? l.slice(indent.length) : l))
        .join("\n"),
    });
    open = null;
  }
  if (open !== null) unclosed.push(`${file}:${open.bodyStart}`);
  return { fences, unclosed };
}

/** 배포되는 `templates/` 의 셸 스크립트와 코드펜스를 모은다. 닫히지 않은 펜스는 따로 낸다. */
function collectSnippets(): { snippets: Snippet[]; unclosed: string[] } {
  const snippets: Snippet[] = [];
  const unclosed: string[] = [];
  for (const rel of listFilesRecursive(TEMPLATES)) {
    const abs = join(TEMPLATES, rel);
    if (rel.endsWith(".sh")) {
      snippets.push({
        file: `templates/${rel}`,
        kind: "script",
        startLine: 1,
        isShell: true,
        source: readFileSync(abs, "utf8"),
      });
      continue;
    }
    if (rel.endsWith(".md")) {
      const scan = scanFences(`templates/${rel}`, readFileSync(abs, "utf8"));
      snippets.push(...scan.fences);
      unclosed.push(...scan.unclosed);
    }
  }
  return { snippets, unclosed };
}

/**
 * 여러 스니펫을 **bash 프로세스 한 번**으로 검사한다. 스니펫마다 `spawnSync` 를 부르면 69회가 되고,
 * 전체 스위트 병렬 실행에서 개별 테스트 5초 제한을 넘나든다(실측 3.7~10초). **경계에서 흔들리는
 * 게이트는 아무도 안 본다** — 그래서 spawn 을 1회로 묶었다. 안쪽 `bash -n` 은 같은 프로세스의
 * fork 라 훨씬 싸다.
 *
 * 반환: 인덱스 → 오류 메시지. 통과한 것은 키가 없다.
 */
function bashSyntaxErrors(sources: readonly string[]): Map<number, string> {
  const out = new Map<number, string>();
  const dir = mkdtempSync(join(tmpdir(), "shipped-shell-"));
  try {
    const files = sources.map((src, i) => {
      const f = join(dir, `s${i}.sh`);
      writeFileSync(f, src);
      return f;
    });
    // 실패한 것만 `@@@<index>` 표식과 함께 stdout 으로 낸다.
    // 표식은 **여는 쪽 하나뿐**이어야 한다. `@@@i@@@` 처럼 양쪽에 두면 같은 표식으로 split 했을 때
    // 인덱스와 본문이 다른 블록으로 갈린다(실제로 그렇게 틀렸다).
    const loop =
      'i=0; for f in "$@"; do ' +
      'if ! err="$(bash -n "$f" 2>&1)"; then printf "@@@%s\\n%s\\n" "$i" "$err"; fi; ' +
      "i=$((i+1)); done";
    const run = spawnSync("bash", ["-c", loop, "_", ...files], {
      encoding: "utf8",
      timeout: 120_000,
    });
    // 아래 두 가드가 이 게이트의 **신뢰 경계**다. 지우면 `run.stdout` 이 null 이 되어 빈 Map 이
    // 돌아가고 **전 스니펫이 조용히 검사 대상에서 빠진다** — 초록인데 아무것도 안 본 상태다.
    if (run.error) throw new Error(`bash 실행 실패 — 이 게이트는 신뢰 불가: ${run.error.message}`);
    if (run.status !== 0)
      throw new Error(`검사 루프가 exit ${run.status} — 신뢰 불가: ${run.stderr}`);
    for (const block of (run.stdout ?? "").split("@@@").slice(1)) {
      const m = /^(\d+)\n([\s\S]*)$/.exec(block);
      if (m === null) throw new Error(`검사 출력 파싱 실패 — 신뢰 불가: ${block.slice(0, 80)}`);
      // 메시지의 임시 파일 경로는 원문 좌표가 아니므로 `bash` 로 정규화한다.
      out.set(Number(m[1]), (m[2] ?? "").trim().replaceAll(`${dir}/s${m[1]}.sh`, "bash"));
    }
    return out;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** `bash: line 7: ...` 의 상대 행 번호를 원문 절대 행 번호로 되돌린다. */
function reanchorLines(stderr: string, startLine: number): string {
  return stderr.replace(/line (\d+):/g, (_all, n: string) => `line ${Number(n) + startLine - 1}:`);
}

function danglingContinuations(snippet: Snippet): string[] {
  return snippet.source
    .split("\n")
    .map((line, i) => ({ line, at: snippet.startLine + i }))
    .filter(({ line }) => DANGLING_CONTINUATION.test(line))
    .map(({ line, at }) => `${snippet.file}:${at}\n    ${line}`);
}

const collected = collectSnippets();
/** `templates/` 밖에서 게시되는 `.sh` 를 모집단에 합친다 — 게시 계약(`files`)이 기준이다. */
const EXTRA_SCRIPTS: Snippet[] = SHIPPED_SH_OUTSIDE_TEMPLATES.map((rel) => ({
  file: rel,
  kind: "script" as const,
  startLine: 1,
  isShell: true,
  source: readFileSync(join(REPO_ROOT, rel), "utf8"),
}));
const SNIPPETS = [...collected.snippets, ...EXTRA_SCRIPTS];
const UNCLOSED = collected.unclosed;
const SCRIPTS = SNIPPETS.filter((s) => s.kind === "script");
const FENCES = SNIPPETS.filter((s) => s.kind === "fence");
const SHELL_FENCES = FENCES.filter((s) => s.isShell);

describe("배포물 셸 건전성 (#327)", () => {
  it("닫히지 않은 코드펜스가 없다 — 있으면 그 뒤 스니펫이 통째로 검사 밖이다", () => {
    expect(UNCLOSED).toEqual([]);
  });

  it(`배포되는 셸 스크립트 ${SCRIPTS.length}개가 bash 문법을 통과한다`, () => {
    expect(SCRIPTS.length).toBeGreaterThan(0);
    const errs = bashSyntaxErrors(SCRIPTS.map((s) => s.source));
    const failures = [...errs].map(
      ([i, err]) => `${SCRIPTS[i]?.file}\n    ${reanchorLines(err, SCRIPTS[i]?.startLine ?? 1)}`,
    );
    expect(failures, `문법 오류 ${failures.length}건 / 검사 ${SCRIPTS.length}개`).toEqual([]);
  });

  it(`셸로 표시된 코드펜스 ${SHELL_FENCES.length}개가 bash 문법을 통과한다`, () => {
    expect(SHELL_FENCES.length).toBeGreaterThan(0);
    const errs = bashSyntaxErrors(
      SHELL_FENCES.map((s) => s.source.replace(DOC_PLACEHOLDER, "PLACEHOLDER")),
    );
    const failures = [...errs].map(([i, err]) => {
      const s = SHELL_FENCES[i];
      return `${s?.file}:${s?.startLine}\n    ${reanchorLines(err, s?.startLine ?? 1)}`;
    });
    expect(failures, `문법 오류 ${failures.length}건 / 검사 ${SHELL_FENCES.length}개`).toEqual([]);
  });

  it(`줄이음(\\) 뒤에 아무것도 오지 않는다 — 스크립트 ${SCRIPTS.length} + 펜스 ${FENCES.length}`, () => {
    const failures = SNIPPETS.flatMap(danglingContinuations);
    expect(failures, `끊긴 줄이음 ${failures.length}건 / 검사 ${SNIPPETS.length}개`).toEqual([]);
  });
});
