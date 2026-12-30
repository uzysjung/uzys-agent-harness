import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BASELINE_KINDS } from "../src/baseline-targets.js";
import {
  DEV_METHOD_SKILL_IDS,
  EXTERNAL_ASSETS,
  INTERNAL_BUNDLED_SKILL_IDS,
} from "../src/external-assets.js";
import { buildManifest } from "../src/manifest.js";
import { CLI_BASES, INSTALL_SCOPES, TRACKS } from "../src/types.js";

/**
 * 문서가 이름으로 가리키는 자산이 실재하는가 (#338).
 *
 * WHY: 안내 문서가 **제거된 자산을 계속 안내**하고 있었다. 실측 6건 — `c-level-skills`(2026-08-02
 * 카탈로그에서 제거) · `karpathy-coder`(ADR-060) · `railway-plugin`(v0.6.3, upstream repo 부재) ·
 * `gates-taxonomy`·`nextjs`(룰 제거) · `mcp-pre-exec`(ADR-072 훅 제거) + upstream 저장소 2건
 * (`pbakaus/impeccable` · `K-Dense-AI/scientific-agent-skills`). 총계 게이트
 * (`docs-supply-chain`)는 **분모 숫자**만 봤기 때문에 이름 하나하나는 전부 통과했다.
 *
 * 읽는 사람에게 이 상태는 "따라 해도 안 되는 안내"다 — `--with c-level-skills` 는 실패하고,
 * `/ecc:` 명령은 존재하지 않는다. 자산 제거는 앞으로도 계속 일어나므로(북극성 = 필요한 틀만
 * 남긴다) 프로즈로는 못 막는다.
 *
 * 어휘를 **코드·디스크에서 derive** 하는 이유: 이름 목록을 이 파일에 옮겨 적으면 그게 곧 두 번째
 * 하드코딩 사본이고, 자산이 늘 때마다 게이트가 빨개져서 결국 아무도 안 돌린다.
 *
 * **아직 못 잡는 것**: 슬래시 명령 이름(`/polish`)은 판정 기준이 없다(upstream 플러그인이 정의한다). `owner/repo` 링크의
 * 소유자 이름도 보지 않는다.
 */

const REPO_ROOT = resolve(__dirname, "..");

/**
 * 판정 모집단 — **자산을 이름으로 안내하는 사용자 도달 문서**.
 *
 * 하드코딩인 이유는 실측이다. 사용자 도달 문서 전체(17종)로 넓히면 derive 후에도 잔여가
 * **47** 개로 늘고 그중 `const`·`throw`·`relevant`·`feat` 같은 **평범한 낱말**이 섞인다
 * (`CONTRIBUTING.md`·`docs/SPEC.md`·`docs/NORTH_STAR.md`·`docs/todo.md` 발). 그 목록을
 * allowlist 로 받으면 문서에 낱말 하나 추가할 때마다 빨개지는 게이트가 된다. 아래 7종으로
 * 좁히면 잔여가 **14** 개이고 그중 6개가 실제 결함, 남는 8개가 범주어·npmrc 키·과거 kind 다
 * (실측 2026-08-17). 목록 누락은 아래 `자산 안내 문서 누락 감지` 가 따로 문다.
 */
const GUIDE_DOCS: readonly string[] = [
  "README.md",
  "README.ko.md",
  "docs/USAGE.md",
  "docs/TRACKS.md",
  "docs/SKILLS.md",
  "docs/en/SKILLS.md",
  "docs/REFERENCE.md",
  "docs/COMPATIBILITY.md",
  "docs/WORKFLOWS.md",
  // 배포 앵커. 사용자 문서 목록에 안 보이지만 **모든 설치**에 `CLAUDE-uzys-harness.md` 로 나가고
  // 매 세션 상주하므로, 잘못된 이름의 피해가 가장 큰 자리다. 지금도 자산 id 3개를 지목한다.
  // 경로 필터가 `templates/` 를 통째로 제외해 누락 감지에도 안 걸리던 사각이었다(#338 리뷰 MED-7).
  "templates/CLAUDE.md",
];

/**
 * derive 로 덮이지 않는, 자산이 **아닌** 토큰. 전부 안정적인 축이라 자산 증감과 무관하다.
 * 새 항목을 넣을 때는 "이것이 자산 id 가 아닌 이유"를 한 줄로 남긴다 — 이유 없는 추가는
 * 게이트를 조용히 무력화하는 가장 싼 경로다.
 */
