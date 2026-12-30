// prompts.ts is a thin adapter over @clack/prompts. It deliberately contains
// no transformation logic — interactive.ts owns the business rules. This file
// is excluded from coverage in vitest.config.ts (justification at exclude line).

import {
  cancel,
  confirm,
  groupMultiselect,
  intro,
  isCancel,
  log,
  multiselect,
  outro,
  select,
} from "@clack/prompts";
import {
  type BaselineKind,
  type BaselineTarget,
  listBaselineTargets,
  withBaselineHints,
} from "./baseline-targets.js";
import { CATEGORIES, CATEGORY_TITLES, type Category } from "./categories.js";
import { CLI_BASE_SORT_ORDER } from "./cli-targets.js";
import { assetTrustTier, EXTERNAL_ASSETS } from "./external-assets.js";
import {
  buildRouterChoices,
  describeInstall,
  type InstallRecordView,
  type RouterAction,
} from "./router.js";
import type { DetectedInstall } from "./state.js";
import {
  type CliBase,
  type CliTargets,
  type OptionFlags,
  TRACKS,
  type Track,
  UNLISTED_TRACKS,
  UPDATE_GROUPS,
  type UpdateGroup,
} from "./types.js";
import { stepLabel, type WizardStep } from "./wizard-steps.js";

/**
 * v26.54.0 — All-in-one install-targets value scheme.
 * groupMultiselect 의 단일 string value 에 두 source 통합:
 *   - `option:<key>` → OPTION_DEFS 의 manifest-영향 build option (현재 빈 배열 — 아래 OPTION_DEFS 참조)
 *   - `asset:<id>` → EXTERNAL_ASSETS 의 외부 자산
 * 다른 OptionFlags 항목 (withGsd, withEcc, withPrune, withTob — 전부 삭제됨,
 * withAddyAgentSkills, withSuperpowers, withWshobsonAgents, withOpenspec, withBmad) 은
 * EXTERNAL_ASSETS 에 1:1 자산이 있어
 * 자산 체크 → userOverride.forceInclude 로 처리. UI 중복 표시 없음.
 */
export type InstallTargetId = `option:${keyof OptionFlags}` | `asset:${string}`;

export interface Prompts {
  intro: (msg: string) => void;
  outro: (msg: string) => void;
  cancel: (msg: string) => void;
  /** #595 — 흐름을 멈추지 않는 안내 한 덩어리(기록 없는 흔적). 없는 구현은 생략한다. */
  note?: (msg: string) => void;

  /**
   * v26.65.0 — step optional 두 번째 인자. 호출자가 `WIZARD.TRACKS` 전달 시 message 에
   * "Step N/M — Select Track(s)" 형식 indicator 자동 삽입. 미전달 시 prefix 없이 raw label.
   */
  selectTracks: (
    initial?: Track[],
    step?: WizardStep,
    /**
     * #533 — 이미 깔린 트랙. 라벨에 `● installed` 를 붙이고 체크된 채로 시작한다. **잠금은 화면이
     * 아니라 `interactive.ts` 의 합집합이 한다**(D4) — clack 의 `a`(전체 토글)·`i`(반전)가 항목을
     * 풀 수 있고, `disabled` 는 체크 표시 없이 취소선으로 그려져 "없는 것"처럼 읽힌다(실측 1.3.0).
     */
    installed?: ReadonlyArray<Track>,
  ) => Promise<Track[] | null>;
  /** v0.7.0 — single select → multiselect (3 base 체크박스). default `["claude"]`. */
  selectCli: (
    initial?: CliTargets,
    step?: WizardStep,
    /** #533 — 이미 깔린 CLI. `selectTracks` 의 `installed` 와 같은 규약(표시만 — 잠금은 합집합). */
    installed?: ReadonlyArray<CliBase>,
  ) => Promise<CliTargets | null>;
  /** #533 (D2) — `record` 는 메뉴 머리글이 읊는 설치 기록. */
  selectAction: (state: DetectedInstall, record: InstallRecordView) => Promise<RouterAction | null>;
  confirmInstall: (summary: string) => Promise<boolean | null>;
  /**
   * #480 — update 위저드의 "무엇을 갱신할까" 체크박스. 옵셔널: 없는 구현(테스트 픽스처)은 전부
   * 갱신으로 읽는다. null = 취소.
   */
  selectUpdateGroups?: () => Promise<UpdateGroup[] | null>;

