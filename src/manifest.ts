import {
  INTERNAL_BUNDLED_SKILL_IDS,
  isAssetSelected,
  type UserOverride,
} from "./external-assets.js";
import { INSTALL_LOG_DIR } from "./install-log.js";
import { HARNESS_ANCHOR_FILE } from "./project-claude-merge.js";
import { anyTrack, hasDevTrack } from "./track-match.js";
import { type OptionFlags, TRACKS, type Track } from "./types.js";

/**
 * Source-relative paths under `templates/` map to project-relative targets under
 * the project root (typically `.claude/...` or `CLAUDE.md`).
 *
 * Each entry declares an `applies(spec)` predicate based on the selected tracks.
 * Phase C scope: rules + commands + agents + base skills + hooks + project CLAUDE.md.
 * Phase E will extend with the remaining track-specific skills.
 */

export interface AssetSpec {
  /** Selected tracks (union). */
  tracks: ReadonlyArray<Track>;
  /**
   * Optional opt-in: --with-tauri.
   * Note: copied from `OptionFlags.withTauri` by installer; keep both fields in sync
   * when adding new opt-in flags that affect manifest gating.
   *
   * 2026-08-02 정비 — `tauri` **룰**이 배포에서 빠져 이 필드를 읽는 게이팅은 현재 없다.
   * 필드를 남긴 이유는 `tauri-desktop` 자산 선택 자체는 살아 있고(installer 가 여전히 채운다)
   * 트랙×opt-in 곱을 도는 게이트들이 이 축을 그대로 쓰기 때문이다.
   */
  withTauri?: boolean;
  /**
   * v26.87.0 — 선택된 내부 dev-method skill id 집합 (uzys 1st-party, repo-bundled).
   * installer 가 `DEV_METHOD_SKILL_IDS` 를 `isAssetSelected` 로 필터해 채운다 — 즉
   * track(has-dev-track) 기본 + wizard uncheck / `--without <id>` (forceExclude) 반영.
   * buildManifest 의 skill-dir copy 가 이 목록에 포함된 id 만 게이팅한다.
   */
  selectedInternalSkills?: ReadonlyArray<string>;
}

/**
 * `AssetSpec` 의 derive. installer 의 `buildManifestSpec`, 설치 화면 두 표면, 계측 경로가
 * **모두 이것을 부른다** — 그 목록이 여기서 끝이라는 뜻은 아니다(아래 "남은 자리" 참조).
 *
 * WHY (#320): 상주 비용을 세는 자리들이 이 spec 을 **손으로 조립**하고 있었고, 전부
 * `selectedInternalSkills` 를 안 채웠다. 그 필드가 비면 번들 스킬의 `applies` 가
 * `(undefined ?? []).includes(...)` 로 전부 false 가 되어 **계측에서 통째로 빠진다**.
 * 실측: track=tooling 에서 상주가 23개/~5,331 로 보고됐지만 실제는 34개/~7,781 —
 * 1차 NSM 이 실제의 약 68%만 세고 있었다.
 *
 * 원인은 필드 하나가 아니라 **조립을 각자 하고 있었다는 것**이다. 그래서 고친 방향은 각자
 * 채우기가 아니라 이 함수로 모으는 것이다. 개수를 여기 적지 않는다 — 세어 적은 숫자는 두 번째
 * 사본이라 썩는다(실제로 커밋 본문의 "다섯"과 이 주석의 "넷"이 갈렸고 독립 리뷰가 잡았다).
 *
 * **남은 자리(정직하게)**: `resident-reach-4cli` 테스트는 여전히 좁은 spec 을 손으로 만든다. 스킬
 * 게이팅과 무관한 `.uzys-agent-harness/*.sh` 엔트리만 보므로 현재 무해하지만, "모든 자리가 여기를
 * 부른다"고 읽으면 틀린다.
 *
 * `cli` 는 받지 않는다 — `buildManifest` 도 `applies` 도 그 필드를 읽지 않는다(계측 spec 들이
 * `cli: ["claude"]` 를 넣고 있었지만 아무 효과가 없었다).
 */
export function buildAssetSpec(ctx: {
  tracks: ReadonlyArray<Track>;
  options: OptionFlags;
  userOverride?: UserOverride;
}): Required<AssetSpec> {
  return {
    tracks: ctx.tracks,
    withTauri: isAssetSelected("tauri-desktop", ctx),
    // v26.87.0 — internal bundled skills (dev-method + opt-in advisors, v26.95.0). id 별 condition
    // (has-dev-track vs opt-in)은 isAssetSelected 가 적용한다.
    selectedInternalSkills: INTERNAL_BUNDLED_SKILL_IDS.filter((id) => isAssetSelected(id, ctx)),
  };
}

