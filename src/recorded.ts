/**
 * 기록 접근자 (#551 · ADR-097 Decision 1 · 설계 §1.2 "데이터 모델").
 *
 * 기록 네 필드(`policyFiles`(`.claude/` 상대) · `skillFiles`(`.claude/skills/` 상대) · `externalFiles` ·
 * `rootFiles`(프로젝트 상대))는 **그대로** 두고 이관하지 않는다. 경로 기준이 셋인 것을 여기 한 곳이 숨긴다.
 * 판정 함수(`judge`)는 이 접근자가 낸 상태 하나만 받는다.
 *
 * **옛 스캔 필드 필터(Q1).** v26.161.0 까지의 `policyFiles`·`skillFiles` 는 설치 뒤 디스크를 훑어 템플릿과 이름이
 * 같은 파일을 적은 값이라 설치자 파일이 섞여 있다(BLOCKER-5 · B2). 로그에 `records: "writer"` 가 없으면 그 두 필드의
 * 항목은 셋을 다 만족할 때만 기록으로 읽는다: ① claude 가 깔린 CLI 집합에 있다 ② 경로가 기록 트랙에서 나오는 하네스
 * 대상이다(manifest — 번들 스킬은 옵션 선택이 기록에 없으므로 전부 · 디렉터리 대상은 번들 템플릿에 있는 파일만) **이거나 하네스가 배포했다가 은퇴시킨 경로다
 * (`RETIRED_PATHS` — 옛 판 전용의 닫힌 목록)** ③ `excluded` 에 없다. 걸린 항목은 "기록 없음" — 지우지 않는 쪽이다.
 * 은퇴 경로의 옛 스캔 sha 는 하네스 내용의 증거가 아니므로 "기록 있음 · sha 없음" 으로 읽는다 — update 와 uninstall 이
 * 모두 `backup+remove` 로 치운다(#551 리뷰 B3). writer 가 이어받은 은퇴 항목도 같게 읽는다. 새 판이 쓴 기록
 * (`records: "writer"`)과 `externalFiles` · 앵커 sha 는 쓰는 순간 적은 값이라 필터 없이 읽는다.
 *
 * **"기록 있음 · sha 없음"(`no-sha`)** = 로그가 그 경로의 소유 CLI 를 말하고(`cli-ownership.ts` 표 — 경로 접두)
 * 위 필터는 통과하는데 파일별 sha 만 없는 상태 — 체크섬 도입 전 판(#557). `claudeManaged`(`update-mode.ts`)를 다른
 * CLI 로 일반화한 것이다(A8). 새 판 로그에서는 생기지 않는다(쓰면 적으므로). 그 경로를 담는 기록(`.claude/` = 스캔
 * 필드 · 외부 CLI 자리 = `externalFiles` — 단위는 `scanFieldOf`)이 **아예 없을 때만**이다 — 기록이 있는데 경로가 없으면 하네스가
 * 쓴 적 없는 자리라 `none`(첫 접촉, #761 B3 · B-1 · B-2).
 *
 * 배선: `recorded()` 는 install · `--reinstall` · update 의 하네스 파일 쓰기(`install-writes.ts`) · update 의 대상
 * 선정(`update-mode.ts`) · uninstall 의 하네스 파일 회수(`commands/uninstall.ts` — #746)가, `kindOf` 는 uninstall 이,
 * `excludedIds` 는 install · update · uninstall · list 가 부른다.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { adapterFor } from "./adapters/index.js";
import { classifyBaselineTarget } from "./baseline-targets.js";
import { CLI_OWNERSHIP } from "./cli-ownership.js";
import { resolveBundleRoot } from "./context-cost.js";
import { INTERNAL_BUNDLED_SKILL_IDS } from "./external-assets.js";
import { linksToProjectSharedSkill } from "./foreign-slot.js";
import { listFilesRecursive } from "./fs-ops.js";
import { type InstallLog, installedClis, POLICY_DIRS } from "./install-log.js";
import type { FileKind, Recorded } from "./judge.js";
import { isLegacyHarnessFile } from "./legacy-fingerprints.js";
import {
  buildManifest,
  RETIRED_PATHS,
  RETIRED_TRACK_AGENTS,
  retiredTrackTargets,
} from "./manifest.js";
import { CLI_BASES, type CliBase, isTrack } from "./types.js";

export type { Recorded } from "./judge.js";

const CLAUDE_DIR = ".claude/";
/** 넘겨준 파일의 자리 — 스캐폴드(결정 5·7 · ADR-037)와 `npx skills` 가 만드는 잠금 파일(설계 §2 행 29). */
const ADVISORY_PATHS = [".env.example", ".github/workflows/", "skills-lock.json"];
const SKILLS_DIR = ".claude/skills/";