  /**
   * v26.54.0 — Step 3 (all-in-one). EXTERNAL_ASSETS + 표시-대상 OPTION_DEFS 를
   * 카테고리 그룹화. 추천 ✓ pre-check. ESC → null (silent back).
   * v26.61.0 — recap (tracks/cli) 추가. alt screen 안에서 동작 — terminal scrollback
   *   본질 차단 → wizard scroll 시 cursor highlight 항상 visible.
   * #850 — 첫 페이지 ESC 는 `{ back }` 으로 그때까지 페이지에서 확정한 편집을 돌려준다. 위저드가 그것을
   *   다음 진입의 초기값으로 쓴다(리셋은 트랙 변경 때만 — confirm ESC 로 돌아오는 경로와 같다). null 도 뒤로다.
   */
  selectInstallTargets: (
    initialChecked: ReadonlyArray<InstallTargetId>,
    step: { current: number; total: number },
    recap?: {
      tracks: ReadonlyArray<Track>;
      cli: CliTargets;
      /**
       * v26.125.0 — 이미 설치된 target id (표시 전용 마커). 체크를 풀어도 제거되지 않는다 —
       * 제거는 `agent-harness uninstall` 을 따로 실행한다 (사용자 결정 2026-07-19).
       */
      installed?: ReadonlyArray<string>;
    },
  ) => Promise<ReadonlyArray<InstallTargetId> | InstallTargetsBack | null>;
}

/** #850 — Step 3 첫 페이지 ESC(Step 2 로 뒤로). `back` = 그때까지 페이지에서 확정한 선택. */
export interface InstallTargetsBack {
  back: ReadonlyArray<InstallTargetId>;
}

export const TRACK_LABELS: Record<Track, string> = {
  // #533 — base 는 모든 dev 트랙에 이미 들어 있다(dev 트랙 8종 ∪ base = 추가 파일 0, 설계 §5 실측).
  // 함께 골라도 해는 없어 막지 않고(사용자 결정 2026-09-27), 그 사실만 라벨로 알린다.
  base: "base — no stack yet — every dev track already includes it",
  tooling: "tooling — Bash + Markdown meta-project",
  "csr-supabase": "csr-supabase — Vite + React + Supabase",
  "csr-fastify": "csr-fastify — Vite + React + Fastify",
  "csr-fastapi": "csr-fastapi — Vite + React + FastAPI",
  "ssr-htmx": "ssr-htmx — htmx + FastAPI (Python) + daisyUI",
  "ssr-htmx-fastify": "ssr-htmx-fastify — htmx + Fastify (Node) + daisyUI",
  "ssr-htmx-hono": "ssr-htmx-hono — htmx + Hono (TypeScript) + daisyUI",
  "ssr-nextjs": "ssr-nextjs — Next.js (App Router)",
  data: "data — Python data / DuckDB / PySide6",
  executive:
    "executive — proposals / DD / pitch, other non-dev work (document skills: Claude Code only)",
  full: "full — all dev capabilities",
  "project-management": "project-management — PM work (common rules & skills only)",
  "growth-marketing": "growth-marketing — marketing work (common rules & skills only)",
};

interface OptionDef {
  key: keyof OptionFlags;
  label: string;
  hint: string;
  category: Category;
  source: string;
}

/**
 * v26.54.0 — 표시 대상 OPTION_DEFS.
 * v26.81.0 (ADR-022) — **빈 배열로 소멸**. 마지막 항목(withTauri)이 내부
 * 자산(tauri-desktop — EXTERNAL_ASSETS `kind:"internal"`)으로 흡수돼 wizard 의
 * `option:` 특례가 사라짐. 자산 선택은 전부 `asset:<id>` 경로. 잔존 동작 옵션(D16 글로벌
 * 4종/prune)은 wizard 미노출 (CLI `--with-*` 동작 플래그 전용 — 기존과 동일).
 */