export interface AssetEntry {
  source: string; // relative to repo `templates/`
  target: string; // relative to project root
  type: "file" | "dir";
  applies: (spec: AssetSpec) => boolean;
}

const all = (): boolean => true;
const dev = (s: AssetSpec): boolean => hasDevTrack(s.tracks);
const onTracks =
  (pattern: string) =>
  (s: AssetSpec): boolean =>
    anyTrack(s.tracks, pattern);

// v26.107.0 (ADR-036, 라이프사이클 자산화 ①) — doc-governance: SSOT 위계 + "merge = 코드 +
//   추적 동기화" 의무. 실무 관행의 일반화. 문서 규약은 전 트랙 공통.
// 2026-08-02 정비 ② — `gates-taxonomy` 제거. 게이트 4유형(Pre-flight/Revision/Escalation/Abort)은
//   모델이 이미 아는 분류였고, 설치자가 받아 가는 것은 판정이 아니라 어휘표였다.
const COMMON_RULES = ["git-policy", "change-management", "doc-governance"];
const DEV_RULES = ["test-policy", "ship-checklist"];
// 2026-08-04 (#284) — `benchmark-parity` 제거. 그 룰이 담고 있던 것은 gap.md 표 스키마 · PR
//   의무 필드 · dogfood walkthrough 절차였다. 전부 **그 작업을 할 때만** 필요한 절차인데 매
//   세션 상주했다.
// 2026-08-12 — `playwright-launch` 제거(사용자 결정). 남은 것은 브라우저 금지문이었는데,
//   그 룰 본문이 스스로 "절차는 `ui-visual-review` 스킬이 SSOT" 라고 적고 있었다. 금지와 절차가
//   한 자리에 있는 편이 낫다고 판단해 스킬로 합쳤고, 발화가 늦는 위험은 스킬 description 이
//   "브라우저를 여는 어떤 방법이든 그 전에 읽어라"로 흡수한다.
// 2026-10-11 (#725 · #717) — `ui-components`: React·Next.js UI 는 shadcn/ui 로 만들고
//   `@shadcn/lint` 로 검사한다. 아래 2026-08-02 에 뺀 shadcn 룰과 축이 다르다 — 그건 모델이 이미
//   아는 사용법이었고, 이건 **모델이 모르는 새 도구**(2026-09 출시)와 **사용자가 고른 스택**이다.
//   `paths:` 로 `.tsx`/`.jsx` 를 만질 때만 싣는다(Claude Code · Antigravity).
// #820 — React 를 쓰는 트랙에만 간다. htmx 트랙은 화면이 서버 템플릿 + daisyUI 라 이 룰의 "shadcn/ui 로"가
//   틀린 안내가 되고, Fastify 서버 JSX(`.tsx`)에서는 같은 경로로 로드돼 htmx 룰과 부딪친다.
const UI_RULES: string[] = ["ui-components"];
const REACT_UI_TRACKS = "csr-*|ssr-nextjs|full";

// 2026-08-02 정비 — 기술스택 상세 룰(shadcn·nextjs·htmx·pyside6·database·api-contract·
//   data-analysis·tauri)을 배포에서 뺐다. 모델이 이미 아는 것을 상주로 부담시키던 자리다.
//   남은 트랙 매핑은 `cli-development` 하나뿐 — 그래도 표를 유지하는 이유는 트랙별 룰이라는
//   축 자체는 살아 있고, 배열을 없애면 다음에 트랙 룰을 넣을 자리가 사라지기 때문이다.
const TRACK_RULES: Record<Track, string[]> = {
  base: [], // #456 — 공통 룰만. cli-development 는 tooling·full 전용
  "csr-supabase": [],
  "csr-fastify": [],
  "csr-fastapi": [],
  // #820 — htmx 화면 기술(Tailwind v4 + daisyUI)과 그 스택에서 실제로 도는 린트. 백엔드마다 템플릿 형식이
  //   달라 린트가 갈린다(Jinja = ast-grep · 서버 JSX = @shadcn/lint) — 실측 = `docs/plans/820-spike/`. `full` 은 아래.
  "ssr-htmx": ["htmx-fastapi-ui"],
  "ssr-htmx-fastify": ["htmx-fastify-ui"],
  // #935 — 같은 서버 JSX 라도 Hono 는 자식을 기본으로 이스케이프하고(@kitajs/html 은 반대) 테스트 도구가 따로 있다.
  "ssr-htmx-hono": ["htmx-hono-ui"],
  "ssr-nextjs": [],
  data: [],
  executive: [],
  tooling: ["cli-development"],
  // #820 — htmx 룰(#935 부터 셋)은 `full` 에 넣지 않는다. Codex 가 섞인 설치는 룰을 AGENTS.md 맨 끝에 인라인하는데(#944 — Codex 없이
  //   OpenCode + Antigravity 면 위치 안내만), full 의 렌더가 Antigravity 상한(24,000 B)을 넘는다(22,322 → 24,455 B,
  //   `agents-md-size-budget`). htmx 를 쓰면 그 트랙을 함께 고른다 — #935 실설치 측정: 그 조합(full+ssr-htmx · full+ssr-htmx-hono)도
  //   Antigravity 와 Codex 를 함께 깔면 상한을 넘는다. #944 부터 그때 잘리는 것은 `.agents/rules/` 에도 있는 룰 사본의 뒷부분뿐이다.
  full: ["cli-development"],
  // v0.5.0 — executive-style baselines (no dev rules; common rules only).
  "project-management": [],
  "growth-marketing": [],
};