/**
 * 설치자가 뺀 것 한 목록 — 새 `excluded` + 옛 `spec.baselineExclude` · `spec.skillExclude`(읽기 폴백).
 * 옛 두 필드는 누적하지 않던 값이라 합집합으로 읽는다(다음 쓰기부터 `excluded` 한 곳으로).
 */
export function excludedIds(log: InstallLog | null): Set<string> {
  if (log === null) return new Set();
  return new Set([
    ...(log.excluded ?? []),
    ...(log.spec.baselineExclude ?? []),
    ...(log.spec.skillExclude ?? []),
  ]);
}

/** 이 경로를 쓰는 CLI — 소유 표의 경로가 같거나 `/` 로 끝나는 접두면 그 CLI(N3). */
export function ownersOf(path: string): CliBase[] {
  return CLI_BASES.filter((cli) =>
    CLI_OWNERSHIP[cli].some(
      (o) => o.path === path || (o.path.endsWith("/") && path.startsWith(o.path)),
    ),
  );
}

/**
 * #769 — 이 자리를 **실제로 쓰는** CLI = 소유 표(`ownersOf`) + 설치자가 `.claude/skills/<id>` 를 링크로 둔(#524) `.agents/skills/<id>`
 * 본문이면 claude. 표는 접두만 보므로 링크로 생긴 사용은 디스크를 봐야 보인다 — `--cli` 회수 범위 · 옛 판 지문 회수가 이 함수 하나를 쓴다.
 */
export function usersOf(path: string, projectDir: string): CliBase[] {
  const owners = ownersOf(path);
  const id = /^\.agents\/skills\/([^/]+)\//.exec(path)?.[1];
  const linked = id !== undefined && linksToProjectSharedSkill(projectDir, id);
  return linked && !owners.includes("claude") ? [...owners, "claude"] : owners;
}

/** `.agents/skills/<rel>` 은 현행 설치가 `.claude/skills/<rel>` 과 같은 번들로 채운다 — 번들 · 트랙 · 제외 판정은 그 이름으로. */
export function bundlePath(path: string): string {
  return path.startsWith(".agents/skills/")
    ? `${SKILLS_DIR}${path.slice(".agents/skills/".length)}`
    : path;
}

/**
 * 기록 트랙으로 하네스가 쓰는 대상인가 — manifest 에서 유도(파일은 같은 경로, 디렉터리는 **그 아래 번들 템플릿에 있는
 * 파일**). 번들 스킬은 옵션 선택이 기록에 없으므로 전부 대상으로 본다(설계 §1.2).
 *
 * 디렉터리를 접두로만 보면 안 된다(PR-D 리뷰 BLOCKER-1): v26.126–v26.153 의 옛 스킬 스캔은 `.claude/skills/`
 * 아래 **모든 파일**을 sha 로 적었다(템플릿 필터는 #477 · v26.154.0 부터). 번들 스킬 폴더에 설치자가 둔 노트가 그 sha
 * 그대로 "하네스 파일" 이 되면 uninstall 은 백업 없이 지우고 update 는 백업 없이 번들 밖 파일로 치운다. 그 시절 스캔이
 * 걸렀어야 할 조건(#477 — 템플릿에 그 파일이 있는가)을 여기서 건다.
 */