export const VISIBLE_OPTION_DEFS: ReadonlyArray<OptionDef> = [];

export const CLI_BASE_LABELS: Record<CliBase, string> = {
  claude: "Claude Code",
  codex: "Codex (OpenAI)",
  opencode: "OpenCode (anomalyco)",
  antigravity: "Antigravity (Google)",
};

/**
 * v26.78.1 — Step 3 wizard page layout (SSOT). 카테고리를 페이지로 묶어 clack
 * groupMultiselect 의 maxItems 한계(페이지당 옵션 ≤ ~30)를 우회.
 *
 * ⚠️ drift 가드 (no-false-ship): 모든 Category 는 정확히 한 페이지에 등장해야 한다.
 * 누락 시 해당 카테고리 자산이 wizard 에서 선택 불가가 되어 "출하 거짓 광고"가 된다
 * (v26.78.0 understanding 누락 회귀 — pages 가 selectInstallTargets 안에 하드코딩되어
 * CATEGORIES 추가와 drift). 아래 assertPagesCoverAllCategories 가 모듈 로드 시점에
 * 강제 — 신규 카테고리 미배치 시 즉시 throw. (tests/wizard-page-parity.test.ts 가 이중 가드)
 *
 * v26.99.0 — Dev 단일 페이지가 37행(옵션 32 + 헤더 5)으로 위 "≤ ~30" 제약을 스스로 위반하고
 * 있었다(실측). 터미널을 넘겨 스크롤이 생기는 것이 사용자가 보고한 "선택 row 가 너무 많다"의
 * 실제 메커니즘. → Dev 를 도메인(Core)과 도구(Tools)로 분할. 번들링(아래 DEV_METHOD_BUNDLE)만으론
 * 33행이라 부족했다 — Dev 32항목 중 dev-method 는 4개뿐이고, 번들 row 는 workflow 에 렌더되어
 * Dev 페이지에 남지 않으므로 37-4=33. ADR-028.
 *
 * 페이지 묶음 (전 페이지 ≤ 30 행):
 *   Page 1: Dev Core     — frontend + backend + data                (20행)
 *   Page 2: Dev Tools    — dev-tools + understanding                (13행)
 *   Page 3: Business     — business (documents)                     ( 9행)
 *   Page 4: Visual&Media — visual-media (slides·diagrams·motion·video) (10행)
 *   Page 5: Workflow     — workflow (방법론 스킬 포함)                (10행)
 */
export interface InstallTargetPage {
  label: string;
  cats: ReadonlyArray<Category>;
  /**
   * 2026-08-16 — 이 페이지가 렌더하는 **트랙 baseline** 종류. 외부 자산 카테고리와 별도 축이다:
   * `cats` 는 `EXTERNAL_ASSETS` 를 보고, 이쪽은 `manifest.ts` 가 트랙에서 유도하는 설치 대상을
   * 본다. 한 축에 섞으면 `assertPagesCoverAllCategories` 의 전수 가드가 baseline 을 미배치
   * 카테고리로 오인한다.
   */
  baseline?: ReadonlyArray<BaselineKind>;
}

export const INSTALL_TARGET_PAGES: ReadonlyArray<InstallTargetPage> = [
  // 2026-08-16 — 트랙이 고르는 자산을 **맨 앞에서** 전부 보여준다. 그전까지 이 항목들은 화면에
  // 한 번도 안 나온 채 깔렸고, 사용자는 설치가 끝난 뒤 요약에서 처음 봤다.
  //
  // 2페이지로 나눈 근거는 실측이다: 최대 트랙(`full`)이 32항목(당시 실측 — rules 6 · agents 9 · hooks 3 ·
  // skills 14)이라 clack groupMultiselect 의 "페이지당 ≤ ~30행" 제약을 한 페이지로는 못 지킨다.
  // 가르는 축은 역할이다 — 정책·가드가 한쪽, 실행 능력이 다른 쪽.
  { label: "Track baseline — Rules & Hooks (정책·가드)", cats: [], baseline: ["rules", "hooks"] },
  {
    label: "Track baseline — Agents & Skills (에이전트·스킬)",
    cats: [],
    baseline: ["agents", "skills"],
  },
  { label: "Dev Core (Frontend · Backend · Data)", cats: ["frontend", "backend", "data"] },
  { label: "Dev Tools (Security · Quality · Understanding)", cats: ["dev-tools", "understanding"] },
  { label: "Business (PM · Executive · Documents)", cats: ["business"] },
  // v26.85.0 — 코드-퍼스트 비주얼/미디어 제작 (용도별 섹션, 전부 opt-in).
  { label: "Visual & Media (Slides · Diagrams · Motion · Video)", cats: ["visual-media"] },
  { label: "Workflow", cats: ["workflow"] },
];