const NOT_AN_ASSET: ReadonlyMap<string, string> = new Map([
  ["condition", "카탈로그 엔트리의 필드 이름"],
  ["tier", "카탈로그 엔트리의 필드 이름"],
  ["files", "`package.json` 의 게시 계약 키"],
  ["backup", "설치 요약의 행 라벨 (`backup` rows)"],
  ["auto-install-peers", "pnpm 계열 .npmrc 키 — Troubleshooting 예시"],
  ["npm-global", "v26.64.0 마이그레이션 노트가 인용하는 **과거** method kind"],
  ["instructions", "`opencode.json` 의 설정 키"],
  // `update --only <group>` 의 묶음 이름(`src/types.ts` UpdateGroup). `skills`·`rules`·`hooks` 는
  //   디렉터리 이름과 겹쳐 어휘에 이미 있고, 아래 셋만 자산 모양이면서 자산이 아니다(#429).
  ["anchor", "`update --only` 묶음 이름 — 하네스 앵커 파일"],
  ["external", "`update --only` 묶음 이름 — 외부 자산"],
  ["new-skills", "`update --only` 묶음 이름 — 이번 릴리즈 신규 번들 스킬"],
  ["clis", "설치 로그(`.harness-install.json`)의 필드 이름 — 깔린 CLI 집합 (#528)"],
]);

/**
 * 줄 단위 면제 표식. **제거 이력을 설명하는 문장은 없어진 이름을 불러야 한다** — "`X` 는 제거됐다"를
 * 못 쓰게 하면 문서가 왜 바뀌었는지 적을 수단이 사라진다.
 *
 * 이름이 아니라 **줄**을 면제하는 이유: 이름을 면제하면 "설치하려면 `X`" 같은 새 stale 안내가 같은
 * 이름으로 되살아나도 통과한다. 줄 표식은 그 자리에서만 열린다. (같은 형태의 선례 =
 * `docs-supply-chain` 의 `<!-- catalog-total:frozen -->`.)
 */
const HISTORICAL_MARKER = "<!-- ref:removed -->";