/** Resolve the unique set of rule names to install for the given spec. */
export function resolveRules(spec: AssetSpec): string[] {
  const set = new Set<string>(COMMON_RULES);
  if (hasDevTrack(spec.tracks)) {
    for (const r of DEV_RULES) {
      set.add(r);
    }
  }
  if (anyTrack(spec.tracks, REACT_UI_TRACKS)) {
    for (const r of UI_RULES) {
      set.add(r);
    }
  }
  for (const t of spec.tracks) {
    for (const r of TRACK_RULES[t]) {
      set.add(r);
    }
  }
  return [...set].sort();
}

/**
 * 모든 트랙의 룰 union — `update` 가 쓴다. 전부 넘기고 "이 프로젝트에 뭐가 깔렸나"는
 * `refreshOnly` 가 디스크로 대신 판정한다 (`ALL_CLI_TARGETS` · `INTERNAL_BUNDLED_SKILL_IDS` 와
 * 같은 형태). `resolveRules` 에서 파생하므로 룰이 늘거나 줄어도 여기를 고칠 필요가 없다.
 */
export const ALL_RULES: ReadonlyArray<string> = resolveRules({ tracks: [...TRACKS] });

// 전 트랙 에이전트. ADR-090 (#452) — `data-analyst` 가 여기서 빠져 트랙 조건부로
//   내려갔다(`TRACK_AGENTS`. 함께 내려간 `strategist` 는 ADR-129 에서 은퇴했다): 도메인 관례를 싣는 descriptor 인데 tooling 설치자에게는 열릴 일이
//   없어 상주만 했다. ADR-089 (#445) 이후 ECC 폴백 에이전트 축은 비어 있고, ADR-090 에서
//   dev 축 폴백 두 종(`silent-failure-hunter`·`build-error-resolver`)도 은퇴해 그 축 자체가
//   없어졌다 — #492 에서 ECC 축(과 그 게이트)이 통째로 빠지면서 `superseded` 판정도 함께
//   사라졌다. 같은 형태가 다시 생기면 그 판정부터 되살린다.
const CORE_AGENTS = ["reviewer"];

// v26.138.0 — implementer: 구현 레인. 기존 에이전트 8종이 전부 검토·검증·도메인 특화라
//   설치자는 "코드를 볼 사람"만 받고 "쓸 사람"은 못 받았다. 근거 = 두 코퍼스 실측 대조에서
//   서브에이전트 코드 Edit 433 vs 3 — 규율 차이가 아니라 **레인 부재**였다.
// ADR-090 (#452) — `plan-checker` 은퇴(spawn 0 · 없는 절·없는 파일을 지목). 계획 문서 검토는
//   `reviewer` 가 같은 계약으로 한다.
const DEV_AGENTS = ["implementer"];

/**
 * 트랙 조건부 에이전트 — 그 도메인을 고른 설치자에게만 간다. ADR-090 (#452).
 *
 * 전 트랙이던 것을 여기로 내린 이유: descriptor 는 트랙과 무관하게 매 세션 상주하는데,
 * tooling·ssr-nextjs 만 고른 설치자에게 "데이터 분석 관례" 레인은 열릴 일이 없다.
 * 트랙 패턴은 각 에이전트의 도메인과 1:1 이다.
 *
 * **export 인 이유** (#458): 강등 **전에** 깔린 설치본에는 이 파일들이 디스크에 남는다
 * (`pruneOrphans` 는 템플릿에 원본이 있는 한 못 지운다 — 은퇴가 아니라 트랙 조건화라 원본은
 * 그대로다). `update` 화면이 "어느 트랙 전용인지 · 지워도 된다"를 말하려면 **id 와 패턴을 같이**
 * 읽어야 하고, 그 근거는 배선 SSOT 인 이 표 하나다 — update 쪽에 id 를 다시 적으면 다음 강등에서
 * 한쪽이 조용히 뒤처진다(`RETIRED_AGENT_IDS` 와 같은 규율).
 */
