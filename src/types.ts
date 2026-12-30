/** Available installation tracks. v0.5.0 — 11 Track (PM/Growth Marketing 추가). */
export const TRACKS = [
  // #456 (2026-09-20) — 스택 무관: 원칙·방법론·테스트 스킬만. 스택을 아직 안 정한 프로젝트용.
  "base",
  "tooling",
  "csr-supabase",
  "csr-fastify",
  "csr-fastapi",
  "ssr-htmx",
  // #820 — htmx 의 Node 백엔드. `ssr-htmx`(FastAPI) 의 id 는 설치 기록이 갖고 있어 그대로 두고 옆에 더했다.
  "ssr-htmx-fastify",
  // #935 — htmx 의 두 번째 TypeScript 백엔드(Hono + hono/jsx). 이스케이프 기본값·테스트 도구가 Fastify 와 달라 룰을 따로 둔다.
  "ssr-htmx-hono",
  "ssr-nextjs",
  "data",
  "executive",
  "full",
  "project-management",
  "growth-marketing",
] as const;
export type Track = (typeof TRACKS)[number];

/**
 * 고르는 화면에 내지 않는 트랙 — 전용 구성이 없어 `executive` 를 고르면 같은 공통 구성에 문서 스킬까지 받는다(#1128 · ADR-129).
 * `TRACKS` 에서 지우지 않는다: 이미 고른 설치본의 update · 복구 명령(`--track`) · `uninstall --track` 이 이 이름으로 돈다.
 */
export const UNLISTED_TRACKS: ReadonlyArray<Track> = ["project-management", "growth-marketing"];

export function isTrack(value: unknown): value is Track {
  return typeof value === "string" && (TRACKS as readonly string[]).includes(value);
}

/**
 * CLI target — multi-select base × combination (v0.8.0 — alias 제거).
 *
 * Base CLI: claude / codex / opencode / antigravity (4 base). 15 combinations possible (2^4 - 1, empty 제외).
 * Legacy `both` / `all` alias는 v0.7.0 deprecation 거쳐 v0.8.0에서 invalid input.
 * Migration: `--cli claude --cli codex` (repeatable) 또는 multiselect 인터랙티브.
 */
export const CLI_BASES = ["claude", "codex", "opencode", "antigravity"] as const;
export type CliBase = (typeof CLI_BASES)[number];

export function isCliBase(value: unknown): value is CliBase {
  return typeof value === "string" && (CLI_BASES as readonly string[]).includes(value);
}

/** Sorted readonly array of CliBase. install pipeline의 분기 input. */
export type CliTargets = ReadonlyArray<CliBase>;

/**
 * v26.64.0 (ADR-020) — Installation scope.
 *
 * - "project" (default): claude plugin `--scope project`, npx skills (default), npm `--save-dev`,
 *   codex/opencode → 프로젝트 dir (`.codex/`, `.opencode/`). 사용자 명시 동의 없이는 글로벌 미수정.
 * - "global" (opt-in): claude plugin `--scope user`, npx skills `-g`, npm `-g`,
 *   codex/opencode → `~/.codex/`, `~/.opencode/`. 사용자가 interactive 또는 `--scope global` 로 명시.
 *
 * NORTH_STAR.md D16 본질 — 사용자 무인지 글로벌 write 금지.
 */
export const INSTALL_SCOPES = ["project", "global"] as const;
export type InstallScope = (typeof INSTALL_SCOPES)[number];

export function isInstallScope(value: unknown): value is InstallScope {
  return typeof value === "string" && (INSTALL_SCOPES as readonly string[]).includes(value);
}

/**
 * v26.64.0 (ADR-020) — `InstallSpec.scope` 가 optional 이므로 사용 시 default "project" 로 normalize.
 * 모든 분기 코드 (external-installer, codex/*, opencode/*) 는 이 함수로 scope 결정.
 */
export function resolveScope(scope: InstallScope | undefined): InstallScope {
  return scope ?? "project";
}