/**
 * #421 ② (사용자 결정 2026-09-20, ADR-092 — ADR-028 ⓐ 대체) — 방법론 스킬은 **개별 행**으로 렌더한다.
 * 전에는 5종을 "uzys 하네스 방법론 N종" 한 행으로 접었는데(ADR-028), 하나만 빼고 싶어도 못 빼고
 * 각각의 쓸모가 다른데 설명이 한 줄뿐이었다. 다섯 전부 기본 체크(has-dev-track)는 그대로다.
 */
export interface PageItem {
  value: string;
  label: string;
  hint?: string;
}

/**
 * v26.99.0 (ADR-028) — Step 3 한 페이지의 group/item 구성. clack 의존 0 인 순수 함수.
 *
 * `selectInstallTargets` 안의 클로저였으나 export 로 승격했다 (SOD 리뷰 Important #2):
 * **이 함수가 dev-method 스킬 전원을 wizard 에서 도달 가능하게 만드는 유일한 코드**인데, 테스트가
 * 하나도 닿지 않았다. `wizard-page-parity` 는 "자산의 **카테고리**가 페이지에 있다"만 보는데,
 * 구성원은 자기 카테고리에서 필터링되고 번들 row 로만 대표되므로 그 단언은 이제 구성원에 대해
 * 비논리(non sequitur)다 — 번들 row 블록을 지워도 parity 는 통과하고 CI 는 green 인 채
 * 구성원이 **어디서도 선택 불가**가 된다. v26.78.0 거짓출하의 정확한 재현이다.
 * (`prompts.ts` 는 coverage 제외 대상이라 커버리지 수치도 이 코드에 대해 아무 보장을 못 준다.)
 */
const BASELINE_TITLES: Record<BaselineKind, string> = {
  rules: "Rules — 상시 상주하는 대원칙 (4 CLI 전부에 설치)",
  hooks: "Hooks — 결정론적 가드 (해제하면 settings.json 배선도 함께 빠진다)",
  agents: "Agents — 독립 레인 (리뷰·검증)",
  skills: "Skills — 필요할 때 열리는 작업 절차",
};