export const TRACK_AGENTS: ReadonlyArray<readonly [string, string]> = [
  ["data-analyst", "data|full"],
];

/**
 * 은퇴한 에이전트 id — 번들에도 manifest 에도 없고 대체 파일도 없다. ADR-089 (#445).
 *
 * 이미 깔린 파일의 운명은 **설치 기록(ADR-047)이 그 파일을 하네스 것이라 말하느냐**(`recorded()`)로 갈린다. 말하면
 * `pruneOrphans` 가 `update` 때 회수한다(편집분 · 체크섬 없는 옛 판은 백업 — 파일 필드가 없던 옛 로그의 은퇴 자리도
 * `RETIRED_PATHS` 로 여기다, #796 §1.2 ③). 말하지 못하면 파일이 남고, 침묵하면 사용자는 그게 죽은 사본인 줄
 * 모른다 — 그때만 화면이 대신 말하고 손은 사용자가. 스킬 쪽
 * `RETIRED_SKILL_IDS`(`external-assets.ts`)와 같은 형태이고, 렌더는 이 목록만 읽는다
 * (`commands/install-render.ts`). 안내 스캔은 prune 뒤에 돈다 — 이미 지운 파일을 "지워도 된다"고
 * 말하지 않기 위해서다.
 *
 * 여기에 이름을 두는 이유: 에이전트를 무엇을 어디에 깔지 정하는 **배선 SSOT 가 이 파일**이라
 * 은퇴 목록이 갈라지면 다음 은퇴에서 한쪽이 조용히 뒤처진다.
 */
export const RETIRED_AGENTS: ReadonlyArray<{ id: string; instead: string }> = [
  { id: "code-reviewer", instead: "Claude Code 의 `/code-review` 가 같은 일을 한다" },
  { id: "security-reviewer", instead: "Claude Code 의 `/security-review` 가 같은 일을 한다" },
  // ADR-090 (#452) — spawn 0 · 결함만 관측된 세 종. **대안을 종마다 적는다**: 한 문구로 뭉치면
  // 자기 에이전트와 상관없는 대안을 읽게 되고, 그건 "대신 쓸 것을 말한다"의 뜻을 잃는다.
  { id: "plan-checker", instead: "`reviewer` 가 계획 문서도 같은 계약으로 검토한다" },
  { id: "silent-failure-hunter", instead: "Claude Code 의 `/code-review` 가 같은 일을 한다" },
  { id: "build-error-resolver", instead: "모델이 기본으로 하는 일이라 대체 자산이 없다" },
  // ADR-129 (#1128) — 제안서 10회 동안 한 번도 불리지 않았고, 문서 스킬은 매번 세션이 직접 불렀다.
  {
    id: "strategist",
    instead: "제안서 · 발표 자료 · 표는 문서 스킬이 맡는다(`--with anthropic-document-skills`)",
  },
];

/**
 * 하네스가 `.claude/` 에 배포했다가 은퇴시킨 정책 파일 — **옛 로그 키 형식**(`policyFiles` 의 `.claude/` 상대 경로).
 *
 * 왜 있나 (#551 리뷰 B3): 옛 판(v26.161.0 까지)의 `policyFiles` 는 설치 뒤 디스크를 훑어 적은 값이라 설치자 파일이
 * 섞여 있고, 새 판은 거기에 소유 필터를 건다(`recorded.ts`). 필터가 "지금 배포하는 것" 만 소유로 인정하면 과거에
 * 배포했다가 은퇴시킨 파일이 설치자 파일로 떨어져 update 도 uninstall 도 영영 치우지 않는다 — 오늘 `pruneOrphans` 가
 * 하던 회수가 사라진다. 이 목록의 경로는 "기록 있음 · sha 없음" 으로 읽혀 `backup+remove` 로 치워진다(옛 스캔 sha 는
 * 하네스 내용의 증거가 아니므로 설치자가 같은 이름으로 쓴 파일이어도 바이트는 백업에 남는다).
 *
 * **닫힌 목록이다.** 옛 판(디스크 스캔 로그) 전용이다. 새 판이 로그를 쓰기 시작한 뒤(`records: "writer"`)의 은퇴는
 * 여기에 더하지 않는다 — 이 목록은 트랙을 보지 않아서, 하네스가 깐 적 없는 설치자의 같은 이름 파일까지 치운다. 그 뒤의 은퇴는
 * 깔던 트랙과 함께 `RETIRED_TRACK_AGENTS` 에 적는다(ADR-129).
 *
 * 범위 = `pruneOrphans` 가 회수하던 `.claude/{rules,agents,commands/uzys,hooks}`(확장자는 `POLICY_DIRS` 그대로).
 * 출처 = `git log --diff-filter=DR --name-status -- templates/rules templates/agents templates/hooks templates/commands`
 * 중 그 범위 · 확장자이고 지금 템플릿에 없는 것 45개(이름 변경 0, 2026-09-27). 스킬은 범위 밖이다 — 스킬 은퇴는 안내만
 * 한다(`RETIRED_SKILL_IDS`). 다른 CLI 경로는 옛 스캔 필드에 없다(그쪽은 쓰는 순간 적는 `externalFiles` 뿐이다).
 */