export function isRecordedTrackTarget(log: InstallLog, path: string): boolean {
  return recordedTrackTargets(log)(path);
}

/**
 * `isRecordedTrackTarget` 의 술어를 한 번 만든다 — 파일마다 부르는 호출부(update 의 `.claude/` 갱신)가 manifest 를 파일
 * 수만큼 다시 짓지 않게 `RecordedOptions.isTarget` 으로 넘긴다(#761 N4).
 */
export function recordedTrackTargets(log: InstallLog): (path: string) => boolean {
  const spec = {
    tracks: log.spec.tracks.filter(isTrack),
    selectedInternalSkills: INTERNAL_BUNDLED_SKILL_IDS,
  };
  // manifest 는 모든 항목을 `applies` 술어와 함께 낸다 — 기록 트랙에 걸리는 것만 대상이다
  const entries = buildManifest(spec).filter((e) => e.applies(spec));
  const templates = join(resolveBundleRoot(), "templates");
  return (path) =>
    entries.some((e) =>
      e.type === "dir"
        ? path.startsWith(`${e.target}/`) &&
          existsSync(join(templates, e.source, path.slice(e.target.length + 1)))
        : e.target === path,
    );
}

/**
 * 기록 트랙의 `.claude/` 하네스 자리 전부(파일 대상 · 디렉터리 대상의 번들 템플릿 파일 · 은퇴 경로) — 프로젝트 상대.
 * 스캔 필드가 아예 없는 옛 로그(v26.125.0 이하 — `policyFiles` · `skillFiles` 도입 전)는 기록이 하네스 파일을 열거하지
 * 못한다. uninstall 은 이 목록을 후보로 넣고 `recorded()` 가 `no-sha`(필드 없음) · `none`(필드 있음 — 하네스가 쓴 적 없는
 * 자리)을 가른다(PR-D 리뷰 N1 · 설계 §2.3 #3 ⓐ).
 */
export function recordedTrackSpots(log: InstallLog): string[] {
  const spec = {
    tracks: log.spec.tracks.filter(isTrack),
    selectedInternalSkills: INTERNAL_BUNDLED_SKILL_IDS,
  };
  const templates = join(resolveBundleRoot(), "templates");
  const out: string[] = [];
  for (const e of buildManifest(spec)) {
    if (!e.applies(spec) || !e.target.startsWith(CLAUDE_DIR)) continue;
    if (e.type === "file") out.push(e.target);
    else
      for (const rel of listFilesRecursive(join(templates, e.source)))
        out.push(`${e.target}/${rel}`);
  }
  for (const p of RETIRED_PATHS) out.push(`${CLAUDE_DIR}${p}`);
  return [...out, ...recordedRetiredSpots(log)];
}

/** 기록 트랙이 예전에 깔던 은퇴한 자리(ADR-129) — "지금 까는 자리"(`recordedTrackTargets`)와 섞지 않는다. */
export function recordedRetiredSpots(log: InstallLog): string[] {
  return retiredTrackTargets(log.spec.tracks.filter(isTrack));
}

/** 은퇴한 트랙 에이전트의 자리면 그 항목 — 이 설치본의 트랙이 깔았는지는 묻지 않는다(그것은 `recordedRetiredSpots`). */
const retiredTrackAgent = (path: string) =>
  RETIRED_TRACK_AGENTS.find((a) => path === `.claude/agents/${a.id}.md`);

/**
 * `update` 가 이 자리를 은퇴로 회수해도 되는가 — 은퇴한 트랙 에이전트는 깔던 트랙이 기록돼 있고 설치자가 빼지 않은(`--without`)
 * 설치본에서만(ADR-129). 그 밖의 설치본에서는 은퇴 전의 `update` 도 이 자리를 건드리지 않았고, 새 형식 기록에 이어받은 항목이 있어도
 * 디스크의 것은 설치자가 새로 쓴 파일일 수 있다. `uninstall` 은 묻지 않는다 — 기록대로 치우고 비켜 둔 원본을 되돌린다.
 */