/**
 * Optional opt-in feature flags collected interactively.
 *
 * v26.81.0 (ADR-022, BREAKING) — 자산 1:1 boolean 13종(withGsd/withEcc/withTob/
 * withSuperpowers/withAddyAgentSkills/withWshobsonAgents/withOpenspec/withBmad/
 * withClaudeVideo/withUnderstandAnything/withAgentmemory + withTauri/withUzysHarness)
 * 완전 삭제. 자산 선택은 `userOverride.forceInclude`(wizard 체크 / `--with <id>`)로
 * 일원화 — 자산 추가 시 플래그 코드 0곳. 잔존 = 자산이 아닌 **설치 동작 옵션**만.
 *
 * #492 — `withPrune`(ECC prune 실행)도 빠졌다. 그 옵션이 켜던 자산(`ecc-prune`)과 전제 자산
 * (`ecc-plugin`)이 카탈로그에서 은퇴해 남길 동작이 없다.
 */
export interface OptionFlags {
  /** Codex global opt-in: ~/.codex/config.toml [projects."..."] trust entry. D16 — 사용자 명시 동의 필수. */
  withCodexTrust: boolean;
}

export const DEFAULT_OPTIONS: OptionFlags = {
  withCodexTrust: false,
};

/**
 * #480 — `update` 가 갱신하는 묶음. 설치자가 고를 수 있다(`update --only <group>` · 위저드 체크박스).
 * 안 고르면 전부. 룰·앵커를 고친 설치자가 스킬만 받고 싶을 때 쓴다.
 */
export const UPDATE_GROUPS = [
  "skills",
  "new-skills",
  "rules",
  "anchor",
  "hooks",
  "external",
] as const;
export type UpdateGroup = (typeof UPDATE_GROUPS)[number];

/** Aggregate result of interactive flow — the spec the install pipeline consumes. */
export interface InstallSpec {
  tracks: Track[];
  options: OptionFlags;
  /** v0.7.0 — sorted readonly array of CliBase (이전: single CliMode). */
  cli: CliTargets;
  projectDir: string;
  /**
   * v26.64.0 (ADR-020) — Installation scope. Default "project" — 사용자 무인지 글로벌 write 방지.
   * Interactive prompt 또는 `--scope global` 명시 시에만 "global".
   * Optional + default "project" — 명시 안 한 사용처 (기존 tests / wizard non-scope-aware) 안전한 fallback.
   * 사용처는 `resolveScope(spec.scope)` 또는 `scope ?? "project"` 로 normalize.
   */
  scope?: InstallScope;
  /**
   * #480 — update 모드에서 갱신할 묶음. undefined = 전부. `install` 은 읽지 않는다.
   */
  updateOnly?: ReadonlyArray<UpdateGroup>;
  /**
   * v26.47.0 — User-level override of preset/option condition (Phase C full).
   * `forceInclude`: condition 무관 강제 포함 / `forceExclude`: condition 무관 강제 제외.
   * 우선순위: forceExclude > forceInclude > condition.
   * Optional — 미제공 시 기존 condition 만 평가 (backward compat).
   */
  userOverride?: {
    forceInclude: ReadonlyArray<string>;
    forceExclude: ReadonlyArray<string>;
  };
  /**
   * 2026-08-16 — 사용자가 **해제한** baseline 자산 id (`baseline:<kind>/<name>`).
   *
   * `userOverride.forceExclude` 와 나눈 이유는 대상이 다른 목록이기 때문이다: 저쪽은
   * `EXTERNAL_ASSETS` 의 id 를 보고, 이쪽은 `manifest.ts` 가 트랙에서 유도하는 설치 대상을 본다.
   * 한 필드에 섞으면 오타 하나가 어느 목록의 미스인지 판별할 수 없고, 조용히 아무것도 안 하는
   * 제외 지시가 생긴다.
   *
   * 비어 있거나 없으면 트랙이 고른 것을 전부 깐다 — 즉 **기본 동작은 그대로**다.
   */
  baselineExclude?: ReadonlyArray<string>;
  /**
   * 설계 selection-record §1 — 이번 선택이 어디서 왔나(설치 기록 이력 `selections[].via`). 없으면 플래그.
   */
  selectionVia?: "flag" | "wizard";
  /**
   * ADR-099 R4 — `--without` 으로 받은 함께 쓰는 파일의 키 id(`mcp:github` · `settings:statusLine`). install 이
   * `excluded` 에 더하고, 그 키는 기록 sha 와 같을 때만 파일에서 걷는다.
   */
  keyExclude?: ReadonlyArray<string>;
}