/** 자산 id 로 오인될 수 있는 형태 — 소문자·숫자·하이픈만, 4자 이상. */
const ASSET_SHAPE = /^[a-z0-9][a-z0-9-]{2,}[a-z0-9]$/;
const INLINE_CODE = /`([^`\n]+)`/g;
/** 디렉터리의 항목 이름 (확장자 제거). 없는 디렉터리는 빈 배열 — 수집기 하한이 사망을 잡는다. */
function entryNames(dir: string): string[] {
  try {
    return readdirSync(join(REPO_ROOT, dir)).map((n) =>
      n.replace(/\.(sh|mjs|json|md|ts|tsv|yml|yaml)$/, "").replace(/\.test$/, ""),
    );
  } catch {
    return [];
  }
}

/** 이 저장소가 정의하는 모든 이름. 값이 아니라 **출처**까지 담아 실패 메시지를 읽히게 한다. */
function buildVocabulary(): Map<string, string> {
  const vocab = new Map<string, string>();
  const add = (token: unknown, from: string): void => {
    if (typeof token !== "string" || token === "") return;
    if (!vocab.has(token)) vocab.set(token, from);
  };

  for (const a of EXTERNAL_ASSETS) {
    add(a.id, "카탈로그 자산 id");
    add(a.tier, "trust tier");
    add(a.category, "카탈로그 카테고리");
    add(a.source, "자산 출처(owner)");
    add(a.condition.kind, "condition kind");
    // method 의 문자열 필드 전부 — kind·source·skill·pkg·pluginId·marketplace·script.
    // 키를 열거하지 않는 이유: method 종류가 늘면 여기가 조용히 뒤처진다.
    for (const v of Object.values(a.method as Record<string, unknown>)) add(v, "자산 method 값");
  }
  for (const t of TRACKS) add(t, "트랙");
  for (const c of CLI_BASES) add(c, "CLI");
  for (const s of INSTALL_SCOPES) add(s, "설치 scope");
  for (const k of BASELINE_KINDS) add(k, "baseline 종류");
  for (const s of INTERNAL_BUNDLED_SKILL_IDS) add(s, "번들 스킬");
  for (const s of DEV_METHOD_SKILL_IDS) add(s, "dev-method 스킬");

  // manifest 가 실제로 깔 대상 이름 — 룰·에이전트·훅·스킬을 전수로 얻는 유일한 방법이다.
  // #492 — ECC opt-out 게이팅(C2)이 없어져 opt-in 축은 withTauri 하나뿐이다.
  for (const e of buildManifest({ tracks: [...TRACKS], withTauri: true })) {
    const rest = e.target.replace(/^\.claude\//, "");
    for (const seg of rest.split("/"))
      add(seg.replace(/\.(md|sh|json)$/, ""), "manifest 설치 대상");
  }

  // MCP 서버 이름 — `.mcp.json` 의 기본 3종과 트랙 조건부 행. 문서가 이름으로 안내하는 대상이라
  // 자산과 같은 축이다. 두 출처를 다 읽는 이유: 기본은 템플릿, 조건부는 tsv 가 SSOT 다.
  const mcpTemplate = JSON.parse(
    readFileSync(join(REPO_ROOT, "templates", "mcp.json"), "utf8"),
  ) as {
    mcpServers?: Record<string, unknown>;
  };
  for (const n of Object.keys(mcpTemplate.mcpServers ?? {})) add(n, "기본 MCP 서버");
  for (const line of readFileSync(join(REPO_ROOT, "templates", "track-mcp-map.tsv"), "utf8").split(
    "\n",
  )) {
    if (line.startsWith("#") || line.trim() === "") continue;
    add(line.split("\t")[0], "트랙 조건부 MCP 서버");
  }

  for (const dir of [
    "scripts",
    "templates/scripts",
    "templates/rules",
    "templates/hooks",
    "templates/agents",
    "templates/skills",
    "src",
    "src/commands",
    "tests",
    ".github/workflows",
  ])
    for (const n of entryNames(dir)) add(n, `${dir}/`);

  const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as {
    name: string;
    scripts?: Record<string, string>;
    repository?: { url?: string };
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  // 툴체인 이름(vitest·biome·tsup…)도 문서가 명령과 함께 부른다.
  for (const d of [
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ])
    add(d.split("/").pop(), "의존성");
  add(pkg.name.split("/").pop(), "패키지명");
  // 저장소 이름은 `repository.url` 에서 뽑는다 — 작업 디렉터리 이름은 클론마다 달라 근거가 못 된다.
  const repoPath = (pkg.repository?.url ?? "")
    .replace(/^.*github\.com\//, "")
    .replace(/\.git$/, "");
  add(repoPath, "이 저장소(owner/repo) — 배지·데모 GIF 링크가 이 형태로 나온다");
  add(basename(repoPath), "저장소명");
  for (const s of Object.keys(pkg.scripts ?? {})) add(s, "npm script");

  return vocab;
}

interface Ref {
  file: string;
  token: string;
}

/** GUIDE_DOCS 의 인라인 코드에서 자산 id 형태를 수집. */
function collectRefs(): Ref[] {
  const refs: Ref[] = [];
  for (const file of GUIDE_DOCS) {
    for (const line of readFileSync(join(REPO_ROOT, file), "utf8").split(/\r?\n/)) {
      if (line.includes(HISTORICAL_MARKER)) continue;
      for (const m of line.matchAll(INLINE_CODE)) {
        const token = (m[1] ?? "").trim();
        if (ASSET_SHAPE.test(token)) refs.push({ file, token });
      }
    }
  }
  return refs;
}

/**
 * 광고된 **설치 명령**에서 카탈로그가 알아야 하는 식별자를 뽑는다.
 *
 * 2026-08-17 — `tests/reference-catalog-rows.test.ts` 를 여기로 흡수했다(#338). 그 게이트는
 * REFERENCE.md **한 문서만** 봤고, 그 문서가 자산별 설치 명령 표를 버리자 모집단이 0 이 되어
 * 자기 liveness 단언(`> 5`)에 걸렸다. 계약을 잃지 않으려면 넓히는 것이 답이다 — 같은 추출기를
 * 안내 문서 7종 전체에 돌린다. 인라인 코드만 보는 위쪽 판정과 달리 **줄 전체**를 보므로 펜스
 * 안의 명령도 잡힌다.
 *
 * 대조 방식은 원래 게이트의 핵심을 그대로 가져왔다: `includes(이름)` 이 아니라 **필드 문법**으로
 * 좁힌다. 삭제된 자산 이름은 주석·이력 서술에 남아 있어서, 부분 문자열로 대조하면 공허하게
 * 통과한다(그 게이트의 1차 변이가 실제로 그렇게 살아남았다).
 */
const INSTALL_CMD_PATTERNS: ReadonlyArray<{
  kind: string;
  re: RegExp;
  field: string;
  /** 캡처가 인자열 전체 — 플래그를 걷어내고 남은 토큰을 각각 식별자로 본다. */
  multi?: boolean;
}> = [
  { kind: "skill", re: /npx skills add\s+\S+\s+--skill\s+([\w-]+)/, field: "skill" },
  { kind: "source", re: /npx skills add\s+([\w.-]+\/[\w.-]+)/, field: "source" },
  { kind: "plugin", re: /claude plugin install\s+([\w-]+@[\w-]+)/, field: "pluginId" },
  // `npm install -g <pkg>` — 이 PR 이 스스로 결함으로 든 형태인데 판정 대상이 아니었다(#338 리뷰 M2③).
  // 기본 scope 는 `--save-dev` 이므로 `-g` 를 무조건으로 적으면 그것만으로 거짓이지만, 최소한
  // **패키지가 실재하는지**는 여기서 문다.
  {
    kind: "npm",
    // `npm install` · `npm i` · 플래그가 앞뒤 어디에 오든 · 한 줄 다중 패키지 · 버전 범위까지.
    // 첫 판본은 `-g` 를 **패키지로** 캡처했고(게이트가 스스로 잡음), 그 다음 판본은 `npm i`·`-D`·
    // 후행 플래그·다중 패키지 6종을 놓쳤다(라운드 2 LOW-N2 실측). 이제 명령 뒤 토큰을 전부 훑고
    // `-` 로 시작하는 것만 버린다.
    re: /npm\s+(?:install|i|add)\s+([^`\n]+)/,
    field: "pkg",
    multi: true,
  },
];