export const RETIRED_PATHS: ReadonlyArray<string> = [
  // rules (23)
  "rules/api-contract.md",
  "rules/benchmark-parity.md",
  "rules/code-style.md",
  "rules/commit-policy.md",
  "rules/data-analysis.md",
  "rules/database.md",
  "rules/design-workflow.md",
  "rules/ecc-git-workflow.md",
  "rules/ecc-performance-common.md",
  "rules/ecc-security-common.md",
  "rules/ecc-testing.md",
  "rules/error-handling.md",
  "rules/gates-taxonomy.md",
  "rules/gsd-planner-antipatterns.md",
  "rules/htmx.md",
  "rules/model-routing.md",
  "rules/nextjs.md",
  "rules/no-false-ship.md",
  "rules/playwright-launch.md",
  "rules/pyside6.md",
  "rules/seo.md",
  "rules/shadcn.md",
  "rules/tauri.md",
  // agents (5)
  "agents/build-error-resolver.md",
  "agents/code-reviewer.md",
  "agents/plan-checker.md",
  "agents/security-reviewer.md",
  "agents/silent-failure-hunter.md",
  // commands/uzys (7)
  "commands/uzys/auto.md",
  "commands/uzys/build.md",
  "commands/uzys/plan.md",
  "commands/uzys/review.md",
  "commands/uzys/ship.md",
  "commands/uzys/spec.md",
  "commands/uzys/test.md",
  // hooks (10)
  "hooks/agentshield-gate.sh",
  "hooks/checkpoint-snapshot.sh",
  "hooks/codebase-map.sh",
  "hooks/gate-check.sh",
  "hooks/hito-counter.sh",
  "hooks/karpathy-gate.sh",
  "hooks/mcp-pre-exec.sh",
  "hooks/spec-drift-check.sh",
  "hooks/task-brief-nudge.sh",
  "hooks/uncommitted-check.sh",
];

/**
 * 옛 템플릿(`templates/settings.json`)이 `.claude/hooks/` **밖**의 스크립트로 배선했다가 은퇴시킨 하네스 훅 참조 —
 * `.claude/` 상대경로(`projectAnchoredRef` 의 반환 형태).
 *
 * 왜 있나 (#746 재리뷰 B-1): 그 배선은 하네스가 깔았는데 옛 로그 몫 찾기(`legacySettingsSeed`)는 `hooks/` 아래만
 * 알아보므로 기록 밖에 남는다. update 3단계는 기록 밖 죽은 참조를 설치자 몫으로 보고 알리기만 하니(#746 리뷰
 * BLOCKER-1), 이 목록이 없으면 은퇴한 하네스 배선이 영구히 남고 화면이 그것을 "yours" 라고 부른다. update 는 이 목록의
 * 참조 중 **스크립트가 없는 것**만 걷는다(`removeRetiredHookRefs`) — 스크립트가 있으면 설치자가 스킬을 남겨 쓰는 중이다.
 *
 * **닫힌 목록이다.** 출처 = `git log -p -- templates/settings.json` 의 `$CLAUDE_PROJECT_DIR/.claude/` 앵커 command 중
 * `hooks/` 밖인 것 전부(2026-10-12 확인, 2개). 현행 템플릿 렌더는 `hooks/` 밖 핸들러를 거부하므로(`install-writes`
 * 의 settings 렌더가 throw) 앞으로 늘지 않는다. 목록 밖의 기록 밖 참조는 계속 알리기만 한다.
 */
export const RETIRED_HOOK_WIRING_REFS: ReadonlyArray<string> = [
  // 6617766 (2026-04-14, phase4b) 배선 → c8fdef1 (2026-05-03, CL-v2 observer 중복 fire 제거) 제거.
  // PreToolUse · PostToolUse 각각 matcher "*" 묶음 하나 — `observe.sh pre|post`, async.
  "skills/continuous-learning-v2/hooks/observe.sh",
  // 5defc58 (2026-04-14, wire strategic-compact) 배선 → a125453 (2026-09-13, #444 스킬 3종 은퇴) 제거.
  // PreToolUse 의 protect-files 묶음 안 두 번째 핸들러, async.
  "skills/strategic-compact/suggest-compact.sh",
];