export function buildPageGroups(
  cats: ReadonlyArray<Category>,
  initialSet: ReadonlySet<string>,
  /**
   * v26.125.0 — 이미 설치된 target id. 라벨에 `● installed` 마커만 붙인다.
   * **체크 상태와 별개다** — 체크는 "이번에 설치할 것", 마커는 "이미 있는 것"이고,
   * 체크를 풀어도 제거되지 않는다(제거는 `uninstall` 을 따로 실행).
   */
  installedSet: ReadonlySet<string> = new Set(),
  /**
   * 2026-08-16 — 이 페이지에 렌더할 트랙 baseline. 호출자가 트랙에서 유도해 넘긴다 —
   * 여기서 다시 고르면 화면과 설치가 서로 다른 목록을 보게 된다.
   */
  baselineKinds: ReadonlyArray<BaselineKind> = [],
  baselineTargets: ReadonlyArray<BaselineTarget> = [],
  /** #647 — 이번에 고른 CLI 집합(agents 프리체크의 도달 불가 고지용). 기본은 claude 단독(기존 호출 호환). */
  cliSet: ReadonlySet<string> = new Set(["claude"]),
): { groups: Record<string, PageItem[]>; flatItems: PageItem[] } {
  const installedMark = (value: string): string => (installedSet.has(value) ? "  ● installed" : "");
  const groups: Record<string, PageItem[]> = {};
  const flatItems: PageItem[] = [];
  for (const kind of baselineKinds) {
    const items: PageItem[] = baselineTargets
      .filter((t) => t.kind === kind)
      .map((t) => {
        // #647 — agents 는 .claude/ 전용 자리다. claude 를 안 고른 조합에서 프리체크로 보이기만
        // 하면 "고른 것 19개"에 세다가 0개가 깔리는 무음 불일치가 된다 — 외부 자산의
        // "outside reach" 공개와 같은 한 줄로 사유를 밝힌다(체크 상태는 그대로: 최종 결정은 사용자).
        const claudeOnlyNote =
          t.kind === "agents" && !cliSet.has("claude")
            ? "  ⚠ claude 전용 — 이 CLI 조합에서는 설치되지 않는다"
            : "";
        return {
          value: t.id,
          label: `    ${t.name}${installedMark(t.id)}${claudeOnlyNote}`,
          ...(t.hint ? { hint: t.hint } : {}),
        };
      });
    if (items.length === 0) continue;
    groups[BASELINE_TITLES[kind]] = items;
    flatItems.push(...items);
  }
  for (const cat of cats) {
    const items: PageItem[] = [];
    for (const o of VISIBLE_OPTION_DEFS.filter((d) => d.category === cat)) {
      items.push({
        value: `option:${o.key}`,
        // v26.62.3 — group header 와 옵션 사이 시각 hierarchy 강화. label prefix 4 space.
        label: `    ${o.label}  [${o.source}]${installedMark(`option:${o.key}`)}`,
        hint: o.hint,
      });
    }
    // v26.71.0 (PRD v26-71) — tier 우선 정렬 (official → vetted → experimental) + 배지.
    const tierOrder = { official: 0, vetted: 1, experimental: 2 } as const;
    // #421 ② — 방법론 스킬도 개별 행(ADR-092). 카탈로그 description 이 그대로 hint 가 된다.
    const catAssets = [...EXTERNAL_ASSETS.filter((x) => x.category === cat)].sort(
      (a, b) => tierOrder[assetTrustTier(a.id)] - tierOrder[assetTrustTier(b.id)],
    );
    for (const a of catAssets) {
      const tier = assetTrustTier(a.id);
      const badge =
        tier === "official"
          ? "  ★ official"
          : tier === "experimental"
            ? // #713 — 트랙 기본으로 체크된 experimental(트랙 표의 railway 행)을 "opt-in" 이라 부르면 화면이 체크 상태와 어긋난다.
              //   이미 깔린 것은 `● installed` 가 말하므로 여기서는 이번 트랙의 기본만 가른다.
              initialSet.has(`asset:${a.id}`) && !installedSet.has(`asset:${a.id}`)
              ? "  ⚠ experimental (default on your tracks)"
              : "  ⚠ experimental (opt-in)"
            : "";
      items.push({
        value: `asset:${a.id}`,
        label: `    ${a.id}  [${a.source}]${badge}${installedMark(`asset:${a.id}`)}`,
        hint: a.description,
      });
    }
    if (items.length === 0) continue;
    const selectedInCat = items.filter((it) => initialSet.has(it.value)).length;
    const header = `${CATEGORY_TITLES[cat]}  [${selectedInCat}/${items.length} ✓ default]`;
    groups[header] = items;
    flatItems.push(...items);
  }
  return { groups, flatItems };
}

/**
 * 모든 Category 가 정확히 한 페이지에 등장하는지 모듈 로드 시 검증.
 * 누락(미배치) 또는 중복(2개 페이지)이면 throw — 값싼 fail-loud pre-flight.
 */