interface InstallRef {
  file: string;
  line: number;
  kind: string;
  ident: string;
  field: string;
}

/**
 * 설치 명령을 찾을 **후보 조각**: 인라인 코드 스팬 + 펜스 안의 줄.
 *
 * 줄 전체를 보면 평범한 산문이 물린다 — 라운드 3 이 *"run npm install in the project root"* 한 줄로
 * 오탐 6건(`in`·`the`·`project`…)을 실증했다. 반대로 스팬만 보면 펜스 안 명령을 놓친다. 그래서 둘 다.
 */
function commandFragments(line: string, insideFence: boolean): string[] {
  if (insideFence) return [line];
  return [...line.matchAll(INLINE_CODE)].map((m) => m[1] ?? "");
}

/**
 * 펜스 상태 — CommonMark 규칙으로 연다/닫는다를 **구분**한다.
 *
 * 첫 판본은 펜스 줄을 만나면 그냥 토글했다. 그래서 ```` ```` ```` (4백틱) 바깥 펜스 안에
 * ```` ``` ```` 가 들어가면 짝이 반전돼 **그 안의 백틱 없는 설치 명령이 판정 밖**이 됐고
 * (라운드 4 F1), 펜스 개수가 홀수면 그 뒤 전체가 "펜스 안"이 되어 **산문 오탐이 부활**했다(F3).
 * 마크다운이 마크다운을 예시로 보여 줄 때 쓰는 표준 관용구라 작위적이지 않다.
 *
 * 규칙: 여는 펜스의 **문자와 길이**를 기억하고, 같은 문자로 **길이 이상**인 펜스에서만 닫는다.
 */