export function mayRetire(log: InstallLog, path: string): boolean {
  if (retiredTrackAgent(path) === undefined) return true;
  return recordedRetiredSpots(log).includes(path) && !isExcludedPath(path, excludedIds(log));
}

/** 하네스가 그 자리에 배포한 적 있는 바이트인가 — 옛 판 지문 + 은퇴한 에이전트의 그 뒤 판. */
export function isShippedBytes(path: string, sha256: string): boolean {
  return (
    isLegacyHarnessFile(path, sha256) ||
    retiredTrackAgent(path)?.laterBytes.includes(sha256) === true
  );
}

/** 하네스가 배포했다가 은퇴시킨 `.claude/` 정책 파일인가(`RETIRED_PATHS` 는 `.claude/` 상대). */
function isRetiredPath(path: string): boolean {
  return path.startsWith(CLAUDE_DIR) && RETIRED_PATHS.includes(path.slice(CLAUDE_DIR.length));
}

export function isExcludedPath(path: string, excluded: ReadonlySet<string>): boolean {
  const baseline = classifyBaselineTarget(path);
  if (baseline === null) return false;
  return excluded.has(baseline.id) || (baseline.kind === "skills" && excluded.has(baseline.name));
}

export interface RecordedOptions {
  /**
   * 이 경로가 하네스 대상인가 — 옛 스캔 필드 필터 ② 와 `no-sha` 판정에 쓴다. 생략하면 manifest(기록 트랙 ·
   * 번들 스킬 전부)에서 유도한다 — 그러면 codex·opencode·antigravity 쪽 경로는 대상으로 알 수 없어 `no-sha` 가
   * 나오지 않는다(안전한 쪽 — 그 CLI 의 산출물은 v26.133.0 부터 `externalFiles` 에 sha 로 적혀 있다). 호출부가
   * 그 CLI 의 렌더에서 대상 목록을 가질 때 넘긴다.
   */
  isTarget?: (path: string) => boolean;
}

/**
 * 경로 하나의 기록 상태. `path` 는 프로젝트 상대(`/` 구분).
 *
 * 순서: `externalFiles`(sha) → 앵커 sha(`templates.rootClaudeMd`) → `skillFiles`·`policyFiles`(옛 판이면 필터) →
 * `rootFiles`(displaced 제외 — 비켜 둔 기록은 소유가 아니다) → 로그 수준 소유(`no-sha`) → `none`.
 */