/**
 * 은퇴한 트랙 에이전트 (ADR-129) — 이름만 남기지 않고 둘을 함께 적는다.
 *
 * - `tracks`: 깔던 트랙. 그 트랙이 기록된 설치본의 이 자리만 하네스 것이다. 그 밖의 설치본에 있는 같은 이름의 파일은 설치자 것이다.
 * - `laterBytes`: 옛 판 지문(`legacy-fingerprints.ts`, ~v26.169.0) 뒤에 배포한 판의 sha256. 둘을 합치면 배포한 판 전부다 — 은퇴했으니 더
 *   늘지 않는다. 기록의 체크섬이 여기에 없으면 옛 스캔이 적은 설치자의 바이트라, 백업하고 치운다.
 */
export const RETIRED_TRACK_AGENTS: ReadonlyArray<{
  id: string;
  tracks: string;
  laterBytes: ReadonlyArray<string>;
}> = [
  {
    id: "strategist",
    tracks: "executive|full",
    laterBytes: ["84ca97c3a7112dca91707504e6fe2f489c793a8667a4c0ff5940c83d1859988a"], // v26.200.0
  },
];

/** 이 트랙들이 예전에 깔던 은퇴한 자리(프로젝트 상대). "지금 까는 자리" 가 아니다 — 그것은 manifest 가 말한다. */
export function retiredTrackTargets(tracks: ReadonlyArray<Track>): string[] {
  return RETIRED_TRACK_AGENTS.filter((a) => anyTrack(tracks, a.tracks)).map(
    (a) => `.claude/agents/${a.id}.md`,
  );
}

/**
 * 은퇴 판정용 에이전트 id — 은퇴 목록 둘(`RETIRED_PATHS` · `RETIRED_TRACK_AGENTS`)에서 derive 한다. 대안 문구는
 * `RETIRED_AGENTS` 가 갖고, 두 쪽의 id 가 같은지는 `tests/recorded.test.ts` 가 문다.
 */
export const RETIRED_AGENT_IDS: ReadonlyArray<string> = [
  ...RETIRED_PATHS.filter((p) => p.startsWith("agents/")).map((p) =>
    p.slice("agents/".length).replace(/\.md$/, ""),
  ),
  ...RETIRED_TRACK_AGENTS.map((a) => a.id),
];

/**
 * Hooks installed for every project (parity with setup-harness.sh L815-826).
 *
 * 2026-08-02 정비 — `spec-drift-check.sh` 제거. 산문(doc-governance·ship-checklist)은 이것을
 * 차단 게이트로 적었지만 실제로는 어디에도 배선돼 있지 않았고(`templates/settings.json` 미참조),
 * 미완 체크박스가 쌓인 상태에서도 `ship` 모드가 exit 0 이었다 — 즉 설치자가 매 프로젝트에서
 * 받아 가는 것은 게이트가 아니라 게이트라는 **이름**이었다.
 *
 * 2026-08-02 정비 ② — `checkpoint-snapshot.sh` 제거. 같은 형태의 다른 결말이다: 배선이 없어
 * (`"PostToolUse": []`) 설치는 되고 **실행은 0** 이었다. 안 도는 훅은 실패 증상이 없어 프로즈로는
 * 못 잡는다 — 재발은 `tests/hook-wiring-parity.test.ts` 가 양방향으로 문다.
 *
 * 2026-08-16 정비 ③ — `mcp-pre-exec.sh` 제거(ADR-072). 앞의 둘과 달리 이건 **돌고 있었고 잘
 * 돌았다** — 지운 이유가 배선이 아니라 목적이다. 이 하네스가 파는 것은 "사용자가 AI 코딩 도구로
 * 개발을 잘하게 만드는 것"인데, MCP 서버를 새로 붙이는 순간 차단하는 훅은 그 반대로 작동한다
 * (판정 기준 = 루트 `CLAUDE.md` §판정은 목적에서 시작한다). 결정론적으로 구현됐다는 사실은
 * 목적 적합성의 증거가 아니다.
 */
// ADR-088 (#426 F-04) — UserPromptSubmit 넛지 훅이 빠졌다. 긴 프롬프트마다 "브리프로 정리하라"를
// 한 줄 붙였는데, 브리프는 위임·설계·다단계 작업에만 쓰는 것으로 문턱이 올라갔다(`objective-brief`).
// 매 프롬프트 훅은 그 문턱을 표현할 수 없다 — 길이는 규모의 증거가 아니다.
export const ALWAYS_HOOKS = ["session-start.sh", "protect-files.sh"];