const FENCE_LINE = /^[ \t]{0,3}(`{3,}|~{3,})(.*)$/;

function extractInstallRefs(
  files: ReadonlyArray<string>,
  read: (f: string) => string,
): InstallRef[] {
  const found: InstallRef[] = [];
  for (const file of files) {
    let openFence: { char: string; len: number } | null = null;
    read(file)
      .split(/\r?\n/)
      .forEach((l, i) => {
        const fence = l.match(FENCE_LINE);
        if (fence) {
          const marker = fence[1] ?? "";
          const char = marker[0] ?? "";
          if (openFence === null) {
            // info string 에 백틱이 있으면 여는 펜스가 아니다(CommonMark).
            if (!(char === "`" && (fence[2] ?? "").includes("`")))
              openFence = { char, len: marker.length };
            return;
          }
          if (char === openFence.char && marker.length >= openFence.len) openFence = null;
          return;
        }
        const insideFence = openFence !== null;
        // 이력 서술만 면제하고, 면제는 **명시 표식 하나로만** 받는다. 원래 게이트는 줄에 한국어
        // 단어 `삭제` 나 취소선이 있으면 통과시켰는데, 그건 상한 없는 암묵 면제라 살아 있는 광고
        // 줄에 그 단어를 끼우면 그냥 열렸다(#338 리뷰 M3b 가 변이로 실증). 표식은 상한이 걸린다.
        if (l.includes(HISTORICAL_MARKER)) return;
        for (const frag of commandFragments(l, insideFence)) {
          let matchedSkill = false;
          for (const { kind, re, field, multi } of INSTALL_CMD_PATTERNS) {
            // `--skill` 형태가 잡히면 같은 조각의 bare `source` 는 중복이므로 건너뛴다.
            if (kind === "source" && matchedSkill) continue;
            const m = frag.match(re);
            if (!m?.[1]) continue;
            if (kind === "skill") matchedSkill = true;
            if (!multi) {
              found.push({ file, line: i + 1, kind, ident: m[1], field });
              continue;
            }
            // `multi` — 명령 뒤 인자열 전체를 받아, 플래그가 아닌 토큰을 **전부** 패키지로 본다.
            // 버전 지정(`pkg@1.2.3`)은 떼고, `&&` 뒤로는 다른 명령이므로 거기서 끊는다.
            for (const raw of m[1].split("&&")[0]?.trim().split(/\s+/) ?? []) {
              if (raw === "" || raw.startsWith("-")) continue;
              // 문서의 **자리표시자**(`<pkg>`·`<name>`)는 광고가 아니라 형식 설명이다.
              if (raw.includes("<")) continue;
              const ident = raw.replace(/^(@[\w.-]+\/)?([^@]+).*$/, "$1$2");
              if (ident !== "") found.push({ file, line: i + 1, kind, ident, field });
            }
          }
        }
      });
  }
  return found;
}

const VOCAB = buildVocabulary();
const CATALOG_SOURCE = readFileSync(join(REPO_ROOT, "src", "external-assets.ts"), "utf8");
const INSTALL_REFS = extractInstallRefs(GUIDE_DOCS, (f) =>
  readFileSync(join(REPO_ROOT, f), "utf8"),
);

describe("문서가 가리키는 자산이 실재하는가 (#338)", () => {
  it("자산 id 형태로 적힌 이름이 전부 이 저장소에 실재한다", () => {
    const refs = collectRefs();
    expect(refs.length, "안내 문서에서 이름을 하나도 못 읽었다").toBeGreaterThan(0);
    const unknown = refs
      .filter((r) => !VOCAB.has(r.token) && !NOT_AN_ASSET.has(r.token))
      .map((r) => `${r.file}: \`${r.token}\``);
    expect(
      [...new Set(unknown)].sort(),
      "문서가 실재하지 않는 이름을 자산·룰·훅·스킬처럼 안내한다 — 제거된 자산의 잔존 안내이거나 오타다. 자산이 아니면 NOT_AN_ASSET 에 사유와 함께 넣어라",
    ).toEqual([]);
  });

  it("광고된 설치 명령의 식별자가 카탈로그의 해당 필드로 실재한다", () => {
    // #442 — 우리 번들 스킬은 `npx skills add uzysjung/uzys-agent-harness/templates/skills --skill <id>`
    // 로도 광고된다. 그 id 는 카탈로그의 `skill:` 필드가 아니라 번들 디렉터리(`templates/skills/<id>/SKILL.md`)로
    // 실재한다 — 존재를 디스크에서 본다(열거하지 않는다).
    // 그 명령의 소스(`--list` 형태면 bare source 로 잡힌다)는 이 저장소 자신이다 — package.json 의
    // repository 에서 읽는다.
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as {
      repository?: { url?: string };
    };
    const ownRepo = (pkg.repository?.url?.match(/github\.com[/:]([^/]+\/[^/.]+)/) ?? [])[1] ?? "";
    const bundled = (r: { kind: string; ident: string }): boolean =>
      (r.kind === "skill" &&
        existsSync(join(REPO_ROOT, "templates", "skills", r.ident, "SKILL.md"))) ||
      (r.kind === "source" && ownRepo !== "" && r.ident === ownRepo);
    const missing = INSTALL_REFS.filter(
      (r) => !CATALOG_SOURCE.includes(`${r.field}: "${r.ident}"`) && !bundled(r),
    ).map(
      (r) =>
        `${r.file}:${r.line} 의 ${r.kind} "${r.ident}" 가 카탈로그에 없다 — ` +
        "삭제된 자산의 광고 잔존이거나 문서 오타다",
    );
    expect(missing.sort(), missing.join("\n")).toEqual([]);
  });
});