export function recorded(
  log: InstallLog | null,
  path: string,
  opts: RecordedOptions = {},
): Recorded {
  if (log === null) return { state: "none" };
  const writer = log.records === "writer";
  const excluded = excludedIds(log);
  const clis = installedClis(log);
  const isTarget = opts.isTarget ?? ((p: string) => isRecordedTrackTarget(log, p));
  // 같은 이름이 다시 배포되면(대상이면) 은퇴가 아니다 — 그때는 보통 대상으로 읽는다
  const retired = () => isRetiredPath(path) && !isTarget(path);
  const legacyOwned = () =>
    clis.includes("claude") &&
    (isTarget(path) || retired() || recordedRetiredSpots(log).includes(path)) &&
    !isExcludedPath(path, excluded);

  const external = log.externalFiles?.find((f) => f.path === path);
  if (external) return { state: "sha", sha256: external.sha256 };

  const anchor = log.templates.rootClaudeMd;
  if (anchor?.path === path) return { state: "sha", sha256: anchor.sha256 };

  const scanned = path.startsWith(SKILLS_DIR)
    ? log.skillFiles?.find((f) => f.path === path.slice(SKILLS_DIR.length))
    : path.startsWith(CLAUDE_DIR)
      ? log.policyFiles?.find((f) => f.path === path.slice(CLAUDE_DIR.length))
      : undefined;
  if (scanned) {
    // 은퇴 경로 — 옛 스캔 sha 는 하네스 내용의 증거가 아니다(설치자 동명 파일일 수 있다). 치우되 백업을 남긴다
    if (retired()) return legacyOwned() ? { state: "no-sha" } : { state: "none" };
    if (!writer && !legacyOwned()) return { state: "none" }; // 필터에 걸린 옛 항목 — 기록 없음(지우지 않는 쪽)
    // ADR-129 — v26.132~161 은 설치 뒤 디스크를 다시 훑어 설치자가 고친 바이트의 sha 를 적기도 했고, 새 형식 기록도 그 항목을 이어받는다.
    // 은퇴한 에이전트는 배포한 바이트를 다 안다 — 그 바이트가 아닌 sha 는 하네스 내용의 증거가 아니다
    if (retiredTrackAgent(path) && !isShippedBytes(path, scanned.sha256))
      return { state: "no-sha" };
    return { state: "sha", sha256: scanned.sha256 };
  }

  const root = log.rootFiles?.find((f) => f.path === path && f.change !== "displaced");
  if (root) return { state: "no-sha" };

  if (writer) return { state: "none" };
  const owners = ownersOf(path);
  const ownedByLog = owners.some((c) => clis.includes(c));
  const claudePath = path.startsWith(CLAUDE_DIR);
  // `.claude/` 은 옛 스캔 필터와 같은 잣대(은퇴 경로 포함 — 필드가 없던 판도 은퇴 파일을 깔았다), 그 밖은 대상 술어
  if (ownedByLog && (claudePath ? legacyOwned() : isTarget(path))) {
    // #761 B3 · B-1 — 기록 필드가 있는데 그 경로가 없으면 하네스가 쓴 적 없는 자리다(체크섬 시대의 스캔은 템플릿에 있는 이름의
    // 파일을 전부 적었고, `externalFiles` 는 쓰는 순간 적었다). 로그 수준 `no-sha` 는 그 필드가 아예 없는 옛 로그 · 범위 밖
    // (`.installed-tracks`)에만 둔다
    if (scanFieldOf(log, path) === "present") return { state: "none" };
    return { state: "no-sha" };
  }
  return { state: "none" };
}

/**
 * 이 경로를 담는 기록이 로그에 있는가 — 단위는 **그 자리를 한 번에 다 적는 쓰기의 단위**다. 필드가 있다는 것만으로는 부족하다:
 * 부분 update(`--only`)가 없던 필드를 일부만 담아 만든다(#761 B-2 — `--only rules` 의 헬퍼만 든 `externalFiles` · `--only hooks` 의
 * `hooks/` 만 든 `policyFiles`). 그 필드를 "다 훑은 기록" 으로 읽으면 나머지 하네스 산출물이 첫 접촉이 된다.
 *
 * - `.claude/skills/` — `skillFiles` 필드가 있는가. 옛 스캔(v26.126–161 · 그 뒤 update 의 재스캔)은 `.claude/skills/` 를 한 번에
 *   다 적었으므로, 항목이 없는 스킬 폴더는 하네스가 깔지 않은 자리다 — 설치자가 손으로 만든 폴더면 첫 접촉(displaced · 되돌림)이고,
 *   하네스가 쓴 적 없는 이름이면 uninstall 이 건드리지 않는다. 폴더 단위로 읽으면 이 둘이 `no-sha` 로 뒤집혔다(#796 PR-0 회귀 ·
 *   pra-review-loss HIGH-1). 필드가 없던 로그에 일부만 담긴 필드가 생기는 길(`--only new-skills`, 설계 §1.2 ⑧)은 쓰는 쪽이
 *   막는다 — update 는 있는 스킬 폴더를 다 돌지 않은 실행에서 이 필드를 새로 만들지 않는다(`recordHarnessWrites`)
 * - 외부 CLI 만 쓰는 자리(소유 표에 claude 가 없는 경로 — `.agents/` · `.codex/` · `AGENTS.md` …) — `externalFiles` 에 **그런 자리의
 *   항목이 하나라도** 있는가(v26.133.0 부터 외부 변환이 렌더 전부를 적는다, B-1). CLI 중립 헬퍼(`.uzys-agent-harness/`)는 claude 도
 *   소유하므로 세지 않는다
 * - `.claude/` 정책 파일 — `policyFiles` 에 **같은 `POLICY_DIRS` 디렉터리의 항목이 하나라도** 있는가(update 는 디렉터리 단위로 다시 찍는다).
 *   은퇴 경로(`RETIRED_PATHS` — 옛 스캔 · `retiredClaims` 가 이어 적은 것)는 세지 않는다: 은퇴 자리 하나의 소유 근거이지 그 디렉터리를
 *   훑은 기록이 아니다. 세면 `--only hooks` 가 이어 적은 `rules/<은퇴>.md` 하나가 하네스 룰 전부를 첫 접촉으로 뒤집는다(#796 BLOCKER-1)
 *
 * 범위 밖이면 `outside`.
 */