// 2026-08-02 정비 (ADR-060) — north-star · gh-issue-workflow 는 uzysjung/uzys-agent-skills 로
// 이관돼 카탈로그 엔트리(`kind: "skill"`)가 됐다. 전 트랙 도달 범위는 그 엔트리의
// `any-track: 전 트랙` condition 이 이어받는다 (강등 아님).
// #492 — ECC 축(cherry-pick × plugin gating, ADR-019)이 통째로 없어졌다. 폴백 사본 7종은
// 은퇴(`RETIRED_SKILL_IDS`)했고 `ecc-plugin`·`ecc-prune` 은 카탈로그에서 빠졌다. 남은 두 상수는
// 우리가 직접 쓰는 스킬의 자리다 — 빈 목록이면 아래 루프가 0회 돌아 엔트리를 안 만든다.
const COMMON_SKILL_DIRS: string[] = [];
const DEV_SKILL_DIRS: string[] = [];

// #602 — ui-visual-review 는 INTERNAL_BUNDLED_SKILL_IDS 로 이동(4CLI 배선). 스펙의
// selectedInternalSkills 가 UI 트랙 조건을 건다 — 여기 별도 루프는 .claude/ 만 깔던 누수의 원천이었다.

/**
 * CLI 중립 자산인가 — `.uzys-agent-harness/` 아래는 4개 CLI 와 사람이 함께 쓰는 슬롯이다
 * (install log 와 같은 디렉터리, ADR-050). claude 를 고르지 않은 설치에도 이 자산들은 깔린다.
 *
 * 접두사에서 derive 하는 이유: 대상 목록을 두 번 적으면 그 사본이 다음 drift 서식지가 된다.
 * 아래 두 entry 의 주석이 이미 "CLI 중립 슬롯"이라 적고 있었는데 배선만 그러지 못했다.
 */
export function isCliNeutralTarget(target: string): boolean {
  return target.startsWith(`${INSTALL_LOG_DIR}/`);
}