function assertPagesCoverAllCategories(pages: ReadonlyArray<InstallTargetPage>): void {
  const counts = new Map<Category, number>();
  for (const page of pages) {
    for (const cat of page.cats) counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  const missing = CATEGORIES.filter((c) => !counts.has(c));
  const duplicated = CATEGORIES.filter((c) => (counts.get(c) ?? 0) > 1);
  if (missing.length > 0 || duplicated.length > 0) {
    throw new Error(
      `INSTALL_TARGET_PAGES drift vs CATEGORIES — missing=[${missing.join(", ")}] ` +
        `duplicated=[${duplicated.join(", ")}]. 모든 카테고리는 정확히 한 페이지에 배치해야 한다 ` +
        `(no-false-ship: wizard 미노출 = 거짓 광고).`,
    );
  }
}

assertPagesCoverAllCategories(INSTALL_TARGET_PAGES);

/**
 * v26.58.1 — Wizard viewport size. clack 의 limitOptions 가 maxItems 안에서만
 * cursor follow + ↕ ... indicator. 미지정 시 Infinity → terminal height 초과 시
 * 위 항목이 scrollback 으로 밀려 selected indicator 안 보임 (사용자 보고된 문제).
 *
 * rowPadding 10 = message line + status footer + safety margin.
 * floor 8 = 너무 작아도 최소한의 viewport 보장.
 */
function viewportItems(itemCount: number): number {
  const rows = process.stdout.rows ?? 24;
  return Math.max(8, Math.min(itemCount, rows - 10));
}

export const defaultPrompts: Prompts = {
  intro: (msg) => intro(msg),
  outro: (msg) => outro(msg),
  cancel: (msg) => cancel(msg),
  note: (msg) => log.warn(msg),

  selectTracks: async (initial, step, installed = []) => {
    // v26.65.0 — step indicator SSOT (wizard-steps.ts). 5-step (1 tracks · 2 cli · 3 targets · 4 confirm · 5 installing — #560 Scope 단계 삭제).
    const locked = new Set<Track>(installed);
    // 목록에서 내린 트랙(ADR-129)은 이미 깔렸거나 골라 둔 설치자에게만 보인다
    const shown = (t: Track): boolean =>
      !UNLISTED_TRACKS.includes(t) || locked.has(t) || initial?.includes(t) === true;
    const result = await multiselect({
      message:
        locked.size > 0
          ? `${stepLabel(step, "Tracks")}   (● installed = already here, locked · check a new one to add its rules · agents · skills)`
          : stepLabel(step, "Select Track(s)"),
      options: TRACKS.filter(shown).map((t) => ({
        value: t,
        label: locked.has(t) ? `${TRACK_LABELS[t]}   ● installed` : TRACK_LABELS[t],
      })),
      ...(initial ? { initialValues: initial } : {}),
      maxItems: viewportItems(11),
      required: true,
    });
    return isCancel(result) ? null : (result as Track[]);
  },

  selectCli: async (initial, step, installed = []) => {
    const initialValues: CliBase[] = initial && initial.length > 0 ? [...initial] : ["claude"];
    const locked = new Set<CliBase>(installed);
    const label = (c: CliBase): string =>
      locked.has(c) ? `${CLI_BASE_LABELS[c]}   ● installed` : CLI_BASE_LABELS[c];
    const result = await multiselect({
      message:
        locked.size > 0
          ? `${stepLabel(step, "CLIs")}     (● installed = locked — remove one with Uninstall · check another to install its files)`
          : stepLabel(step, "Target CLI(s)"),
      options: [
        { value: "claude" as const, label: label("claude") },
        { value: "codex" as const, label: label("codex") },
        { value: "opencode" as const, label: label("opencode") },
        { value: "antigravity" as const, label: label("antigravity") },
      ],
      initialValues,
      required: true,
    });
    if (isCancel(result)) return null;
    return [...(result as CliBase[])].sort(
      (a, b) => CLI_BASE_SORT_ORDER[a] - CLI_BASE_SORT_ORDER[b],
    );
  },

  selectAction: async (state, record) => {
    const result = await select({
      message: describeInstall(state, record),
      options: buildRouterChoices(state, record).map((c) => {
        const label = c.enabled ? c.label : `${c.label} [disabled]`;
        // disabled:true → clack 이 cursor skip + strikethrough (선택 자체 차단).
        return {
          value: c.value,
          label,
          ...(c.hint ? { hint: c.hint } : {}),
          ...(c.enabled ? {} : { disabled: true }),
        };
      }),
    });
    return isCancel(result) ? null : (result as RouterAction);
  },

  selectUpdateGroups: async () => {
    const result = await multiselect({
      message: "What to update  (space = toggle · your edits are always backed up)",
      options: [
        { value: "skills" as const, label: "Skills", hint: "installed bundled skills → latest" },
        {
          value: "new-skills" as const,
          label: "New skills",
          hint: "bundled skills added since your install",
        },
        {
          value: "rules" as const,
          label: "Rules · agents · commands",
          hint: "your edited files → *.backup-<time>",
        },
        {
          value: "anchor" as const,
          label: "CLAUDE-uzys-harness.md anchor",
          hint: "your edited anchor → *.backup-<time>",
        },
        {
          value: "hooks" as const,
          label: "Hooks · settings.json",
          hint: "harness hook wiring · dead refs reported, not removed",
        },
        {
          value: "external" as const,
          label: "Codex / OpenCode / Antigravity + external skills",
          hint: "rendered artifacts + npx skills",
        },
      ],
      initialValues: [...UPDATE_GROUPS],
      required: true,
    });
    return isCancel(result) ? null : (result as UpdateGroup[]);
  },

  confirmInstall: async (summary) => {
    const result = await confirm({
      message: `${summary}\n\nProceed?`,
      initialValue: true,
    });
    return isCancel(result) ? null : result;
  },

  selectInstallTargets: async (initialChecked, step, recap) => {
    // v26.62.2 — groupMultiselect 복귀 + page paginate.
    //   v26.62.1 에서 multiselect + disabled separator 시도 → clack 가 disabled option 에
    //   체크박스 강제 + dim/strikethrough 효과 → 카테고리 헤더가 "옵션 같지만 선택 불가"
    //   처럼 보여 사용자 보고. groupMultiselect 의 group header 는 라이브러리에서 본래
    //   설명 라인 형태로 자연 표시 → 시각 명료.
    //
    //   maxItems 한계 (GroupMultiSelectPrompt 미지원) 는 page 묶음으로 cover:
    //   한 page 안 옵션 ≤ ~30 → 사용자 iTerm2 (30+ rows) 환경에서 fit. 매우 작은 terminal
    //   (< 25 rows) 한계는 follow-up.
    //
    // 페이지 정의 = 모듈 스코프 INSTALL_TARGET_PAGES (SSOT, 카테고리 전수 가드됨).
    const pages = INSTALL_TARGET_PAGES;
    // 트랙에서 유도한다 — 화면과 설치가 같은 목록을 보게 하는 유일한 방법이다.
    // #421 — 이름만으로는 체크를 풀지 말지 판단할 수 없다. 파일에서 뽑은 한 줄을 붙인다.
    const baselineTargets = withBaselineHints(listBaselineTargets({ tracks: recap?.tracks ?? [] }));
    const initialSet = new Set<string>(initialChecked);
    const collected = new Set<string>(initialChecked);

    const recapLine = recap
      ? `Tracks: ${recap.tracks.join(", ")}  ·  CLIs: ${recap.cli.join(", ")}`
      : "";
    // v26.125.0 — 마커 전용. 체크 상태와 별개이며, 체크를 풀어도 제거되지 않는다.
    const installedSet = new Set<string>((recap?.installed ?? []) as ReadonlyArray<string>);

    // alt screen for the whole Step 3 loop. page 전환 시 buffer 안에서 redraw.
    process.stdout.write("\x1b[?1049h");
    let resultIds: ReadonlyArray<InstallTargetId> | null = null;
    let aborted = false;
    try {
      let pageIdx = 0;
      // 이동 방향. 빈 페이지 건너뛰기가 이걸 따라간다 — 아래 주석 참조.
      let dir: 1 | -1 = 1;
      while (pageIdx < pages.length) {
        const page = pages[pageIdx];
        if (!page) break;
        const { groups, flatItems } = buildPageGroups(
          page.cats,
          initialSet,
          installedSet,
          page.baseline ?? [],
          baselineTargets,
          new Set(recap?.cli ?? []),
        );
        // 항목이 0개인 페이지는 건너뛴다 — 빈 화면에서 Enter 를 치게 만들 이유가 없다.
        //
        // **오늘 이 분기는 도달하지 않는다**(독립 리뷰 실측). `listBaselineTargets` 는 `tracks`
        // 만 보고 `spec.cli` 를 아예 안 받으므로 "CLI 조합 때문에 비는 페이지"는 없다 — codex
        // 단독 설치도 24행을 다 렌더한다. 실제 하한은 구조적이다: `COMMON_RULES`(3)·
        // `ALWAYS_HOOKS`(3)가 `applies: all` 이라 페이지 0 은 어떤 트랙에서도 6항목 아래로
        // 안 내려가고, 페이지 1 도 전 트랙 최소 9항목이다. 트랙이 자산을 다 잃으면 살아난다.
        //
        // **이동 방향을 따라간다.** 앞으로만 건너뛰면 빈 페이지가 일방통행 문이 된다 — 뒤에서
        // ESC 로 돌아온 사용자를 다시 앞으로 밀어내 Step 2 로 나갈 길이 사라진다.
        if (flatItems.length === 0) {
          pageIdx += dir;
          if (pageIdx < 0) {
            aborted = true; // 뒤로 건너뛰다 첫 페이지를 지났다 = Step 2 로
            break;
          }
          continue;
        }
        const selectedNow = flatItems.filter((it) => collected.has(it.value)).map((it) => it.value);
        const pageDefault = flatItems.filter((it) => initialSet.has(it.value)).length;
        const totalSelected = collected.size;
        const message = [
          `Step ${step.current}/${step.total}  ·  Page ${pageIdx + 1}/${pages.length}  ·  ${page.label}`,
          recapLine ? `  ${recapLine}` : "",
          `  Selected so far: ${totalSelected} items  ·  This page default ✓ ${pageDefault}/${flatItems.length}`,
          // 마커의 뜻을 화면에서 바로 알려준다 — 체크 해제를 제거로 오해하는 것이 이 화면의
          // 원래 문제였으므로, 마커가 보일 때는 제거 경로를 같은 자리에서 말한다.
          installedSet.size > 0
            ? "  ● installed = 이미 설치됨 · 체크 해제해도 제거되지 않는다 (제거: Uninstall 메뉴 또는 agent-harness uninstall)"
            : "",
          "  Space toggle · Enter → next · ESC → prev",
        ]
          .filter(Boolean)
          .join("\n");

        const groupOpts = {
          message,
          options: groups,
          initialValues: selectedNow,
          required: false,
          selectableGroups: false,
        } as Parameters<typeof groupMultiselect>[0];
        const result = await groupMultiselect(groupOpts);
        if (isCancel(result)) {
          if (pageIdx === 0) {
            aborted = true; // first page ESC → Step 2 back
            break;
          }
          dir = -1;
          pageIdx--; // prev page
          continue;
        }
        // update collected: remove page items + add the new selection
        for (const it of flatItems) collected.delete(it.value);
        for (const v of result as ReadonlyArray<string>) collected.add(v);
        dir = 1;
        pageIdx++;
      }
      if (!aborted) {
        resultIds = [...collected] as ReadonlyArray<InstallTargetId>;
      }
    } finally {
      process.stdout.write("\x1b[?1049l");
    }
    // v26.63.1 — alt screen exit 후 main buffer 에 Step 3 완료 라인 출력. alt buffer
    //   안 동작은 main 에 흔적 0 → Step 1·2·4 사이 Step 3 missing → 사용자 보고.
    //   clack `◇` marker + `│` line 으로 다른 step 과 시각 일관성 유지.
    if (resultIds === null) return { back: [...collected] as ReadonlyArray<InstallTargetId> };
    process.stdout.write(
      `◇  Step ${step.current}/${step.total} — Install targets  ·  ${resultIds.length} selected\n│\n`,
    );
    return resultIds;
  },
};