function scanFieldOf(log: InstallLog, path: string): "present" | "absent" | "outside" {
  const present = (yes: boolean) => (yes ? "present" : "absent");
  if (path.startsWith(SKILLS_DIR)) return present(log.skillFiles !== undefined);
  if (isExternalOnly(path))
    return present((log.externalFiles ?? []).some((f) => isExternalOnly(f.path)));
  const policy = POLICY_DIRS.find(
    ({ dir, ext }) => path.startsWith(`${CLAUDE_DIR}${dir}/`) && path.endsWith(ext),
  );
  if (policy === undefined) return "outside";
  return present(
    (log.policyFiles ?? []).some(
      (f) =>
        f.path.startsWith(`${policy.dir}/`) &&
        !RETIRED_PATHS.includes(f.path) &&
        !retiredTrackAgent(`${CLAUDE_DIR}${f.path}`),
    ),
  );
}

/** 외부 CLI 만 쓰는 자리 — 소유 표에 CLI 가 있고 그중에 claude 가 없다. */
function isExternalOnly(path: string): boolean {
  const owners = ownersOf(path);
  return owners.length > 0 && !owners.includes("claude");
}

/**
 * 외부 CLI 렌더(owned-writer)용 — 기준선(`externalFiles`) 밖 경로를 기록이 하네스 것이라 말하는가(`recorded()` 가 `none` 이
 * 아니다). writer 가 렌더하는 경로는 그 자체로 하네스 대상이다. 외부 기록이 아예 없던 옛 판(≤v26.132)의 산출물이 여기서
 * `no-sha` 로 읽혀 첫 접촉(displaced)이 되지 않는다 — `.claude/` 쪽 B3 와 같은 판정이다(#761 B-1).
 */
export function recordedOwner(log: InstallLog | null): (path: string) => boolean {
  return (path) => recorded(log, path, { isTarget: () => true }).state !== "none";
}

/**
 * 파일 종류 유도(설계 §1.2) — 어댑터 표에 있는 경로 = `shared` · 넘겨준 파일 = `advisory` · 그 밖 = `harness`.
 * `tool` 은 경로가 아니라 자산(`assets[]`)에서 나오므로 여기서 내지 않는다.
 *
 * `advisory` 는 기록(`rootFiles.change === "advisory"`)과 **스캐폴드 경로**(`.github/workflows/*` ·
 * `.env.example` · `skills-lock.json`)로 판정한다 — 옛 로그는 스캐폴드를 `created` 로 적었고(결정 5·7 이전),
 * 그것을 harness 로 읽으면 uninstall 이 설치자 CI 를 지운다.
 */
export function kindOf(log: InstallLog | null, path: string): FileKind {
  if (adapterFor(path) !== null) return "shared";
  if (isScaffoldPath(path)) return "advisory";
  if (log?.rootFiles?.some((f) => f.path === path && f.change === "advisory")) return "advisory";
  return "harness";
}

function isScaffoldPath(path: string): boolean {
  return ADVISORY_PATHS.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p));
}