/** Build the full asset manifest for the given spec. */
export function buildManifest(spec: AssetSpec): AssetEntry[] {
  const m: AssetEntry[] = [];

  // Rules
  for (const r of resolveRules(spec)) {
    m.push({
      source: `rules/${r}.md`,
      target: `.claude/rules/${r}.md`,
      type: "file",
      applies: all,
    });
  }

  // 2026-08-16 — `commands/ecc` 8종 삭제 (ADR-073). ADR-019 는 이것을 "ECC 플러그인을 안 고른
  // 사람도 같은 명령을 쓰게" 하는 opt-out 폴백으로 넣었는데, 8개 중 **2개**(`e2e`·`eval`)가
  // 플러그인 에이전트(`everything-claude-code:*`)를 직접 불러 폴백 상황에서 아예 못 돌았다.
  // 나머지 6개는 돌았지만 플러그인이 여섯을 모두 제공하므로 폴백을 기본값에 둘 이유가 없다.
  //   2026-08-18 정정(#338) — 이 주석과 ADR-073 Context 는 "5개가 안 고른 자산을 가리킨다"로
  //   적고 있었다. 그중 셋이 부르던 학습 스킬은 같은 `!s.withEcc` 조건으로 **함께 깔리는**
  //   C2 항목이었다 — "별도 opt-in 스킬이라 대개 없다"가 틀렸다. 결정은 유지, 숫자만 정정.
  //   (그 스킬은 ADR-088 에서 은퇴했다 — 명령 템플릿도 이미 없다.)
  //   #492 — `ecc-plugin`·`ecc-prune` 자산도 카탈로그에서 빠져 ECC 축 자체가 없다.

  // 하네스 앵커 — **프로젝트 루트**에 하네스 소유 파일로 나간다 (P5 · ADR-060).
  // 루트 `CLAUDE.md` 는 사용자 것이고, 거기엔 이 파일을 끌어오는 `@import` 한 줄만 들어간다
  // (`project-claude-merge.ts` upsertHarnessImport). 파일명은 그 모듈이 SSOT.
  m.push({
    source: "CLAUDE.md",
    target: HARNESS_ANCHOR_FILE,
    type: "file",
    applies: all,
  });

  // Server-side git guards. Target is CLI-neutral on purpose — a repository rule protects the
  // default branch for every CLI and every human at once, so it does not belong under `.claude/`.
  // Same directory as the install log (ADR-050), which is already the CLI-agnostic slot.
  m.push({
    source: "scripts/protect-branch.sh",
    target: ".uzys-agent-harness/protect-branch.sh",
    type: "file",
    applies: all,
  });

  // SPEC/TODO drift 탐지기. **훅이 아니라 명시 호출 스크립트다** — 자동 발화 경로가 없는 것이
  // 정직한 상태이고(옛 훅 판본이 죽은 이유가 배선 없는 훅 라벨이었다), 호출 지점은 배포판 룰
  // 둘이 적는다: ship-checklist 의 SPEC/PRD 정합성 항목(exit 2 = 차단) · doc-governance 검증
  // 게이트 절. 타깃은 protect-branch 와 같은 CLI 중립 슬롯 — 문서 drift 는 4개 CLI 와 사람이
  // 함께 보는 관심사라 `.claude/` 아래가 아니다.
  m.push({
    source: "scripts/spec-drift-check.sh",
    target: ".uzys-agent-harness/spec-drift-check.sh",
    type: "file",
    applies: all,
  });

  // 부정 결론("없다"·"안 된다")의 대조군 강제기. 룰 `cli-development` 이 세 규약을 프로즈로 적고
  // 있었는데 같은 실수가 계속 났다 — 프로즈는 사람이 매번 기억해야 하고, 기억해야 하는 규약은
  // 규약이 아니다. 타깃이 CLI 중립 슬롯인 이유는 protect-branch·spec-drift-check 과 같다:
  // 검증 규율은 4개 CLI 와 사람이 함께 쓰는 관심사라 `.claude/` 아래가 아니다.
  m.push({
    source: "scripts/check-absence.sh",
    target: ".uzys-agent-harness/check-absence.sh",
    type: "file",
    applies: all,
  });

  // Agents (본 프로젝트)
  for (const a of CORE_AGENTS) {
    m.push({
      source: `agents/${a}.md`,
      target: `.claude/agents/${a}.md`,
      type: "file",
      applies: all,
    });
  }
  for (const a of DEV_AGENTS) {
    m.push({
      source: `agents/${a}.md`,
      target: `.claude/agents/${a}.md`,
      type: "file",
      applies: dev,
    });
  }
  // ADR-090 (#452) — 도메인 트랙을 고른 설치에만.
  for (const [a, pattern] of TRACK_AGENTS) {
    m.push({
      source: `agents/${a}.md`,
      target: `.claude/agents/${a}.md`,
      type: "file",
      applies: onTracks(pattern),
    });
  }

  // Common skill directories
  // #409 — 스킬은 **전부 디렉터리 단위**로 등록한다. 파일 단위 예외가 하나 있었고 사고를 냈다:
  // 스킬 경로를 다루는 코드가 "항상 디렉터리"를 가정해 뒤에 `/SKILL.md` 를 붙여 없는 경로를 만들고,
  // 상주 계측이 **조용히 0으로 셌다**(ADR-083). 파일 단위는 `references/` 를 나중에 붙여도 배포에서
  // 조용히 빠진다. 새 스킬도 디렉터리 단위로 더한다.
  for (const sd of COMMON_SKILL_DIRS) {
    m.push({
      source: `skills/${sd}`,
      target: `.claude/skills/${sd}`,
      type: "dir",
      applies: all,
    });
  }
  // v26.87.0 — internal bundled skills (uzys 1st-party templates: dev-method + opt-in advisors,
  // v26.95.0). Whole-dir copy so sidecar files ship too (e.g. gemini-consult/scripts/gemini-ask.sh).
  // Gated on `selectedInternalSkills` (installer computes it via isAssetSelected) — NOT track alone —
  // so a wizard uncheck / `--without <id>` drops the copy, and opt-in ones copy only when selected.
  for (const sd of INTERNAL_BUNDLED_SKILL_IDS) {
    m.push({
      source: `skills/${sd}`,
      target: `.claude/skills/${sd}`,
      type: "dir",
      // #602 — selectedInternalSkills 가 SSOT(위저드 해제·--without 반영). `tracks` 만 담긴
      // 스펙(listBaselineTargets·위저드 1단계 등)에서는 카탈로그 조건으로 판정한다 —
      // buildAssetSpec 와 같은 isAssetSelected 라 두 번 적는 사본이 아니라 같은 원천이다.
      applies: (s) =>
        s.selectedInternalSkills !== undefined
          ? s.selectedInternalSkills.includes(sd)
          : // #602 폴백은 트랙 추종 번들 스킬 한정 — 카탈로그 옵트인(compaction-handoff 등)은
            // 선택 목록 없이는 깔리지 않는다(위저드 해제·--without 의 SSOT 를 우회하는 금이 된다).
            sd === "ui-visual-review" &&
            isAssetSelected(sd, { tracks: s.tracks, options: { withCodexTrust: false } }),
    });
  }
  for (const sd of DEV_SKILL_DIRS) {
    m.push({
      source: `skills/${sd}`,
      target: `.claude/skills/${sd}`,
      type: "dir",
      applies: dev,
    });
  }

  // Hooks
  for (const h of ALWAYS_HOOKS) {
    m.push({
      source: `hooks/${h}`,
      target: `.claude/hooks/${h}`,
      type: "file",
      applies: all,
    });
  }

  // settings.json
  m.push({
    source: "settings.json",
    target: ".claude/settings.json",
    type: "file",
    applies: all,
  });

  // Project root CLAUDE.md — handled outside manifest by `mergeProjectClaude`
  // (single/multi/full tracks all merged from fragments in installer.ts).

  return m;
}
