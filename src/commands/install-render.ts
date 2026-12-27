import { hasRulesPointer } from "../agents-md-render.js";
import { retiredFeaturesLeftBehind } from "../codex/config-toml.js";
import { codexConfigLabel, codexConfigPath } from "../codex/opt-in.js";
import { hasTrustEntry, tomlBasicString } from "../codex/trust-entry.js";
/**
 * Install 출력 렌더 레이어 (v26.82.0, Phase R).
 *
 * `commands/install.ts` 가 979줄(cap 800 초과 — repo 최대 위반)로 비대해진 원인이
 * 렌더 함수 누적이었음 → 본 파일로 추출. install.ts 는 spec 검증 + 파이프라인
 * 오케스트레이션만, 여기는 화면 출력만. 동작 변경 0 (순수 이동).
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";
import type { AnchorRetireResult } from "../antigravity/retire-anchor.js";
import { CATEGORY_TITLES, type Category } from "../categories.js";
import { CLI_DISPLAY_NAMES, targetsInclude } from "../cli-targets.js";
import {
  anchorSurface,
  fileTokens,
  formatResidentCostLine,
  makeResidentCost,
  type ResidentCost,
  summarizeContextCost,
} from "../context-cost.js";
import {
  assetRow,
  c,
  infoRow,
  padDisplay,
  sectionHeader,
  status,
  symbol,
  unifiedSection,
} from "../design.js";
import type { DisplacedOutcome } from "../displaced.js";
import { BROWSER_PROFILE_IGNORE } from "../env-files.js";
import {
  assetCliSupport,
  assetReachesCli,
  EXTERNAL_ASSETS,
  type ExternalAsset,
  experimentalOptInCandidates,
  RENAMED_SKILL_IDS,
  RETIRED_SKILL_IDS,
} from "../external-assets.js";
import {
  type AssetInstallResult,
  type GlobalCopyReclaim,
  outsideSlotNote,
} from "../external-installer.js";
import type { JudgedWrite, SharedWrite } from "../install-writes.js";
import {
  type BaselineReport,
  buildManifestSpec,
  type ExcludedStillThere,
  type InstallInterruptedError,
  type InstallMode,
  type InstallReport,
  type ProgressEvent,
} from "../installer.js";
import { LINES } from "../judge.js";
import { RETIRED_AGENTS, TRACK_AGENTS } from "../manifest.js";
import type { OutOfTrackReclaim } from "../out-of-track.js";
import type { OutsideLink } from "../outside-project.js";
import {
  finalSelectedAssets,
  groupAssetsByCategory,
  residentSelectedAssets,
} from "../preset-recommend.js";
import { HARNESS_ANCHOR_FILE, HARNESS_IMPORT_LINE } from "../project-claude-merge.js";
import { residentCostFor, residentEntries } from "../resident-entries.js";
import { pathRulePointerTargets } from "../rules-port.js";
import type { SharedWriteResult } from "../shared-write.js";
import { shellArg } from "../shell-arg.js";
import type { CliBase, CliTargets, InstallSpec, OptionFlags } from "../types.js";
import type { CatalogRemoved, UpdateModeReport } from "../update-mode.js";

/**
 * v26.78.1 — Summary `CLI` 행 라벨. spec.cli 에서 derive → 헤더와 일관. 표시명 SSOT 는
 * `cli-targets.ts` 다(#642 — `AGENTS.md` 제목도 같은 이름을 쓴다).
 */
const CLI_SUMMARY_LABELS: Record<CliBase, string> = CLI_DISPLAY_NAMES;

/** Callbacks for progressive rendering during runInstall (avoids "Phase 1 silence" UX). */
export interface PipelineCallbacks {
  onProgress?: (event: ProgressEvent) => void;
  externalDeps?: {
    onAssetStart?: (asset: ExternalAsset) => void;
    onAssetResult?: (result: AssetInstallResult) => void;
  };
}

/** createInstallRenderer 반환 — 스트리밍 콜백 + 렌더 상태 조회. */
export interface InstallRenderer {
  callbacks: PipelineCallbacks;
  /** External assets 헤더 출력 여부 — Summary 직전 trailing newline 판단용. */
  phase2HeaderPrinted(): boolean;
}

/** 옛 앵커(`.claude/CLAUDE.md`) 안내 — update(기록 있는 설치본)와 install(기록 없는 옛 판, #595)이 같은 문장을 쓴다. */
const LEGACY_ANCHOR_NOTE = `legacy anchor · no longer updated — content now in ${HARNESS_ANCHOR_FILE}; delete it when you no longer need it`;
/**
 * #891 — 루트 `CLAUDE.md` 가 `@AGENTS.md` 를 import 할 때의 한 줄. install · update 가 같은 줄을 낸다. 고치지 않고 알리기만
 * 한다 — import 줄은 설치자 몫이고, AGENTS.md 의 자기 절이 필요하면 남기는 것도 설치자 판단이다. 크기는 그 자리에서 잰 값.
 */
export function agentsMdImportRow(
  hit: BaselineReport["agentsMdImport"],
  labelWidth?: number,
): string | null {
  if (hit === undefined) return null;
  const kb = Math.round(hit.bytes / 1024);
  return assetRow(
    "skip",
    "CLAUDE.md (root)",
    `imports @AGENTS.md — Claude Code reads the harness principles · rules twice — AGENTS.md (${kb} KB) carries them again, and it already gets them via ${HARNESS_ANCHOR_FILE} and .claude/rules/. Left as is — drop the import unless you need AGENTS.md's own sections`,
    labelWidth,
  );
}

/**
 * install header (TARGET / TRACKS / CLI / OPTIONS / ASSETS) 렌더.
 * #560 — SCOPE 행은 없다. 하네스 파일은 늘 이 프로젝트에 쓰이고, 그 행의 Global 문구("writes to ~/.claude/")가 사실이 아니었다.
 * wizard 모드는 Step 3 review + Step 4 confirm 에서 이미 표시하므로 호출 안 함.
 */
export function renderInstallHeader(
  log: (msg: string) => void,
  spec: InstallSpec,
  mode?: InstallMode,
): void {
  const headerLabel =
    mode === "update"
      ? "uzys-agent-harness · update"
      : mode === "add"
        ? "uzys-agent-harness · add"
        : mode === "reinstall"
          ? "uzys-agent-harness · reinstall"
          : "uzys-agent-harness · install";
  log("");
  log(sectionHeader(headerLabel));
  log("");
  log(infoRow("TARGET", shortenPath(spec.projectDir)));
  log(infoRow("TRACKS", spec.tracks.join(", ")));
  log(infoRow("CLI", spec.cli.join(" · ")));
  // #560 — 새 설치는 늘 project 라 행이 없다. 기록이 global 인 옛 설치본은 update·install 이 외부 도구를
  //   홈에 다시 깔므로 그 사실만 말한다 — 하네스 파일은 그 설치본도 이 프로젝트에 쓴다.
  if (spec.scope === "global") {
    log(
      infoRow(
        "SCOPE",
        "Global (from your install record) — external tools install for your user (~/.claude/, npm -g); harness files stay in this project",
      ),
    );
  }
  log(infoRow("OPTIONS", formatOptions(spec)));
  // v26.82.0 (Phase R, S6) — merge 는 preset-recommend.ts 단일 구현 (이전 computeFinalAssets 중복).
  const finalAssets = finalSelectedAssets(spec.tracks, spec.userOverride, spec.keyExclude);
  if (finalAssets.length > 0) {
    // v26.102.0 (ADR-031) — 선택 수와 실제 설치 수의 어긋남을 약속 시점에 고지 (SOD 리뷰 F3:
    // executive/codex 가 "4 selected" 약속 후 0 설치이던 불일치). 숨김 없이 분해만 병기.
    // 미지 id(검증은 install.ts 담당)는 도달 가능으로 취급 — 여기서 이중 판정하지 않는다.
    const unreachable = finalAssets.filter((id) => {
      const asset = EXTERNAL_ASSETS.find((a) => a.id === id);
      return asset ? !assetReachesCli(asset, spec.cli) : false;
    });
    const label =
      unreachable.length > 0
        ? `${finalAssets.length} selected (${unreachable.length} outside [${spec.cli.join(", ")}] reach — not installed)`
        : `${finalAssets.length} selected`;
    log(infoRow("ASSETS", label));
    for (const [cat, ids] of groupAssetsByCategory(finalAssets)) {
      log(`              ${c.dim(`· ${cat}:`)} ${ids.join(", ")}`);
    }
    // v26.103.0 (ADR-032) — Session-Start Context Cost NSM. 번들 스킬 = frontmatter 실측(~),
    // 외부 자산 = unmeasured 명시 (추정치를 실측처럼 표기 금지).
    // #320 H1 — **설치기와 같은 spec 으로 센다.** `InstallSpec` 을 그대로 넘기면
    // `selectedInternalSkills` 가 없어 번들 스킬이 전부 미설치로 계산되고, 설치자에게
    // 실제보다 작은 숫자가 나간다(track=tooling 에서 23 vs 실제 34). 계측·문서만 고치고
    // 이 줄을 두면 화면과 내부 수치가 어긋난다 — 일관되게 틀린 것보다 나쁘다.
    // #458 — **update 모드는 여기서 안 찍는다.** 이 줄은 manifest 계획, 즉 "지금 깔면 이렇게
    // 된다"이고 update 화면에서는 사실이 될 수 없다: 트랙에서 강등·은퇴한 에이전트 파일이
    // 디스크에 남아 매 세션 상주하는데 계획에는 없어서, 설치자는 실제보다 작은 숫자를 본다
    // (실측: 화면 agents 2 · 디스크 4). 갱신 **후 디스크**로 잰 줄을 `renderUpdateSummary` 가 낸다.
    if (mode !== "update") {
      // #865 — 비용은 고른 CLI 가 받는 자산만 센다(ASSETS 줄은 위처럼 고른 전부와 도달 분해를 말한다)
      const cost = formatResidentCostLine(
        residentCostFor(spec),
        summarizeContextCost(residentSelectedAssets(spec)),
      );
      if (cost) log(`              ${c.dim(`· ${cost}`)}`);
    }
  }
  log("");
}

/**
 * runInstall 스트리밍 렌더 콜백 생성 — baseline 완료 시 즉시 Phase 1 rows 출력,
 * external 은 per-asset 스트리밍 + 카테고리 헤더 (ADR-016 grouped progress UX).
 */
export function createInstallRenderer(
  log: (msg: string) => void,
  spec: InstallSpec,
  verbose: boolean,
): InstallRenderer {
  let phase2HeaderPrinted = false;
  // v26.55.0 — Phase 2 grouped progress UX (ADR-016). category 변경 시 ━━ <Title> ━━ 헤더 출력.
  // external-installer 가 카테고리 순서로 정렬해 호출 → 첫 번째 호출이 category 1 의 첫 자산.
  let currentCategory: Category | null = null;
  // #844 — 외부 단계가 까는 자산의 "installed again" 은 그 단계의 결과를 본 뒤에 말한다(Phase 1 시점엔 아직 안 깔렸다)
  let releasedLater: ReleasedItem[] = [];
  const callbacks: PipelineCallbacks = {
    onProgress: (event) => {
      if (event.type === "baseline-complete") {
        const released = event.baseline.releasedThisRun ?? [];
        releasedLater = released.filter((r) => r.again && installedByExternalPhase(r.id));
        renderPhase1Rows(
          log,
          {
            ...event.baseline,
            releasedThisRun: released.filter((r) => !releasedLater.includes(r)),
          },
          verbose,
        );
      } else if (event.type === "install-log-error") {
        // #600 — 파일은 다 깔렸는데 기록을 못 남겼다. 침묵하면 `uninstall` · `update` 가 이 설치를 못 보는 이유를
        // 설치자가 알 길이 없다.
        log(
          `  ${status.warn(c.yellow(`could not record this install (${event.message}) — uninstall and update will not see it. Fix the cause, then run the same install again`))}`,
        );
      } else if (event.type === "external-start" && event.assetCount > 0) {
        // v26.63.0 — phaseHeader → unifiedSection. count 헤더에 inline 표시.
        log(unifiedSection(`External assets (${event.assetCount})`));
        log("");
        phase2HeaderPrinted = true;
      } else if (event.type === "external-complete") {
        // #770 HIGH-1 — 외부 스킬을 다시 받기 전에 남긴 백업. Phase 1 행이 이미 나간 뒤라 여기서 같은 행으로 말한다.
        for (const b of event.backups ?? []) log(assetRow("success", "backup", shortenPath(b)));
        // #780 — 외부 스킬 자리에 있던 같은 이름의 설치자 파일을 상류 파일이 덮었다 — 백업했고 uninstall 이 되돌린다
        for (const d of event.displaced ?? [])
          log(
            assetRow(
              "skip",
              d.path,
              `had a file with this name — saved as ${d.backup}, put back on uninstall`,
            ),
          );
        // v26.102.0 (ADR-031, Batch3) — CLI 도달 불가로 시도조차 안 한 자산 고지.
        // 침묵 제외는 "4-CLI 지원" 광고와 실동작의 어긋남을 숨긴다 (no-false-ship).
        // 어휘 주의: "skipped"(설치 실패)와 구분해 "not installed" 사용, 사유는 각 자산의
        // 실 도달 범위에서 derive — "claude-only" 하드코딩 금지 (SOD 리뷰 F4/F7/Nit-4).
        const excluded = event.report.excludedByCli;
        if (excluded.length > 0) {
          if (!phase2HeaderPrinted) {
            // attempted=0 인 트랙(executive 등)에서 고지가 헤더 없이 떠도는 것 방지 (F8).
            log(unifiedSection("External assets (0)"));
            phase2HeaderPrinted = true;
          }
          const bySupport = new Map<string, string[]>();
          for (const a of excluded) {
            const key = assetCliSupport(a).join("/");
            bySupport.set(key, [...(bySupport.get(key) ?? []), a.id]);
          }
          log("");
          for (const [support, ids] of bySupport) {
            log(
              `  ${c.dim(`· ${ids.length} asset(s) not installed — requires ${support}, selected [${spec.cli.join(", ")}]: ${ids.join(", ")}`)}`,
            );
          }
        }
        if (releasedLater.length > 0) {
          // #844 · #864 — 다시 골랐어도 이 단계가 깔지 않은 것(설치 실패 · 고른 CLI 밖이라 시도하지 않음)은 "installed again" 이 아니다
          const notInstalled = new Map<string, string>();
          for (const r of event.report.attempted) {
            if (!r.ok) notInstalled.set(r.asset.id, `the install failed (see ${r.asset.id} above)`);
          }
          for (const a of excluded) {
            notInstalled.set(
              a.id,
              `not installed — requires ${assetCliSupport(a).join("/")}, selected [${spec.cli.join(", ")}]`,
            );
          }
          log("");
          for (const row of releasedRows(releasedLater, notInstalled)) log(row);
        }
      }
    },
    externalDeps: {
      onAssetStart: (asset) => {
        // v26.57.0 (F2) — 카테고리 헤더만 출력. 자산 시작 라인 (→) 제거 — ✓ 결과 한 라인으로 1 단위 명확화.
        if (asset.category !== currentCategory) {
          if (currentCategory !== null) log("");
          log(`  ${c.bold(`━━ ${CATEGORY_TITLES[asset.category]} ━━`)}`);
          currentCategory = asset.category;
        }
        // #422 — 패키지 설치(npm · npx)는 수 분 걸리는데 결과 행이 뜰 때까지 화면이 침묵해
        // 설치자에게 "멈춤"으로 보였다(netlify-cli 413 MB). 시작을 한 줄로 알린다 — 다른 종류는
        // 초 단위라 F2 결정(자산당 결과 1행) 그대로 둔다.
        if (asset.method.kind === "npm" || asset.method.kind === "npx-run") {
          const what =
            asset.method.kind === "npm"
              ? `npm install ${asset.method.pkg}@${asset.method.version}`
              : `npx ${asset.method.cmd}@${asset.method.version}`;
          log(`  ${c.dim(`… ${asset.id}  ${what} — running, may take a few minutes`)}`);
        }
      },
      onAssetResult: (result) => {
        const base = result.ok
          ? formatAssetMeta(result.asset, result.version)
          : (result.message ?? "failed");
        // #678 — 일부 CLI 자리만 밖이라 그 자리는 부르지 않았다 — 깔린 자리만 말한다.
        const outsideNote =
          result.ok && result.outside?.length
            ? ` · ${result.outside.map(outsideSlotNote).join(" · ")}`
            : "";
        const meta = `${base}${outsideNote}`;
        log(`  ${assetRow(result.ok ? "success" : "skip", result.asset.id, meta)}`);
      },
    },
  };
  return { callbacks, phase2HeaderPrinted: () => phase2HeaderPrinted };
}

/** Update mode 단축 Summary — manifest copy / external 모두 skip 된 경로. */
export function renderUpdateSummary(
  log: (msg: string) => void,
  spec: InstallSpec,
  report: InstallReport,
): void {
  log("");
  // v26.63.2 — Summary 도 unifiedSection 으로 통일 (━━ marker). Step 5 안 sub-section 들과 일관.
  log(unifiedSection("Summary"));
  log("");
  log(infoRow("STATUS", c.green("Update complete")));
  log(infoRow("MODE", "update"));
  // #458 — 상주 계측은 **갱신이 끝난 뒤** 낸다. 헤더 자리(계획)에서 옮겨온 이유는 위 주석에.
  // 문구는 헤더·wizard 와 같은 `formatResidentCostLine` 하나에서 온다 (표면별 조립 금지).
  const cost = formatResidentCostLine(
    rulesInsideAgentsMd(
      spec,
      residentCostFor(spec, residentEntriesOnDisk(spec), contextFilesOnDisk(spec)),
    ),
    summarizeContextCost(residentSelectedAssets(spec)),
  );
  if (cost) log(infoRow("CONTEXT", cost));
  // 설계 검증 B2 — update 가 원격 MCP 서버를 더했거나 갈아 끼웠으면(예: railway 가 원격으로) 첫 사용 안내를 같은 문장으로
  const remote = report.updateMode?.remoteMcp;
  const remoteLines = remote === undefined ? [] : remoteMcpNextLines(remote.servers, remote.clis);
  remoteLines.forEach((line, i) => {
    log(i === 0 ? infoRow("NEXT", line) : `${" ".repeat(16)} ${line}`);
  });
  // #480 ③ — 백업이 있으면 **다음 행동**을 지목한다. 백업 사실만 알리면 설치자는 파일을 열어
  // 손으로 옮긴다 — 그게 이 이슈가 말한 스트레스다. "edited" 라고 부르지 않는다: 기록이 없던
  // 옛 설치본의 헬퍼처럼 설치자가 고치지 않았는데도 한 번 백업되는 파일이 있다(#597).
  // #819 — 옮길 곳은 하네스 파일이 아니라 설치자 파일이다. 하네스 파일에 다시 얹으면 다음 update 가
  // 또 백업으로 밀어낸다(설치 프로젝트에서 6회 반복).
  const backups = report.updateMode?.backups ?? [];
  if (backups.length > 0) {
    // #817 — 지우기 전 백업(`removed` — 원본 자리가 비었다)은 바꾸기 전과 따로 센다. 다시 얹을 새 판이 없다
    const replaced = backups.filter((b) => b.removed !== true);
    const removedBefore = backups.length - replaced.length;
    // #557 — 판정이 "체크섬 없음" 이라 한 백업은 편집인지 모른다. 바꾼 것이 다 그렇다면 "다시 얹으라" 고 하지 않는다 — 얹을 편집이
    // 없을 수 있다. 지운 것에는 이 말을 하지 않는다 — 릴리즈 사이 템플릿 변경분이 아니라 그 파일 전체다(#817)
    const noChecksum = new Set(report.updateMode?.noChecksum ?? []);
    const unmeasured = replaced.filter((b) => noChecksum.has(b.path)).length;
    const unmeasuredPart =
      unmeasured === 0
        ? ""
        : unmeasured === backups.length
          ? " — no checksum on record for any of them (installed before checksums were kept), so they may not be your edits"
          : ` — ${unmeasured} ${removedBefore > 0 ? "replaced " : ""}had no checksum on record (marked noChecksum in the list), so those may not be your edits`;
    const how =
      removedBefore === 0
        ? "saved before replacing"
        : removedBefore === backups.length
          ? "saved before removing"
          : `saved before replacing (${removedBefore} before removing)`;
    log(
      infoRow(
        "BACKUPS",
        `${backups.length} file(s) ${how}, as *.backup-<time>${unmeasuredPart} · list: .uzys-agent-harness/update-backups.json`,
      ),
    );
    // 지우기 전 백업만 있으면 "새 판에 다시 얹으라" 할 새 판이 없다 — 되돌리는 길은 그 파일의 줄이 말했다
    // #761 — 같은 이름의 설치자 파일(첫 접촉) 백업도 다시 얹을 "편집" 이 아니다 — 그 파일의 줄이 "had a file with this name" 이라 말했다
    const displaced = new Set(report.updateMode?.displaced ?? []);
    const carry = replaced.filter((b) => !displaced.has(b.path)).length;
    if (carry > 0)
      log(
        infoRow(
          "NEXT",
          unmeasured === carry
            ? 'nothing to carry over unless you remember editing one of them — then ask audit-harness-fit: "update 백업본의 내 편집을 내 파일로 옮겨줘"'
            : 'backups are not loaded — to keep your edits across updates, ask audit-harness-fit: "update 백업본의 내 편집을 내 파일로 옮겨줘" (update replaces harness files every time, so edits put back inside them return as backups)',
        ),
      );
  }
  log("");
}

/**
 * update 가 재는 상주 엔트리 — 룰·스킬·에이전트를 **갱신 뒤 디스크에서** 읽는다
 * (#458 · #615 사례 4 · 남은 틈 ①).
 *
 * 계획(manifest)과 디스크가 갈리는 경우가 실재한다: 트랙 조건화(ADR-090)·은퇴(ADR-089)는 파일을
 * 안 지우고, `--only` 로 고르지 않은 묶음과 프로젝트 밖 링크(#678)는 옛 판 그대로 남고, 설치자가
 * 고친 파일·직접 넣은 파일도 매 세션 상주한다. 화면이 계획을 재면 바로 그 차이가 빠진다.
 *  - 룰: 그 CLI 가 읽는 룰 폴더의 `.md` 전부(설치자 것 포함 — 상주하는 것은 상주한다). 백업
 *    `*.backup-*` 는 아니다. claude = `.claude/rules/`, Antigravity = `.agents/rules/`(앵커 파일 제외 —
 *    그건 CLAUDE.md 행이 잰다). Codex · OpenCode 는 룰 폴더가 없고 룰이 `AGENTS.md` 본문에 인라인이다
 *    — 룰마다 갈라 잴 수 없어 수는 계획 엔트리로 두고 토큰은 `AGENTS.md` 통째 숫자에 맡긴다
 *    (`rulesInsideAgentsMd`). 예외(#944): `AGENTS.md` 가 위치 안내를 담았으면 룰은 `.agents/rules/` 파일이다
 *    (Antigravity 가 직접 · OpenCode 가 `instructions` 로) — 그 파일을 잰다.
 *  - 스킬: 계획한 번들 스킬 중 **그 CLI 자리(`.claude/skills` · `.agents/skills`)에 있는 것**을 디스크
 *    판으로. 폴더 전부를 세지 않는 이유는 외부 스킬이 같은 폴더에 깔리고 그쪽은 `external unmeasured`
 *    로 따로 세기 때문이다(두 번 세지 않는다).
 *  - 에이전트: claude 만 — `.claude/agents/` 의 `.md` 전부. 다른 CLI 로는 변환되지 않는다(#476).
 */
function residentEntriesOnDisk(
  spec: InstallSpec,
): Array<{ source: string; target: string; file?: string }> {
  const planned = residentEntries(spec);
  const hasClaude = spec.cli.includes("claude");
  const surface = anchorSurface(spec.cli).scaffold;
  const mdFiles = (dir: string, kind: "rules" | "agents", skip?: string) => {
    const abs = join(spec.projectDir, dir);
    return existsSync(abs)
      ? readdirSync(abs, { withFileTypes: true })
          .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name !== skip)
          .map((e) => ({
            source: `${kind}/${e.name}`,
            // `target` 은 `residentCost` 의 분류 키다 — 실제 자리는 `file` 이 말한다.
            target: `.claude/${kind}/${e.name}`,
            // 배포판이 아니라 **이 프로젝트의 파일**을 잰다 — 사용자가 고친 본문도,
            // 배포판에 더는 없는 파일도 실제로 상주하는 것은 이쪽이다.
            file: join(abs, e.name),
          }))
      : [];
  };
  // Codex · OpenCode 가 있으면 룰은 `AGENTS.md` 본문(인라인 — 계획 엔트리로 센다), Antigravity 만이거나 `AGENTS.md` 가 위치 안내를
  // 담았으면(#944 — Antigravity 가 직접, OpenCode 가 `instructions` 로 읽는다) `.agents/rules/` 파일이다(옛 앵커 이름은 은퇴 대상이라
  // 세지 않는다 — frontmatter 가 없어 Antigravity 가 읽지도 않는다).
  // #948 — 인라인이어도 경로 룰 포인터가 가리키는 룰은 `.agents/rules/` 파일이다 — 그 파일을 잰다(인라인 몫은 계획 엔트리)
  const pointed = pointedRuleFiles(spec);
  const rules =
    surface === "claude"
      ? mdFiles(join(".claude", "rules"), "rules")
      : rulesInline(spec)
        ? [
            ...planned.filter(
              (e) =>
                e.target.startsWith(".claude/rules/") &&
                !pointed.some((f) => f.endsWith(`/${e.target.slice(".claude/rules/".length)}`)),
            ),
            ...pointed.map((f) => ({
              source: `rules/${basename(f)}`,
              target: `.claude/rules/${basename(f)}`,
              file: f,
            })),
          ]
        : mdFiles(join(".agents", "rules"), "rules", "uzys-harness.md");
  const slot = hasClaude ? join(".claude", "skills") : join(".agents", "skills");
  const skills = planned
    .filter((e) => e.target.startsWith(".claude/skills/"))
    .map((e) => ({
      ...e,
      file: join(spec.projectDir, slot, e.target.slice(".claude/skills/".length)),
    }))
    .filter((e) => existsSync(e.file));
  // claude 가 없으면 `.claude/` 를 만든 적이 없다 — 남의 `.claude/agents/` 는 이 설치의 상주가 아니다.
  const agents = hasClaude ? mdFiles(join(".claude", "agents"), "agents") : [];
  return [
    ...planned.filter(
      (e) =>
        !e.target.startsWith(".claude/rules/") &&
        !e.target.startsWith(".claude/agents/") &&
        !e.target.startsWith(".claude/skills/"),
    ),
    ...rules,
    ...skills,
    ...agents,
  ];
}

/**
 * update 뒤 CLAUDE.md 행이 잴 파일 (#615 사례 4 · 남은 틈 ①) — 그 CLI 가 매 세션 읽는 앵커 파일.
 *  - claude: 앵커 · 루트 `CLAUDE.md` · 남아 있는 구 앵커(`.claude/CLAUDE.md`, ADR-060 이행 전 위치 —
 *    지우지 않으므로 계속 읽힌다). 루트 `CLAUDE.md` 는 설치자 본문까지 잰다: 템플릿 스캐폴드로 재면
 *    키운 본문이 화면에서 사라진다.
 *  - Codex · OpenCode · Antigravity: `AGENTS.md` 통째 — 하네스 절 · (Codex · OpenCode 면, 위치 안내가 아니면) 인라인 룰 · 설치자 절이
 *    한 파일에 섞여 있다(ADR-103 — Antigravity 의 옛 앵커 파일은 은퇴했다).
 */
function contextFilesOnDisk(spec: InstallSpec): string[] {
  const surface = anchorSurface(spec.cli).scaffold;
  const files =
    surface === "claude"
      ? [HARNESS_ANCHOR_FILE, "CLAUDE.md", join(".claude", "CLAUDE.md")]
      : ["AGENTS.md"];
  return files.map((f) => join(spec.projectDir, f));
}

/**
 * #615 남은 틈 ① — Codex · OpenCode 의 룰은 `AGENTS.md` 안에 있다(#944 — 위치 안내를 쓴 파일은 아니다, `rulesInline`). 그 파일을 통째로 쟀으니 룰 토큰을
 * 따로 더하면 두 번 센다 — 룰 토큰을 빼고 "파일 안에 있다"고 말한다. 룰 **수**는 계획 엔트리다: 이번
 * update 가 외부 변환을 돌렸으면(`--only` 로 빼지 않았으면) 방금 그 수대로 다시 썼고, 안 돌렸으면 옛 판이
 * 남아 있을 수 있어 "planned" 라고 붙인다.
 */
function rulesInsideAgentsMd(spec: InstallSpec, cost: ResidentCost): ResidentCost {
  if (anchorSurface(spec.cli).scaffold !== "agents-md" || !rulesInline(spec)) return cost;
  const rendered = spec.updateOnly === undefined || spec.updateOnly.includes("external");
  // #948 — 경로 룰 포인터가 가리키는 파일은 `AGENTS.md` 밖이다: 그 토큰만 룰 토큰으로 남긴다(인라인 몫은 파일 숫자에 있다)
  const outside = pointedRuleFiles(spec);
  return makeResidentCost({
    ...cost,
    rules: outside.reduce((sum, f) => sum + fileTokens(f), 0),
    rulesInline: rendered ? "rendered" : "planned",
    ...(outside.length > 0
      ? {
          rulesOutside: {
            count: outside.length,
            dir: [
              ...new Set(
                outside.map((f) => relative(spec.projectDir, dirname(f)).split(sep).join("/")),
              ),
            ].join(" · "),
          },
        }
      : {}),
    contextNote: "whole file, incl. your text",
  });
}

/**
 * #948 (ADR-117) · #953 — 디스크의 `AGENTS.md` 가 경로 룰 포인터로 가리키는 룰 파일(`.agents/rules/<룰>.md` · `.claude/rules/<룰>.md` —
 * 포인터 줄이 적은 폴더 그대로) 중 실재하는 것(절대 경로). 룰이 인라인일 때만 뜻이 있다(`rulesInline`). 디스크 바이트로 본다 — 이번
 * 실행이 그 파일을 안 썼어도 지금 상주하는 것은 그 바이트다.
 */
function pointedRuleFiles(spec: InstallSpec): string[] {
  if (!rulesInline(spec)) return [];
  const agents = join(spec.projectDir, "AGENTS.md");
  if (!existsSync(agents)) return [];
  return pathRulePointerTargets(readFileSync(agents, "utf8"))
    .map((rel) => join(spec.projectDir, rel))
    .filter((f) => existsSync(f));
}

/**
 * 룰이 `AGENTS.md` 본문에 인라인으로 들어가 있는가 — Codex · OpenCode 가 있을 때(`agents-md-render.ts`). #944 — 렌더가 룰 대신
 * 위치 안내를 썼으면(디스크의 `AGENTS.md` 바이트로 본다 — 이번 실행이 그 파일을 안 썼어도 지금 상주하는 것은 그 바이트다) 아니다.
 */
function rulesInline(spec: InstallSpec): boolean {
  if (!spec.cli.includes("codex") && !spec.cli.includes("opencode")) return false;
  const agents = join(spec.projectDir, "AGENTS.md");
  return !(existsSync(agents) && hasRulesPointer(readFileSync(agents, "utf8")));
}

/**
 * Codex / OpenCode / Antigravity 산출물 sub-section.
 * v26.78.1 (R2): antigravity 추가 — `--cli antigravity` 시 산출물 invisible 이던 버그 fix.
 * 산출물 report 가 없거나 해당 CLI 미선택 시 출력 없음 (이전 executeSpec 의 게이트 if 이동).
 */
export function renderCliArtifacts(
  log: (msg: string) => void,
  spec: InstallSpec,
  report: InstallReport,
): void {
  const agentsReport = report.agentsMd ?? null;
  const hasArtifacts = Boolean(
    report.codex || report.opencode || report.antigravity || agentsReport,
  );
  // #642 — 이번에 고르지 않았어도 기록된 CLI 의 `AGENTS.md` 를 다시 렌더했으면(`install --cli claude` 등) 그 줄을 낸다
  const shown = [...spec.cli, ...(agentsReport?.clis ?? [])];
  const cliSelected =
    targetsInclude(shown, "codex") ||
    targetsInclude(shown, "opencode") ||
    targetsInclude(shown, "antigravity");
  if (!hasArtifacts || !cliSelected) {
    return;
  }
  log(unifiedSection(formatCliPhaseTitle(shown)));
  log("");
  const agentsMd = agentsReport?.agentsMd ?? null;
  // #642 — AGENTS.md 는 깔린 비-Claude CLI 집합이 함께 읽는 한 파일이다 — 한 줄로, 집합의 이름을 댄다.
  // #558 — 설치자 파일에 블록 하나만 더했으면(첫 접촉) 그렇게 말한다. 하네스가 만든 파일(절 모델)은 전과 같다.
  const agentsBlock = agentsMd?.model === "block" ? agentsMd.shared : null;
  if (agentsBlock) {
    // 리뷰 NOTE-2 — 설치자가 블록을 지워 excluded 면 파일에 블록이 없다. 있는 것만 말한다
    const row = sharedRow(
      agentsBlock,
      harnessKeysInFile(agentsBlock).length > 0
        ? "one harness block at the end (your text kept as-is)"
        : "no harness block in the file (your text kept as-is)",
    );
    if (row) log(row);
  } else if (agentsReport && agentsReport.clis.length > 1) {
    const names = agentsReport.clis.map((c) => CLI_DISPLAY_NAMES[c]).join(" · ");
    log(assetRow("success", "AGENTS.md", `shared (${names})`));
  } else if (agentsReport) {
    const only = agentsReport.clis[0];
    const who = only === undefined ? "" : ` (${CLI_DISPLAY_NAMES[only]})`;
    log(assetRow("success", "AGENTS.md", `from ${HARNESS_ANCHOR_FILE}${who}`));
  }
  // #528 — 새로 만든 앵커에 다른 앵커의 설치자 절을 옮겨 심었으면 말한다. 조용히 옮기면
  // 설치자는 자기 문장이 두 파일에 생긴 것을 모르고, 어느 쪽을 고쳐야 하는지도 모른다.
  const agentsSeededFrom = agentsReport?.agentsMdSeededFrom ?? null;
  if (agentsSeededFrom) {
    log(
      assetRow(
        "success",
        "AGENTS.md",
        `Project Context seeded from ${agentsSeededFrom} · CLI 고유 표현은 audit-harness-fit 으로 맞춘다`,
      ),
    );
  }
  if (report.codex) {
    // #563 — 하네스 몫(구간 둘)만 썼다. 설치자 키가 이긴 항목은 "kept yours" · 못 읽었으면 "left" 와 이유.
    const configRow = report.codex.configToml
      ? sharedRow(report.codex.configToml, configRegionsPart(report.codex.configToml))
      : assetRow("success", ".codex/config.toml", "settings + [mcp_servers.*]");
    if (configRow) log(configRow);
    // #724 — 갈아 끼우지 못한 하네스 구간에 옛 [features] 키가 남았으면 Codex 경고의 출처와 지울 자리를 말한다
    const retired = report.codex.configToml
      ? retiredFeaturesLeftBehind(spec.projectDir, report.codex.configToml)
      : [];
    if (retired.length > 0) log(retiredFeaturesRow(".codex/config.toml", retired));
    log(assetRow("success", ".codex/hooks/", `${report.codex.hookFiles.length} files`));
    if (report.codex.skillFiles.length > 0) {
      log(
        assetRow(
          "success",
          ".agents/skills/<id>/",
          `${countSkillDirs(report.codex.skillFiles)} bundled skills`,
        ),
      );
    }
    // Codex global opt-in (D16) — config.toml trust entry, only when explicitly enabled.
    if (report.codexOptIn?.trustEntry.enabled) {
      const trust = report.codexOptIn.trustEntry;
      const kind =
        trust.status === "error" || trust.status === "unreadable" || trust.status === "left"
          ? "skip"
          : "success";
      const meta =
        trust.status === "registered"
          ? '[projects."<dir>"] trust_level="trusted"'
          : trust.status === "already-present"
            ? "already present"
            : (trust.message ?? "error");
      // #882 — 실제로 쓴(쓰려던) 파일을 가리킨다 — `CODEX_HOME` 이면 그 자리다
      log(assetRow(kind, `${codexConfigLabel(trust.configPath)} trust entry`, meta));
    }
  }
  if (report.opencode) {
    // #563 — 하네스 몫은 MCP 키(`mcp.<name>`)와 #944 의 룰 원소(`instructions[=…]`, 조건부)뿐이다. 나머지 키는 파일을 새로 만들 때만 깔린다.
    const opencodeJson = report.opencode.opencodeJson;
    const opencodeRow = opencodeJson
      ? sharedRow(opencodeJson, opencodeMcpPart(opencodeJson))
      : assetRow("success", "opencode.json", "$schema + 5 keys");
    if (opencodeRow) log(opencodeRow);
    if (report.opencode.skillFiles.length > 0) {
      log(
        assetRow(
          "success",
          ".agents/skills/",
          `${countSkillDirs(report.opencode.skillFiles)} bundled skills (codex·antigravity 와 같은 자리)`,
        ),
      );
    }
    const retiredCmds = retiredCommandsRow(report.opencode.retiredCommands.length);
    if (retiredCmds) log(retiredCmds);
  }
  // v26.78.1 (R2) — Antigravity 산출물: rules + dev-method skills. 원칙·맥락은 위 `AGENTS.md` 줄이 말한다(ADR-103).
  // #564 — 숫자는 **이번 실행이 쓴 것**(변환 반환값 — writer 가 받아 기록에 적은 경로)에서 센다.
  if (report.antigravity) {
    const rules = report.antigravity.harnessRuleFiles.length;
    if (rules > 0) {
      log(
        assetRow(
          "success",
          ".agents/rules/",
          `${rules} harness rule${rules === 1 ? "" : "s"} (with Antigravity trigger frontmatter)`,
        ),
      );
    }
  }
  // ADR-103 — 옛 Antigravity 앵커를 은퇴시켰으면(기록에 있던 경우만) 실제로 한 일을 한 줄로
  const retired = anchorRetireRow(report.anchorRetired ?? null);
  if (retired) log(retired);
  if (report.antigravity) {
    // 스킬 수는 이미 변환이 쓴 파일(`skillFiles`)의 `<id>` 수다. 같은 폴더에 외부 skill 팩(`npx skills`)도
    //   들어가므로 "bundled" 로 이 줄이 무엇을 세는지 밝힌다 — 팩은 External assets 절이 한 줄씩 말한다.
    if (report.antigravity.skillFiles.length > 0) {
      log(
        assetRow(
          "success",
          ".agents/skills/<id>/",
          `${countSkillDirs(report.antigravity.skillFiles)} bundled skills`,
        ),
      );
    }
  }
  log("");
}

/**
 * ADR-081 — 옛 OpenCode 커맨드 사본을 지웠으면 말한다. 조용히 지우면 사용자는 자기가 쓰던 슬래시 커맨드가 왜 사라졌는지
 * 알 방법이 없다 (스킬로 옮겨져 이름은 그대로 뜬다). #859 — install · update 가 이 한 줄을 같이 쓴다.
 */
export function retiredCommandsRow(count: number): string | null {
  if (count === 0) return null;
  return assetRow(
    "skip",
    ".opencode/commands/",
    `${count} retired · 같은 스킬이 .agents/skills/ 로 옮겨졌다 (백업 남김)`,
  );
}

/** #851 (ADR-112) — 회수한 프로젝트 사본마다 한 줄 · 남긴 파일마다 한 줄. */
export function globalCopyRows(copies: ReadonlyArray<GlobalCopyReclaim>): string[] {
  return copies.flatMap((r) => [
    ...(r.removed.length > 0
      ? [
          assetRow(
            "success",
            r.slot,
            `removed — a project copy of ${r.id}, which is on record as installed globally (an older update put it here)`,
          ),
        ]
      : []),
    ...r.left.map((l) => assetRow("skip", l.path, `left — ${l.why}`)),
  ]);
}

/** ADR-103 — update 가 `AGENTS.md` 를 새로 만들었거나 다른 앵커의 설치자 글을 옮겨 심었으면 그 한 줄. */
export function agentsMdNewsRow(n: UpdateModeReport["agentsMd"]): string | null {
  if (n === undefined) return null;
  const names = n.clis.map((c) => CLI_DISPLAY_NAMES[c]).join(" · ");
  const seeded = n.seededFrom === null ? "" : `Project Context seeded from ${n.seededFrom}`;
  if (!n.created) return seeded === "" ? null : assetRow("success", "AGENTS.md", seeded);
  return assetRow(
    "success",
    "AGENTS.md",
    `created (${names})${seeded === "" ? "" : ` · ${seeded}`}`,
  );
}

/** ADR-103 — 옛 Antigravity 앵커 은퇴 한 줄(install · update 공통). 말할 것이 없으면(이미 없었다) `null`. */
export function anchorRetireRow(r: AnchorRetireResult | null): string | null {
  if (r === null || r.line === "") return null;
  return assetRow(r.action === "removed" ? "success" : "skip", r.path, r.line);
}

/**
 * #551 (ADR-097 §4) — 함께 쓰는 파일 한 줄. 판정이 낸 행동만 말한다: 만들었다 · 하네스 몫만 썼다 · 이미 최신 · 못 써서
 * 남겼다(이유와 함께). 설치자 값이 이긴 항목은 "kept yours" 로 붙인다. update 가 없는 파일을 안 만든 것은 말하지 않는다.
 */
function sharedRow(r: SharedWriteResult, part: string): string | null {
  if (r.action === "skipped") return null;
  if (r.action === "left") return assetRow("skip", r.path, `left — ${r.line}`);
  // 안 쓴 파일을 "최신" 이라 하지 않는다 — 남겨 둔 하네스 구간이 있으면 그 구간은 최신인지 모른다 · 못 되돌린 몫이 있으면(#881) 아니다
  const unrestored = r.unrestored ?? [];
  const unchanged =
    unrestored.length > 0
      ? "nothing written"
      : r.leftAsIs.length > 0
        ? "nothing written — yours stays"
        : "harness part already current — yours stays";
  // 걷기만 한 실행은 "썼다" 고 하지 않고, 고친 값까지 걷었으면 "yours stays" 라 하지 않는다(리뷰 #693 NOTE-2)
  const onlyRemoved =
    r.removedOut.length > 0 && !r.replaced && r.added.length === 0 && r.restored.length === 0;
  const verb =
    r.action === "created"
      ? "wrote"
      : r.action === "updated"
        ? onlyRemoved
          ? "removed the harness part"
          : r.removedEdited.length > 0
            ? "wrote the harness part"
            : "wrote the harness part — yours stays"
        : unchanged;
  const kept = r.kept.length > 0 ? ` · kept yours: ${r.kept.join(" · ")}` : "";
  const left = r.leftAsIs.length > 0 ? ` · harness part left as is: ${r.leftAsIs.join(" · ")}` : "";
  const restored = r.restored.length > 0 ? ` · ${restoredKeysPart(r.restored)}` : "";
  const notRestored = unrestored.length > 0 ? ` · ${unrestoredPart(unrestored)}` : "";
  const out = excludedKeyParts(r)
    .map((p) => ` · ${p}`)
    .join("");
  return assetRow(
    unrestored.length > 0 ? "skip" : "success",
    r.path,
    `${verb} · ${part}${kept}${left}${restored}${notRestored}${out}`,
  );
}

/**
 * #724 — Codex 가 매 세션 경고하는 옛 `[features]` 키가 남은 자리 한 줄. 키가 하네스 구간 안이든(옛 판이 쓰고 설치자가
 * 구간을 고쳤다) 밖이든 참이 되게 쓴다 — 구간 안이면 그 구간을 지우고 update 하면 새 판(키 없음)을 받는다.
 */
function retiredFeaturesRow(path: string, keys: ReadonlyArray<string>): string {
  const meta = `[features] ${keys.join(" · ")} make${keys.length === 1 ? "s" : ""} Codex warn at every start ("deprecated" / "ignoring unrecognized configuration") — delete those lines; if they sit inside the harness region, delete the whole region and run update`;
  return `  ${c.yellow(symbol.warn)} ${path.padEnd(40, " ")} ${c.dim(meta)}`;
}

/**
 * #625 — update 가 갈아 끼우지 않고 남긴 함께 쓰는 파일의 하네스 몫 한 줄. 고친 구간과 기록이 없어 모르는 구간을 가르고,
 * 둘 다 이번 판을 못 받았다는 사실과 받는 길(그 구간을 지우고 update — 기록된 몫은 되돌리고 없던 몫은 새로 더한다)을 말한다.
 */
function sharedLeftRow(f: NonNullable<UpdateModeReport["sharedLeft"]>[number]): string {
  // #627 — 남긴 내용이 옛 훅 형식이면 편집이 살아 있어도 훅은 죽어 있다. 그 사실을 같은 줄에 붙인다
  const legacy =
    f.legacyHook === true
      ? " · its [[hooks.session_start]] is the old format — current Codex ignores it, so the session-start hook does not run"
      : "";
  if (f.left !== undefined) return assetRow("skip", f.path, `left — ${f.left}${legacy}`);
  const parts: string[] = [];
  if (f.edited.length > 0)
    parts.push(`harness part left as you edited it: ${f.edited.join(" · ")}`);
  if (f.unrecorded.length > 0)
    parts.push(
      `harness part left as is (no record of what the harness wrote): ${f.unrecorded.join(" · ")}`,
    );
  if (parts.length > 0)
    parts.push("not updated to this release — delete that part and run update to take the new one");
  if (f.kept.length > 0) parts.push(`kept yours: ${f.kept.join(" · ")}`);
  if ((f.unrestored ?? []).length > 0) parts.push(unrestoredPart(f.unrestored ?? []));
  return assetRow("skip", f.path, `${parts.join(" · ")}${legacy}`);
}

/**
 * `opencode.json` 에 하네스가 쓴 몫 — 서버 이름(`mcp.<name>`)과, #944 룰 원소(`instructions[=…]`)를 하네스가 썼으면 그 값.
 * 설치자가 먼저 갖고 있던 같은 원소는 하네스 몫이 아니라 말하지 않는다(기록에 없다).
 */
function opencodeMcpPart(r: SharedWriteResult): string {
  const keys = harnessKeysInFile(r);
  const names = keys
    .map((k) => /^mcp\.(.+)$/.exec(k)?.[1])
    .filter((n): n is string => n !== undefined && !n.endsWith("{}"));
  const instructions = keys.flatMap((k) => /^instructions\[=(.*)\]$/.exec(k)?.[1] ?? []);
  const parts = [
    ...(names.length > 0 ? [`harness mcp: ${names.join(" · ")}`] : []),
    ...(instructions.length > 0 ? [`harness instructions: ${instructions.join(" · ")}`] : []),
  ];
  return parts.length > 0 ? parts.join(" · ") : "no harness part in the file";
}

/** config.toml 의 하네스 구간 — 파일 순서(`top` 이 맨 앞)대로. */
function configRegionsPart(r: SharedWriteResult): string {
  const order = (k: string) => (k === "top" ? 0 : 1);
  const regions = harnessKeysInFile(r).sort((a, b) => order(a) - order(b));
  return regions.length > 0
    ? `harness regions: ${regions.join(" · ")}`
    : "no harness part in the file";
}

/**
 * 리뷰 B1 · NOTE-2 — 지금 파일에 든 하네스 몫의 키. 기록할 몫(`portions` — 쓴 것 · 설치자가 고쳐 남긴 것) + 기록 없이
 * 남겨 둔 구간·블록(`leftAsIs`). 설치자가 지워 excluded 인 키는 어느 쪽에도 없다 — 없는 것을 있다고 말하지 않는다.
 */
function harnessKeysInFile(r: SharedWriteResult): string[] {
  // 파일에 없는 키(`missing`) · 설치자 값으로 말하는 키(`kept` — 리뷰 #693 LOW: 두 목록에 같은 키) · 뺐는데 고쳐 둔 키는 빼고 센다
  const keptOut = new Set(r.keptOut.map((id) => id.slice(id.indexOf(":") + 1)));
  const absent = new Set([...r.missing, ...r.kept, ...keptOut]);
  const inFile = (r.portions ?? []).map((p) => p.key).filter((k) => !absent.has(k));
  return [...new Set([...inFile, ...r.leftAsIs])];
}

/** 최종 Summary (STATUS / TRACKS / CLI / HOOK / WARN / OPT-IN / NEXT). */
export function renderFinalSummary(
  log: (msg: string) => void,
  spec: InstallSpec,
  report: InstallReport,
  fromWizard: boolean,
): void {
  // v26.63.2 — Summary 도 unifiedSection 으로 통일 (━━ marker).
  log(unifiedSection("Summary"));
  log("");
  log(infoRow("STATUS", c.green("Install complete")));
  log(infoRow("TRACKS", report.installedTracks.join(", ")));
  // v26.63.4 (P3): install header `CLI` 와 Summary `CLIs` 라벨 불일치 → `CLI` 로 통일.
  // v26.78.1 (R2): pairwise if-chain → spec.cli derive. antigravity 누락 + claude 무조건
  //   prepend(claude 미선택 시에도 "Claude" 표기) 버그 fix. 헤더와 동일 SSOT.
  log(infoRow("CLI", spec.cli.map((b) => CLI_SUMMARY_LABELS[b]).join(" · ")));
  // #857 — install 은 죽은 훅 참조를 지우지 않는다 — 알리는 줄은 Phase 1 행(`keptHookRefs`)이 낸다.
  if (report.external && report.external.skipped > 0) {
    log("");
    log(
      infoRow(
        "WARN",
        c.yellow(
          `${report.external.skipped} external asset${report.external.skipped > 1 ? "s" : ""} skipped (see Phase 2 above)`,
        ),
      ),
    );
  }
  // v26.102.0 (ADR-031) — v26.88.0 의 NOTE(plugin-kind 만 자체 재계산)를 대체: SSOT =
  //   report.external.excludedByCli. 구 NOTE 는 ⊘ 고지와 다른 계산식(shell-script 누락)이라
  //   같은 화면에서 숫자가 어긋났고, claude 를 함께 골라 실제 설치된 경우에도 "not installed"
  //   를 찍었다 (SOD 리뷰 F4 — no-false-ship "동일 목록 2곳 하드코딩 금지").
  if (report.external && report.external.excludedByCli.length > 0) {
    const excluded = report.external.excludedByCli;
    log("");
    log(
      infoRow(
        "EXCLUDED",
        c.dim(
          `${excluded.length} asset${excluded.length > 1 ? "s" : ""} not installed — outside [${spec.cli.join(", ")}] reach: ${excluded.map((a) => a.id).join(", ")}`,
        ),
      ),
    );
  }
  // v26.71.1 — experimental(T3) opt-in discoverability (Transparent Defaults — 숨김 0건).
  //   비대화형(--track) 에서 condition 은 맞지만 T3 라 default 제외된 자산을 --with 안내.
  //   wizard 모드는 이미 ⚠ 배지로 노출하므로 skip.
  if (!fromWizard) {
    const optIn = experimentalOptInCandidates(spec);
    if (optIn.length > 0) {
      log("");
      log(
        infoRow(
          "OPT-IN",
          c.dim(
            `${optIn.length} experimental available — add with --with <id>: ${optIn.map((a) => a.id).join(", ")}`,
          ),
        ),
      );
    }
  }
  log("");
  const primary = (spec.cli.includes("claude") ? "claude" : spec.cli[0]) ?? "claude";
  const label = CLI_SUMMARY_LABELS[primary];
  // #678 — 실제로 쓴 것만 "켜졌다" 고 말한다. Claude 몫을 하나도 못 썼으면(폴더가 밖 링크) 켜진 것이 없다.
  const outside = report.outsideLinks ?? [];
  const cats = report.categories;
  const claudeNothing =
    primary === "claude" &&
    outside.length > 0 &&
    cats !== undefined &&
    cats.rules.length + cats.skills.length + cats.agents.length + cats.hooks.length === 0;
  log(
    infoRow(
      "NEXT",
      claudeNothing
        ? `No harness rules or skills were written for ${c.bold(label)} — their folder links outside the project (see ⊘ above)`
        : outside.length > 0
          ? `Open ${c.bold(label)} — installed rules & skills are now active · ${outside.length} file(s) left outside the project (see ⊘ above)`
          : `Open ${c.bold(label)} — installed rules & skills are now active`,
    ),
  );
  // #567 · ADR-097 결정 2 — Codex 는 룰(`AGENTS.md`)·스킬은 바로 읽지만 `.codex/config.toml` 은 이 폴더를
  // 신뢰해야 켠다(실측 Codex 0.125.0: trust 전 `codex mcp list` = 서버 0 · sandbox 설정 무시). 그 한 번의
  // 확인은 Codex 가 첫 실행에서 직접 묻는다. 이번 실행이 trust 항목을 이미 등록했으면 말할 것이 없다.
  const codexTrusted =
    report.codexOptIn?.trustEntry.status === "registered" ||
    report.codexOptIn?.trustEntry.status === "already-present";
  // #637 — 플래그 없는 재설치는 codexOptIn 자체를 안 만들어, **이미 등록된** trust 를
  // 확인하지 않고 안내를 되살렸다 — Codex 는 묻지도 않는데 "trust this folder" 를 말한다.
  // 전역 config 의 해당 항목 존재를 직접 본다(등록 여부 판정은 trust-entry 의 SSOT).
  // #882 — 쓰는 쪽(`runCodexOptIn`)과 같은 자리를 본다 — 자리 규칙은 `codexConfigPath` 하나다
  const configPath = codexConfigPath();
  const configLabel = codexConfigLabel(configPath);
  const alreadyTrustedGlobally = (() => {
    try {
      if (!existsSync(configPath)) return false;
      return hasTrustEntry(readFileSync(configPath, "utf8"), spec.projectDir);
    } catch {
      return false;
    }
  })();
  if (spec.cli.includes("codex") && !codexTrusted && !alreadyTrustedGlobally) {
    // NEXT 값 열에 맞춘 이어지는 줄 — infoRow 의 들여쓰기 2 + 라벨 14 + 구분 공백 1.
    const cont = (text: string): string => `${" ".repeat(16)} ${text}`;
    log(
      cont(
        `${c.bold("Codex")} turns on .codex/config.toml (MCP · hooks · sandbox · approval) only after you trust this folder:`,
      ),
    );
    // #644 — 방금 `--with-codex-trust` 가 전역 config 를 못 읽어 쓰지 않았으면 같은 플래그를 다시 권하지 않는다.
    // #685 — 안전하게 덧붙이지 못했거나(error) 설치자가 이 폴더를 trusted 가 아닌 값으로 둔(left) 경우도 같다 — 손수 할 일을 말한다
    const trust = report.codexOptIn?.trustEntry;
    const entry = `[projects.${tomlBasicString(trust?.key ?? spec.projectDir)}]`;
    const headless =
      trust?.status === "unreadable"
        ? `headless: fix ${configLabel} (not valid TOML), then run with --with-codex-trust again`
        : trust?.status === "error"
          ? `headless: add ${entry} trust_level = "trusted" to ${configLabel} by hand (the harness could not append it safely)`
          : trust?.status === "left"
            ? `headless: ${configLabel} already has ${entry} with a trust_level other than "trusted" — the harness left your setting; change it by hand`
            : "headless: agent-harness install … --with-codex-trust";
    log(cont(`open Codex here → ${c.bold('"Trust and continue"')}   ${c.dim(`(${headless})`)}`));
  }
  // #625 — 폴더 trust 와 별개로 Codex 는 관리형이 아닌 훅을 **검토·승인**해야 돌린다(공식 문서 developers.openai.com/codex/hooks
  // "Review and trust hooks": 훅 정의의 해시로 기록 · 바뀌면 다시 검토 · 시작 때 /hooks 를 열라고 경고). 하네스가 대신 승인하지
  // 않는다 — 폴더를 이미 신뢰했어도 이 단계는 남으므로 codex 를 깔면 늘 말한다.
  if (spec.cli.includes("codex")) {
    log(
      `${" ".repeat(16)} ${c.bold("Codex")} also runs the harness session-start hook only after you review it: at first launch it warns that hooks need review — open ${c.bold("/hooks")} and trust it. The harness does not approve it for you.`,
    );
  }
  // #711 — 이번 렌더에 원격 MCP 서버가 있으면 첫 사용 로그인 · 토큰 안내
  const remote = (report.shared ?? []).find((f) => f.path === ".mcp.json")?.remote ?? [];
  for (const line of remoteMcpNextLines(remote, spec.cli)) log(`${" ".repeat(16)} ${line}`);
  // #551 리뷰 N2 — 첫 접촉 `AGENTS.md`(설치자 파일 + 하네스 블록)에는 스캐폴드를 넣지 않는다. 그 파일에 FILL 이 실제로
  // 없으면 FILL 안내에서 뺀다(안 쓴 것을 쓴 것처럼 알리지 않는다)
  // #636 — 하네스가 **새로 만든** CLAUDE.md 는 FILL 프롬프트를 갖고 태어나므로 그대로 안내한다.
  // 사용자의 기존 파일(created === false)에 FILL 이 없다면 "없는 것을
  // 채우라"고 안내할 수 없으니 뺀다(#608 · ADR-103 — 비-Claude CLI 는 `AGENTS.md` 하나를 앵커로 읽는다).
  const scaffoldFiles = scaffoldFilesForCli(spec.cli).filter(
    (f) =>
      (f === "CLAUDE.md" && report.rootClaudeMd?.created === true) ||
      hasFillPrompt(join(spec.projectDir, f)),
  );
  if (scaffoldFiles.length > 0) {
    // ADR-084 — `audit-harness-fit` 의 populate 모드가 같은 스캐폴드를 리포 근거로 채운다.
    // **실제로 깔린 경우에만** 말한다: 안 깔린 스킬을 부르라는 안내는 "advertised ≠ real" 이다.
    // 설치 여부는 설치기와 같은 spec 으로 센다(위 ASSETS 줄과 같은 이유).
    const auditInstalled =
      buildManifestSpec(spec).selectedInternalSkills?.includes("audit-harness-fit");
    const populateHint = auditInstalled
      ? `, or ask the ${c.bold("audit-harness-fit")} skill to fill it from repository evidence`
      : "";
    log(
      infoRow(
        "FILL",
        `${scaffoldFiles.map((f) => c.bold(f)).join(" · ")} — a fill-in scaffold. Open and paste each ${c.bold("<!-- FILL: … -->")} prompt to your agent to tailor it to this project${populateHint}`,
      ),
    );
  }
  log("");
}

/** 파일에 채울 자리(`<!-- FILL: … -->`)가 실제로 있는가. 못 읽으면 없다. */
function hasFillPrompt(path: string): boolean {
  try {
    return readFileSync(path, "utf8").includes("<!-- FILL:");
  } catch {
    return false;
  }
}

/**
 * ADR-086 — `skillFiles` 는 이제 스킬 **디렉터리 전체**의 파일이다(SKILL.md + references/ …).
 * 화면의 "N skills" 는 파일 수가 아니라 `<id>` 디렉터리 수여야 한다 — 8종을 골랐는데 "13 skills"
 * 로 뜨면 설치자가 자기가 안 고른 것이 깔렸다고 읽는다.
 */
export function countSkillDirs(skillFiles: ReadonlyArray<string>): number {
  const ids = new Set<string>();
  for (const f of skillFiles) {
    const m = /[\\/]\.agents[\\/]skills[\\/]([^\\/]+)[\\/]/.exec(f);
    if (m?.[1] !== undefined) ids.add(m[1]);
  }
  return ids.size;
}

/**
 * Which project-context scaffold files a given CLI selection actually writes:
 * `CLAUDE.md` only for a claude install, `AGENTS.md` only for a non-claude CLI.
 * The FILL hint must name only files that were written — advertising a file that
 * a given `--cli` never produced is the no-false-ship "advertised ≠ real" trap.
 */
export function scaffoldFilesForCli(cli: ReadonlyArray<CliBase>): string[] {
  const files: string[] = [];
  if (cli.includes("claude")) {
    files.push("CLAUDE.md");
  }
  // #608 — AGENTS.md 를 만드는 것은 비-Claude CLI 다. ADR-103 부터 Antigravity 도 이 파일을 앵커로 읽는다
  // (옛 `.agents/rules/uzys-harness.md` 는 은퇴) — 그 FILL 도 이 안내의 대상이다.
  if (cli.includes("codex") || cli.includes("opencode") || cli.includes("antigravity")) {
    files.push("AGENTS.md");
  }
  return files;
}

function formatAssetMeta(asset: ExternalAsset, version?: string): string {
  // v26.56.0 (F3) — description 제거. onAssetStart 의 → 라인이 이미 description 표시.
  // result row 는 method + source 만 간결하게 → terminal 120 char 안 wrap 방지.
  // v26.59.0 — plugin / npm-global 에 한해 version 표시 (path 기반 추출).
  const m = asset.method;
  const v = version ? ` ${c.dim(`v${version.replace(/^v/, "")}`)}` : "";
  switch (m.kind) {
    case "skill":
      // v26.63.3 (clarify M1): skill name 이 asset id 와 동일하면 중복 segment 생략.
      //   "skill · pbakaus/impeccable · impeccable" → "skill · pbakaus/impeccable"
      if (m.skill && m.skill !== asset.id) return `skill · ${m.source} · ${m.skill}`;
      return `skill · ${m.source}`;
    case "plugin":
      return `plugin · ${m.pluginId}${v}`;
    case "npm":
      // A2 (Promise audit) — ADR-020 후 npm 자산 default 는 `--save-dev`(project), `-g` 는 global scope 만.
      // 라벨에 "-g" 고정은 scope 거짓 표기 → scope-중립 "npm" 으로 정정.
      // v26.80.0 — pinned 버전 표기 (Transparent Defaults: 실행되는 정확한 버전 노출).
      return `npm · ${m.pkg}@${m.version}`;
    case "npx-run":
      return `npx · ${m.cmd}@${m.version}`;
    case "internal":
      // v26.81.0 (ADR-022) — 내부 템플릿 자산 (Phase 1 manifest 가 설치 주체).
      return `internal · templates (${m.key})`;
  }
}

/**
 * #524 — `.claude/skills/<id>` 가 이 프로젝트의 `.agents/skills/<id>` 로의 링크인 자리. install 과
 * update 가 같은 함수로 낸다. 갱신된 것과 안 된 것을 **다른 행**으로 — 한 행이면 설치자는 자기
 * 스킬이 최신인지 알 수 없다. 안 된 쪽은 이유(그 본문은 우리 기록에 없다)를 함께 적는다.
 */
function linkedSkillRows(
  log: (msg: string) => void,
  updated: ReadonlyArray<string>,
  notOurs: ReadonlyArray<string>,
): void {
  for (const id of updated) {
    log(assetRow("success", `.claude/skills/${id}`, `linked · updated via .agents/skills/${id}`));
  }
  for (const id of notOurs) {
    log(
      assetRow(
        "skip",
        `.claude/skills/${id}`,
        `linked · not ours — .agents/skills/${id} 는 이 하네스가 쓴 기록이 없어 건드리지 않았다`,
      ),
    );
  }
}

/**
 * Phase 1 rows 출력. baseline-complete progress event에서 호출 — 외부 자산 설치
 * 시작 전 즉시 화면에 표시되어야 한다 (멈춰 보임 방지).
 */
function renderPhase1Rows(
  log: (msg: string) => void,
  baseline: BaselineReport,
  verbose = false,
): void {
  // Update mode rows
  if (baseline.updateMode) {
    for (const [dir, count] of Object.entries(baseline.updateMode.updated)) {
      if (count > 0) log(assetRow("success", dir, `${count} files updated`));
    }
    // #283 — 릴리즈로 새로 생긴 자산. 갱신 건수에 합치지 않고 따로 낸다: 사용자가 안 만든
    // 파일이 늘어난 것이므로 "몇 개 갱신"과는 다른 사실이고, 조용하면 자기 것으로 오인한다.
    // 한 줄에 이어 붙이지 않는다 — 레거시 설치본에서는 십수 개가 한 번에 나온다.
    for (const path of baseline.updateMode.installedNew) {
      log(assetRow("success", path, "added by this release"));
    }
    if (baseline.updateMode.browserProfileIgnored === true) log(BROWSER_PROFILE_ROW);
    // #585 후속 — 릴리즈가 더한 것이 아니다: 기록에 있는 트랙이 다른 CLI 로만 깔려 있었고 update 가 이 CLI 에도 깔았다
    for (const f of baseline.updateMode.installedForTracks ?? []) {
      log(
        assetRow(
          "success",
          f.path,
          `recorded track ${f.tracks.join(", ")} — installed for this CLI too (it was installed for another CLI)`,
        ),
      );
    }
    // 원인이 다르면 문구도 달라야 한다. 이쪽은 전에 깔아 준 적이 있는 파일이라 사용자가
    // 지웠을 수 있다 — "이번 릴리즈에 추가됨"이라고 적으면 그 사용자에게는 거짓말이고,
    // 자기가 지운 파일이 왜 돌아왔는지 추적할 단서가 사라진다.
    // #550 — "다시 지우라"는 답이 아니다: 설치 기록이 그 자산을 설치 대상으로 보는 한 다음 update 가
    // 또 되살린다(룰·에이전트·스킬 모두 — 리뷰 N1 실측). 빼는 길은 해제를 기록하는 재설치 하나라, 그
    // 인자(install 이 실제로 받는 id — `restoredWithout`)를 채워 한 줄로 낸다. 재설치는 이미 되살아난
    // 파일을 지우지 않으므로 "그다음 다시 지운다"까지 말한다(리뷰 N2). 인자가 없는 자산은 뺄 길이
    // 없으니 그 사실을 말한다. 같은 스킬이 두 자리에서 돌아와도 인자는 하나다.
    const withoutArgs: string[] = [];
    for (const path of baseline.updateMode.restored) {
      const arg = baseline.updateMode.restoredWithout?.[path];
      if (arg === undefined) {
        log(
          assetRow(
            "success",
            path,
            "was missing — reinstalled (harness-managed — update always restores it)",
          ),
        );
        continue;
      }
      log(assetRow("success", path, "was missing — reinstalled"));
      if (!withoutArgs.includes(arg)) withoutArgs.push(arg);
    }
    if (withoutArgs.length > 0) {
      log(
        assetRow(
          "skip",
          "to keep it out",
          `deleting is undone by the next update — re-run \`agent-harness install\` with your usual flags plus ${withoutArgs.map((a) => `--without ${shellArg(a)}`).join(" ")}, then delete it again (${KEPT_OUT_SCOPE})`,
        ),
      );
    }
    // ADR-099 §4 — 함께 쓰는 파일에서 사라진 하네스 몫을 되돌렸다. 손으로 지운 것은 빼기가 아니라서 되돌리고,
    // 빼는 명령과 그 효과 범위(KEPT_OUT_SCOPE)를 같은 줄에 붙인다.
    for (const r of baseline.updateMode.restoredKeys ?? []) {
      log(assetRow("success", r.path, restoredKeysPart(r.ids)));
    }
    // ADR-099 R2 — 기록에 있는데 파일째 사라진 CLI 산출물을 되살렸다. 빼는 길은 그 CLI 를 빼는 것 하나다
    for (const f of baseline.updateMode.restoredFiles ?? []) {
      log(assetRow("success", f.path, restoredFilePart(f)));
    }
    // ADR-103 — `AGENTS.md` 를 새로 만들었거나 다른 앵커의 글을 옮겨 심었다 · 옛 Antigravity 앵커를 은퇴시켰다
    const agentsNews = agentsMdNewsRow(baseline.updateMode.agentsMd);
    if (agentsNews) log(agentsNews);
    const retired = anchorRetireRow(baseline.updateMode.anchorRetired ?? null);
    if (retired) log(retired);
    // #859 — 옛 OpenCode 커맨드 사본을 은퇴시켰다(install 화면과 같은 줄)
    const retiredCmds = retiredCommandsRow(baseline.updateMode.retiredCommands?.length ?? 0);
    if (retiredCmds) log(retiredCmds);
    // #851 (ADR-112) — 옛 update 가 프로젝트에 만든 global 외부 스킬 사본을 회수했다(백업은 아래 판정 줄이 파일마다 말한다)
    for (const row of globalCopyRows(baseline.updateMode.globalCopiesReclaimed ?? [])) log(row);
    // #677 — 기록 트랙 밖으로 새어 든 하네스 룰을 치웠다
    for (const row of outOfTrackRows(baseline.updateMode.outOfTrack)) log(row);
    // #782 — 하네스가 떠난 자리(은퇴 회수 · 트랙 밖 룰 · 옛 앵커)에 설치자 원본을 되돌렸다
    for (const row of displacedRows(baseline.updateMode.displacedRestored)) log(row);
    // ADR-099 R2 — update 도 install 과 같은 writer 로 루트 · `.claude/` 의 함께 쓰는 파일 몫을 쓴다 — 같은 행으로 말한다
    for (const f of baseline.updateMode.sharedWrites ?? []) {
      const row = sharedFileRow(f);
      if (row !== null) log(row);
    }
    // #777 — 옛 판이 쓴, 처음부터 뜬 적 없는 서버 값이 그대로 남았다. 기록이 하네스 몫이라 말하지 않아 갈아 끼우지 않았다 — 바꿀 값을 말한다
    for (const d of baseline.updateMode.deadMcp ?? [])
      log(assetRow("skip", ".mcp.json", `${d.name} — ${d.note}`));
    // #625 — 외부 CLI 의 함께 쓰는 파일에서 남긴 하네스 몫. install 은 `sharedRow` 로 말하는데 update 는 이 결과를 버려
    // 리전 안을 고친 설치자에게 아무 말도 안 했다 — 편집이 살았는지 · 그 구간이 이번 판을 못 받았는지 모른다
    for (const f of baseline.updateMode.sharedLeft ?? []) {
      log(sharedLeftRow(f));
      if (f.retiredFeatures !== undefined) log(retiredFeaturesRow(f.path, f.retiredFeatures));
    }
    // 리뷰 #693 NOTE-1 — update 도 install 과 같은 줄로 말한다(뺐지만 남은 것은 더 갱신하지 않는다)
    for (const row of excludedStillThereRows(baseline.updateMode.excludedStillThere ?? []))
      log(row);
    for (const r of baseline.updateMode.excludedKeys ?? []) {
      log(assetRow("success", r.path, excludedKeyParts(r).join(" · ")));
    }
    const legacy = legacyRestoredRow(baseline.updateMode.legacyRestored ?? []);
    if (legacy !== null) log(legacy);
    for (const row of legacyReleasedCatalogRows(baseline.updateMode.legacyReleasedCatalog ?? []))
      log(row);
    // #817 — 하네스 파일에 한 일(백업 · 지우기)은 파일마다 판정의 줄 그대로 — install 과 같은 줄(`judgedRow`). 편집 · 체크섬 없음 ·
    // 같은 이름의 설치자 파일 · 은퇴 회수 · 번들 밖 스킬 파일을 영역마다 따로 세지 않는다 — 까닭은 판정이 낸 줄이 말한다
    for (const j of baseline.updateMode.judged ?? []) log(judgedRow(j));
    // #480 — 고르지 않은 묶음은 건드리지 않았음을 말한다. 조용하면 "update 를 돌렸는데 룰이
    // 그대로다"가 결함으로 읽힌다.
    if (baseline.updateMode.skippedGroups.length > 0) {
      log(
        assetRow(
          "skip",
          "not selected — untouched",
          `${baseline.updateMode.skippedGroups.join(", ")} · run again with --only or the wizard to include`,
        ),
      );
    }
    if (baseline.updateMode.claudeMdUpdated) {
      log(assetRow("success", HARNESS_ANCHOR_FILE, "refreshed from template"));
    }
    // P5 이행 (ADR-060) — v26.140.0 이전 설치본은 앵커가 `.claude/CLAUDE.md` 라 루트에 없다.
    // 이번 update 가 만든 앵커와 사용자 `CLAUDE.md` 에 얹은 import 줄을 **화면에 남긴다**:
    // 조용히 하면 앵커 계약이 바뀐 사실도, 자기 CLAUDE.md 가 한 줄 늘었다는 사실도 모른다.
    if (baseline.updateMode.anchorCreated) {
      log(assetRow("success", HARNESS_ANCHOR_FILE, "created from template (anchor migration)"));
    }
    if (baseline.updateMode.rootImportAdded) {
      log(assetRow("success", "CLAUDE.md", `${HARNESS_IMPORT_LINE} import added`));
    }
    // ADR-085 — 관리 블록 안(상시 스킬 안내)이 깔린 스킬을 따라 바뀌었으면 말한다. 사용자
    // 파일의 한 구간이 바뀐 것이라 조용히 넘기지 않는다.
    if (baseline.updateMode.rootBlockRefreshed) {
      log(
        assetRow(
          "success",
          "CLAUDE.md",
          "harness block refreshed (skills that apply continuously)",
        ),
      );
    }
    // #528 BLOCKER-6 — 기록에 없는 `.claude/` 는 건너뛰되 침묵하지 않는다. 설치자 디렉터리와
    // 앵커 기록이 지워진 옛 claude 설치본이 같은 모양이라, 판정 대신 사실과 복구 명령을 낸다.
    if (baseline.updateMode.claudeUnrecorded) {
      log(
        assetRow(
          "skip",
          ".claude/",
          `present but not recorded as installed — left untouched. If its rules/ · agents/ · hooks/ · skills/ came from this tool (you did not write them), run \`${baseline.updateMode.claudeUnrecorded}\` once to re-record them and updates resume; otherwise this directory is yours`,
        ),
      );
    }
    // 구 앵커는 지우지 않는다(사용자 편집 여부 판정 불가) — 대신 죽은 사본이라는 사실을 알린다.
    if (baseline.updateMode.legacyAnchor) {
      log(assetRow("skip", baseline.updateMode.legacyAnchor, LEGACY_ANCHOR_NOTE));
    }
    const agentsImport = agentsMdImportRow(baseline.agentsMdImport);
    if (agentsImport !== null) log(agentsImport);
    // #524 — 이 프로젝트의 `.agents/skills/<id>` 로의 링크는 "남의 것" 행이 아니라 여기서 말한다.
    linkedSkillRows(
      log,
      baseline.updateMode.skillsLinked ?? [],
      baseline.updateMode.skillsLinkedNotOurs ?? [],
    );
    // 2026-08-02 (ADR-062) — 다른 도구(`npx skills add`)가 소유한 자리는 건너뛴다. 그 사실을
    // 안 보이면 사용자는 "이 스킬만 왜 안 갱신되지"를 추적할 방법이 없고, 반대로 조용히
    // 덮어썼다면 자기 저장소가 바뀐 줄도 모른다. 둘 다 침묵이 문제라 건수가 아니라 이름을 낸다.
    // #343 — **종류를 단정하지 않는다.** 판정이 `isSymbolicLink()` 에서 "디렉터리가 아닌 것
    // 전부"로 넓어져 일반 파일·FIFO·깨진 링크도 이 행에 들어온다. 아래 install 행과 같은 어휘다.
    if (baseline.updateMode.skillsSkippedLinks.length > 0) {
      log(
        assetRow(
          "skip",
          ".claude/skills owned by another tool",
          `${baseline.updateMode.skillsSkippedLinks.join(", ")} · 그 자리가 우리 디렉터리가 아니라 갱신하지 않았다`,
        ),
      );
    }
    // #848 — 번들 밖 파일을 지우지 못했다(권한 등). 조용하면 설치자는 남은 파일이 왜 남았는지 모른다.
    const pruneFailed = baseline.updateMode.skillsPruneFailed ?? [];
    if (pruneFailed.length > 0) {
      log(
        assetRow(
          "skip",
          ".claude/skills not in bundle",
          `${pruneFailed.join(", ")} · could not be read, backed up, or removed (permissions?) — left in place; the next update tries again`,
        ),
      );
    }
    // #678 — 실체가 프로젝트 밖이라 쓰지 않은 자리. install · uninstall 과 같은 판정 · 같은 줄.
    for (const row of outsideLinkRows(baseline.updateMode.outsideLinks ?? [])) log(row);
    // #343 — 외부 CLI 산출물(`.agents/skills/<id>` 등)에서 같은 이유로 건너뛴 자리.
    // `.claude/skills linked` 와 나눠 내는 이유는 자리가 달라서다 — 옮겨야 할 경로를 그대로 낸다.
    if (baseline.updateMode.foreignOwned.length > 0) {
      log(
        assetRow(
          "skip",
          "owned by another tool",
          `${baseline.updateMode.foreignOwned.join(", ")} · 그 자리가 우리 것이 아니라 건드리지 않았다`,
        ),
      );
    }
    // 2026-08-16 (ADR-072) — `.mcp-allowlist` 은퇴. 이 줄이 없으면 사용자는 자기 저장소에서
    // 파일 하나가 사라진 것만 보고 이유를 못 찾는다. 백업 경로를 함께 내는 이유는 그게
    // "되돌릴 수 있다"의 유일한 증거이기 때문이다 — 경로 없이 "백업했다"는 안내는 검증 불가다.
    if (baseline.updateMode.mcpAllowlistRetired) {
      log(
        assetRow(
          "skip",
          ".mcp-allowlist",
          `retired · the hook that read it is gone — backed up as ${shortenPath(baseline.updateMode.mcpAllowlistRetired)}`,
        ),
      );
    }
    // ADR-089 (#445) — 은퇴한 에이전트. 스킬 은퇴 행(아래)과 같은 규율이다: 지우지 않고
    // **지워도 된다는 사실과 대신 쓸 것**을 말한다. 대안을 함께 적는 이유는 은퇴가 곧 기능
    // 상실로 읽히면 사용자가 파일을 붙들기 때문이다 — 여기서는 벤더 기본 기능이 대안이다.
    for (const id of baseline.updateMode.retiredAgents) {
      const instead = RETIRED_AGENTS.find((a) => a.id === id)?.instead;
      log(
        assetRow(
          "skip",
          "agents",
          `${id} · 이 릴리즈에서 은퇴 — .claude/agents/${id}.md 를 지워도 된다` +
            (instead === undefined ? "" : ` · ${instead}`),
        ),
      );
    }
    // ADR-090 (#458) — 트랙에서 **강등된** 에이전트. 위 은퇴 행과 사용자가 할 일은 같고(지워도
    // 된다) 사실은 다르다 — 이건 **다른 트랙에는 여전히 가는** 자산이다. 그래서 "은퇴"라 하지
    // 않고 어느 트랙 전용인지를 말한다. 목록을 여기 적지 않으려고 배선 SSOT(`TRACK_AGENTS`)를
    // 돌면서 보고된 id 만 찍는다 — 트랙명도 그 패턴에서 그대로 derive 한다.
    for (const [id, pattern] of TRACK_AGENTS) {
      if (!baseline.updateMode.demotedAgents.includes(id)) continue;
      log(
        assetRow(
          "skip",
          "agents",
          `${id} · 이 트랙에서는 더 이상 설치하지 않는다 — ${pattern.split("|").join(" · ")} 트랙 전용 · .claude/agents/${id}.md 를 지워도 된다`,
        ),
      );
    }
    // #746 리뷰 BLOCKER-1 — update 는 기록 밖 죽은 훅 참조를 **지우지 않는다**(설치자 몫 · install #603 과 같다).
    // 실제로 한 일(남겼다)과 어느 참조인지를 경로로 말한다 — 건수만 찍으면 설치자는 무엇을 볼지 모른다.
    // #746 재리뷰 B-1 — 옛 템플릿이 깐 은퇴 하네스 배선은 하네스 몫이라 걷었다. 설치자 몫("yours")과 한 줄에 섞지 않는다.
    const retiredRefs = baseline.updateMode.retiredHookRefsRemoved ?? [];
    if (retiredRefs.length > 0) {
      log(
        assetRow(
          "success",
          "settings.json retired hook refs",
          `${retiredRefs.length} removed (harness wiring from an earlier release; script gone: ${retiredRefs.join(", ")})`,
        ),
      );
    }
    const staleRefs = baseline.updateMode.staleHookRefs;
    if (staleRefs.length > 0) {
      log(
        assetRow(
          "skip",
          "settings.json stale hook refs",
          `${staleRefs.length} left (yours — not in the install record; script missing: ${staleRefs.join(", ")})`,
        ),
      );
    }
    // v26.134.0 (R-3j-A · ADR-049) — 외부 CLI 산출물도 갱신 대상이 됐다. 화면에 안 보이면
    // codex/opencode 사용자는 update 가 자기 CLI 를 건드렸는지 알 수 없고, 그 침묵이 곧
    // "update 는 .claude/ 만 한다"는 오해를 유지시킨다.
    if (baseline.updateMode.externalUpdated > 0) {
      log(
        assetRow(
          "success",
          "external CLI artifacts",
          `${baseline.updateMode.externalUpdated} files updated`,
        ),
      );
    }
    // #774 (N3) — 옛 판이 바이트 그대로 쓴 `AGENTS.md` 절을 뺐다. 기록 sha 그대로라 조용히 덮던 자리 — 사라진 절을 말하고
    // 백업이 있다고 알린다(ADR-111)
    const legacyDropped = baseline.updateMode.agentsMdLegacyDropped ?? 0;
    if (legacyDropped > 0) {
      log(
        assetRow(
          "success",
          "AGENTS.md",
          `removed ${legacyDropped} section(s) written by an older harness version (saved a copy as AGENTS.md.backup-<time>)`,
        ),
      );
    }
    // #774 — 옛 판의 하네스 이름 절(`Session Start` …)을 설치자가 고쳤다. 절 모델에서 그 절은 하네스 몫이라 지금 판으로 바뀐다 —
    // 고친 글이 라이브에서 빠지므로 그 글이 어디 있는지 말한다(사용자 결정 ⓓ)
    const legacyEdited = baseline.updateMode.agentsMdLegacyEdited ?? [];
    if (legacyEdited.length > 0) {
      log(
        assetRow(
          "skip",
          "AGENTS.md",
          `${legacyEdited.length} harness section(s) you had edited (${legacyEdited.join(" · ")}) now hold the current version — your edit is in the copy AGENTS.md.backup-<time>`,
        ),
      );
    }
    // #761 Q3 — 같은 이름에 내용까지 하네스 판과 같던 설치자 파일. 매 update 같은 줄이 나므로 한 행으로 묶는다(N9)
    const displacedSame = baseline.updateMode.displacedSame ?? [];
    if (displacedSame.length > 0) {
      log(
        assetRow(
          "skip",
          "same as the harness version",
          `${displacedSame.length} ${LINES.sameAsHarness} · ${displacedSame.join(", ")}`,
        ),
      );
    }
    // #374 — 외부 스킬(`npx skills add` 로 깐 것)은 위 행과 **다른 자산**이다. 이 행이 없던
    // 동안 사용자는 `external CLI artifacts` 를 보고 스킬도 갱신된 줄 알았고, 실제로는 첫 설치
    // 판본이 영영 남았다. 그래서 성공·실패·판정불가가 **각자 한 줄**을 갖는다 — 셋을 같은
    // 침묵으로 합치는 것이 이 결함의 정체였다.
    if (baseline.updateMode.externalSkillsRefreshed > 0) {
      log(
        assetRow(
          "success",
          "external skills",
          `${baseline.updateMode.externalSkillsRefreshed} refreshed from upstream`,
        ),
      );
    }
    // #918 — 갱신은 했지만 일부 CLI 자리는 링크로 밖이라 부르지 않았다 — install 과 같은 줄로 그 자리를 말한다
    for (const row of leftAsIsRows(baseline.updateMode.externalSkillsLeftAsIs ?? [])) log(row);
    if (baseline.updateMode.externalSkillsFailed.length > 0) {
      // 실패가 여럿이면 이름만 낸다 — 사유를 전부 이어 붙이면 한 줄이 1,000자를 넘어 표
      // 정렬이 깨진다(리뷰 NIT-1). 사유는 첫 건만 대표로 싣는다: 대개 같은 원인이다.
      const failed = baseline.updateMode.externalSkillsFailed;
      const head = failed[0] as { id: string; message: string };
      const meta =
        failed.length === 1
          ? `${head.id}: ${head.message}`
          : `${failed.map((f) => f.id).join(", ")} (${failed.length}건) · 예: ${head.message}`;
      log(assetRow("skip", "external skills", `${meta} · 다음 update 에서 다시 시도한다`));
    }
    // ADR-104 (#726) — 이 릴리즈가 카탈로그에서 뺀 자산(설치 기록 기준). 자산마다 한 줄: 무엇이 됐는지 · 깐 것은 남는다 ·
    // 새 것 받기 · 옛 것 치우기. 아래 일반 줄에는 이 id 가 들어가지 않는다(update-mode 가 뺀다).
    for (const row of catalogRemovedRows(baseline.updateMode.catalogRemoved ?? [])) log(row);
    // 기록에는 있는데 카탈로그에서 사라진 자산 — "갱신했다"에 섞이면 사용자는 일부만 갱신된
    // 것을 모른다.
    //
    // ADR-088 (#426) — 한 문구로 뭉치지 않는다. 사용자가 할 일이 셋으로 갈린다: 개명된 것은
    // **새 이름으로 다시 받아야** 하고, 은퇴한 것은 **지워도 되고**, 나머지는 우리가 모른다.
    // 같은 줄로 말하면 은퇴한 스킬의 새 판을 찾아 헤맨다. 매핑은 카탈로그가 소유한다.
    if (baseline.updateMode.externalSkillsNotInCatalog.length > 0) {
      const ids = baseline.updateMode.externalSkillsNotInCatalog;
      for (const id of ids) {
        const renamedTo = RENAMED_SKILL_IDS[id];
        if (renamedTo) {
          log(
            assetRow(
              "skip",
              "skills",
              `${id} 는 ${renamedTo} 가 됐다 · ${renamedTo} 는 new-skills 묶음이 깐다 · 옛 디렉터리(.claude/skills 또는 .agents/skills)의 ${id} 는 지워도 된다`,
            ),
          );
        } else if (RETIRED_SKILL_IDS.includes(id)) {
          log(
            assetRow(
              "skip",
              "skills",
              `${id} · 이 릴리즈에서 은퇴 — 옛 디렉터리(.claude/skills 또는 .agents/skills)의 ${id} 는 지워도 된다`,
            ),
          );
        }
      }
      const unknown = ids.filter((id) => !RENAMED_SKILL_IDS[id] && !RETIRED_SKILL_IDS.includes(id));
      if (unknown.length > 0) {
        log(
          assetRow(
            "skip",
            "external skills",
            `${unknown.join(", ")} · 카탈로그에 없어 갱신 대상이 아니다`,
          ),
        );
      }
    }
    // 레거시 설치본 — "갱신할 게 없다"와 "무엇을 갱신할지 모른다"는 다른 사실이다.
    if (baseline.updateMode.externalSkillsUnknown) {
      log(
        assetRow(
          "skip",
          "external skills",
          "설치 기록이 없어 갱신 대상을 판정할 수 없다 · `agent-harness install` 로 다시 깔면 기록된다",
        ),
      );
    }
    return;
  }

  // Fresh / add / reinstall — Phase 1 rows
  // #551 PR-3 — 하네스 파일 판정의 알릴 줄. 백업한 파일마다 실제 백업 경로를 댄다(판정의 `line` 그대로).
  const judgedBackups = new Set<string>();
  for (const j of baseline.judged ?? []) {
    if (j.backupAbs !== undefined) judgedBackups.add(j.backupAbs);
    log(judgedRow(j));
  }
  // #800 — 함께 쓰는 파일의 줄이 백업 자리를 이미 댄다(`excludedKeyParts`)
  for (const f of baseline.shared ?? []) {
    if (f.backupAbs !== undefined && f.removedEdited.length > 0) judgedBackups.add(f.backupAbs);
  }
  // #678 — 실체가 프로젝트 밖이라 쓰지 않은 자리(링크 하나에 한 줄).
  for (const row of outsideLinkRows(baseline.outsideLinks ?? [])) log(row);
  // #677 — 기록 트랙 밖으로 새어 든 하네스 룰을 치웠다(백업 경로는 그 줄이 댄다)
  for (const row of outOfTrackRows(baseline.outOfTrack)) log(row);
  // #782 — 하네스가 떠난 자리(트랙 밖 룰 · 옛 앵커)에 설치자 원본을 되돌렸다
  for (const row of displacedRows(baseline.displacedRestored)) log(row);
  // 외부 CLI 산출물 · 링크 본문의 백업 — 판정 줄이 없는 쪽만(같은 백업을 두 번 말하지 않는다).
  if (baseline.backups) {
    for (const b of baseline.backups) {
      if (judgedBackups.has(b)) continue;
      log(assetRow("success", "backup", shortenPath(b)));
    }
  }
  // v26.57.1 (F2) — multi-line 구조 (header + use + files). visual hierarchy + width-safe.
  // 사용자 image 검증 (2026-05-17): 단일 라인 description 이 width 좁을 때 wrap → 들여쓰기 깨짐.
  // #603 — install 은 죽은 훅 참조를 지우지 않는다(설치자 몫일 수 있다). 한 줄로 알리기만 한다.
  if (baseline.keptHookRefs?.length) {
    log(
      infoRow(
        "HOOK",
        c.yellow(
          `settings.json 에 스크립트가 없는 훅 참조 ${baseline.keptHookRefs.length}건 — 지우지 않았다 ` +
            `(${baseline.keptHookRefs.join(", ")})`,
        ),
      ),
    );
  }
  const cats = baseline.categories;
  if (cats) {
    // v26.63.0 — files 라인은 verbose 옵션 시만. 기본은 카운트 + use 1 줄.
    // v26.63.2 — polish: label + count 칼럼 fixed-width 정렬 (28 char). spacing scale 일관.
    const phase1Row = (label: string, count: number, useText: string, files?: string[]) => {
      const labelCol = `${c.bold(label)} ${c.dim(`(${count})`)}`;
      const padded = padDisplay(labelCol, 28);
      log(`  ${c.green("✓")} ${padded} ${c.dim(useText)}`);
      if (verbose && files && files.length > 0) {
        log(`      ${c.dim("└ files:")} ${c.dim(files.join(", "))}`);
      }
    };

    if (cats.rules.length > 0) {
      // #618 — 정적 열거는 안 깔리는 룰 이름(tests·ship checklist)을 부른다. 같은 함수 주석이
      // agents 라벨에 대해 밝힌 원칙("이름을 부르면 화면이 없는 자산을 계속 부른다")을 여기 적용:
      // use-text 도 실제 설치 집합에서 조립한다.
      phase1Row("rules", cats.rules.length, cats.rules.join(" · "), cats.rules);
    }
    if (cats.agents.length > 0) {
      // ADR-090 (#452) — 라벨을 자산 중립으로. 은퇴·강등으로 목록이 트랙마다 달라졌고, 이름을
      // 부르면 화면이 없는 자산을 계속 부른다(ADR-073 의 `/ecc:*` 와 같은 형태). 실제 이름은
      // `--verbose` 의 files 줄이 낸다.
      // #618 — 마찬가지로 실제 집합에서 조립(비즈니스 트랙에 없는 implementation lane 을
      // 이름으로 부르던 것). --verbose 의 files 줄과 같은 원천이다.
      phase1Row("agents", cats.agents.length, cats.agents.join(" · "), cats.agents);
    }
    if (cats.hooks.length > 0) {
      phase1Row("hooks", cats.hooks.length, "session-start · protect-files", cats.hooks);
    }
    // 2026-08-16 (ADR-073) — 라벨에서 `/ecc:*` 를 뺐다. 명령 템플릿이 하나도 남지 않아 이 행은
    // 지금 뜨지 않지만, 분류기(`.claude/commands/` 접두)는 일반형이라 명령이 다시 생기면 그대로
    // 센다. 그때 화면이 없어진 자산의 이름을 부르지 않도록 라벨을 자산 중립으로 둔다.
    if (cats.commands > 0) {
      phase1Row("commands", cats.commands, "slash commands");
    }
    if (cats.skills.length > 0) {
      phase1Row(
        "skills",
        cats.skills.length,
        "bundled methodology skills (track · opt-in)",
        cats.skills,
      );
    }
  } else {
    // v0.6.0 backwards compat — categories 없는 fakeReport 등
    log(assetRow("success", "rules + hooks + commands + agents", `${baseline.filesCopied} files`));
    log(assetRow("success", "skeleton", `${baseline.dirsCopied} dirs`));
  }
  // 2026-08-16 — 사용자가 3단계에서 **체크를 푼** 트랙 자산. 위 행들은 "무엇이 깔렸는가"만
  // 말하므로, 이 줄이 없으면 해제가 실제로 먹혔는지 화면에서 확인할 길이 없다. 0건이면 안 뜬다.
  // 이름을 전부 낸다 — 건수만 찍으면 어느 것이 빠졌는지 추적할 수 없다.
  // 디스크에 남은 것은 아래 한 줄씩(ADR-099 R3) — 여기서는 실제로 빠진 것만 센다.
  const onDisk = new Set(baseline.baselineExcludedOnDisk);
  const gone = baseline.baselineExcluded.filter((t) => !onDisk.has(t));
  if (gone.length > 0) {
    const names = gone.map((t) => t.replace(/^\.claude\//, ""));
    log(assetRow("skip", "excluded by you", `${names.length} — ${names.join(", ")}`));
  }
  // ADR-099 R3 — 뺐는데 앞 설치가 놓은 것이 그대로 있다. 하네스는 빼기를 이유로 지우지 않으므로, 표시가 없으면 화면이
  // "빠졌다" 고 말하는 동안 그 룰은 계속 상주한다(체크 해제 ≠ 제거). `uninstall --only` 는 카탈로그 자산만 받는다.
  for (const row of excludedStillThereRows(baseline.excludedStillThere ?? [])) log(row);
  // #524 — 링크 자리의 공유 본문. update 와 같은 행을 쓴다(같은 자리를 명령마다 다르게 부르지 않는다).
  linkedSkillRows(log, baseline.baselineLinked ?? [], baseline.baselineLinkedNotOurs ?? []);
  // #343 — 자리가 남의 것이라 건너뛴 자산. 이 줄이 없으면 사용자는 자기가 3단계에서 고른
  // 스킬이 왜 없는지 알 방법이 없다 (설치는 성공으로 끝났으니 실패 메시지도 없다).
  // 어떻게 해야 받을 수 있는지까지 적는다 — 원인만 알려주는 안내는 다음 행동을 못 만든다.
  if (baseline.baselineForeignOwned.length > 0) {
    // 경로를 **자르지 않는다**. 목록에 `.claude/skills/<id>` 와 `.agents/skills/<id>` 가 섞이고
    // (전자는 Claude Code, 후자는 codex·antigravity 자리), 접두를 지우면 둘이 같은 것처럼 보인다.
    // 종류를 열거하지도 않는다 — 링크 말고 파일·FIFO·하드링크도 실제로 도달 가능하다.
    log(
      assetRow(
        "skip",
        "owned by another tool",
        `${baseline.baselineForeignOwned.length} — ${baseline.baselineForeignOwned.join(", ")} · 그 자리가 우리 것이 아니라 건드리지 않았다 · 하네스 판본을 받으려면 그 자리를 옮기고 재설치`,
      ),
    );
  }
  // v26.63.4 (P3): Templates section 의 assetRow 호출 labelWidth=28 명시 → phase1Row 와 column 정렬.
  //   default 40 은 External assets 의 긴 asset id (python-performance-optimization 등) 용 — 별개.
  const TEMPLATES_COL = 28;
  if (baseline.rootClaudeMd) {
    const n = baseline.rootClaudeMd.tracks.length;
    // 기존 사용자 파일에는 스캐폴드를 쓰지 않는다 — 두 경우를 같은 문구로 보고하면 그게 곧
    // 거짓 보고다 (P5 · ADR-060: 루트 CLAUDE.md 는 더 이상 덮어쓰지 않는다).
    log(
      assetRow(
        "success",
        "CLAUDE.md (root)",
        rootClaudeMdMeta(baseline.rootClaudeMd, n),
        TEMPLATES_COL,
      ),
    );
  }
  // #595 — 기록 없는 옛 판 설치본의 옛 앵커. update 가 기록 있는 설치본에 내는 줄과 같은 문장이다.
  if (baseline.legacyAnchor) {
    log(assetRow("skip", baseline.legacyAnchor, LEGACY_ANCHOR_NOTE, TEMPLATES_COL));
  }
  const agentsImport = agentsMdImportRow(baseline.agentsMdImport, TEMPLATES_COL);
  if (agentsImport !== null) log(agentsImport);
  // v26.108.0 (ADR-037) — CI 스캐폴드 (opt-in). no-clobber: 기존 파일 보존은 skip 행으로
  //   정직 보고 (숨기면 "설치됨" 오인 — no-false-ship).
  if (baseline.ciScaffold) {
    for (const f of baseline.ciScaffold.written) {
      log(assetRow("success", f, "CI scaffold (fill-in template)", TEMPLATES_COL));
    }
    for (const f of baseline.ciScaffold.skippedExisting) {
      log(assetRow("skip", f, "exists — preserved (no overwrite)", TEMPLATES_COL));
    }
  }
  if (baseline.skipped > 0) {
    log(
      assetRow(
        "skip",
        "manifest entries (applies → false)",
        `${baseline.skipped} skipped`,
        TEMPLATES_COL,
      ),
    );
  }
  // #551 PR-3 — 함께 쓰는 파일은 판정에서 나온 줄로 말한다(하네스 몫만 썼는지 · 못 읽어 남겼는지).
  const shared = baseline.shared;
  if (shared !== undefined) {
    for (const f of shared) {
      const row = sharedFileRow(f);
      if (row !== null) log(row);
    }
  } else {
    // 판정 결과가 없는 보고(화면 픽스처) — 옛 표기
    const mcpList = baseline.mcpServers.join(", ") || "(none)";
    log(assetRow("success", ".mcp.json", mcpList, TEMPLATES_COL));
  }
  // #492 — ECC fallback hint 삭제. 폴백 사본도 `ecc-plugin` 자산도 없어져 "무엇 대신 무엇이
  //   깔렸다"고 말할 대상 자체가 없다.
  if (baseline.envFiles.envExampleCreated) {
    log(assetRow("success", ".env.example", "Supabase token guide"));
  }
  if (baseline.envFiles.browserProfileIgnores?.includes(BROWSER_PROFILE_IGNORE) === true) {
    log(BROWSER_PROFILE_ROW);
  }
  if (shared === undefined && baseline.envFiles.gitignoreEnvAdded) {
    log(assetRow("success", ".gitignore", "+ .env"));
  }
  if (shared === undefined && baseline.envFiles.gitignoreNpxSkillsAdded.length > 0) {
    log(
      assetRow(
        "success",
        ".gitignore",
        `+ ${baseline.envFiles.gitignoreNpxSkillsAdded.join(" ")} (agent CLI / harness artifacts)`,
      ),
    );
  }
  const legacy = legacyRestoredRow(baseline.legacyRestored ?? []);
  if (legacy !== null) log(legacy);
  for (const row of legacyReleasedCatalogRows(baseline.legacyReleasedCatalog ?? [])) log(row);
  for (const row of releasedRows(baseline.releasedThisRun ?? [])) log(row);
  for (const p of baseline.pendingKeyExcludes ?? []) {
    log(
      `  ${c.yellow(symbol.skip)} ${p.id} — excluded and recorded, not applied yet: this run did not touch ${p.path}. It is taken out on the next run that does (update, or install with that CLI)`,
    );
  }
  log("");
}

/**
 * 하네스 파일 한 줄 — 판정(`judge`)의 줄 그대로. 백업했으면 그 파일의 실제 백업 경로가 줄 안에 있다
 * (`<file>.backup-<time>` 자리표시를 writer 가 바꿨다).
 */
export function judgedRow(j: JudgedWrite): string {
  return j.backup !== undefined
    ? `  ${c.green(symbol.success)} backed up  ${j.path} — ${j.line}`
    : `  ${c.yellow(symbol.skip)} ${j.path} — ${j.line}`;
}

/**
 * #678 — 링크를 따라가면 프로젝트 밖이라 쓰지 않은 자리. **링크 하나에 한 줄**이다 — 폴더 링크 아래 파일이 여럿이어도
 * 설치자가 할 일(그 링크를 실파일·실폴더로 바꾸기)은 하나다. 대상 경로를 함께 댄다: 그 파일이 바이트 그대로라는 사실을
 * 설치자가 직접 확인할 자리다.
 */
/**
 * #677 — 기록 트랙 밖이라 치운 하네스 파일. 고친 파일은 그 파일 하나의 백업 경로를 댄다. "your tracks" 라 하지 않고 **기록된
 * 트랙**을 밝힌다 — 옛 판이 덮어쓴 기록을 근거로 되살리지 못한 경우(claude 없이 깐 트랙)는 #677 본래 대상과 기록으로 가를 수
 * 없어서, 그 트랙을 골랐던 설치자가 되돌리는 명령을 같은 줄에 붙인다(리뷰 B1).
 */
/**
 * #782 — 하네스가 떠난 자리를 빌렸던(`displaced`) 설치자 원본의 되돌리기. 되돌렸으면 백업 경로와 함께 · 못 되돌렸으면 그
 * 까닭(`judgeDisplaced` 의 줄) · 할 것이 없었으면 말하지 않는다. uninstall 의 같은 줄과 같은 동사(`put back`)다.
 */
export function displacedRows(outcomes: ReadonlyArray<DisplacedOutcome> | undefined): string[] {
  return (outcomes ?? []).flatMap((d) =>
    d.verdict === "restore"
      ? [assetRow("success", d.path, `yours — put back (from ${d.backup})`)]
      : d.verdict === "advise"
        ? [assetRow("skip", d.path, d.line)]
        : [],
  );
}

export function outOfTrackRows(r: OutOfTrackReclaim | undefined): string[] {
  if (r === undefined) return [];
  const recorded = r.recordedTracks.join(", ");
  const back = (path: string): string => {
    const [first, ...rest] = r.bringBack[path] ?? [];
    if (first === undefined) return "";
    const or = rest.length > 0 ? ` (or ${rest.join(", ")})` : "";
    return ` · if you picked ${first}${or} for Antigravity, bring it back: agent-harness install --track ${first} --cli antigravity`;
  };
  return [
    // 리뷰 B2 — 지우지 않고 남겼다(claude 사본이 기록에 있다). 기록 트랙 밖이라 갱신되지 않는다는 사실과 기록하는 명령을 말한다
    ...r.kept.map((path) => {
      const [first, ...rest] = r.bringBack[path] ?? [];
      const or = rest.length > 0 ? ` (or ${rest.join(", ")})` : "";
      const record =
        first === undefined
          ? ""
          : ` · if you picked ${first}${or}, record it so this rule is refreshed: agent-harness install --track ${first} --cli antigravity`;
      return assetRow(
        "skip",
        path,
        `not in the recorded tracks (${recorded}) — kept: its Claude Code copy is in the install record${record}`,
      );
    }),
    ...r.removed.map((path) =>
      assetRow("success", path, `not in the recorded tracks (${recorded}) — removed${back(path)}`),
    ),
    ...r.backedUp.map((b) =>
      assetRow(
        "success",
        b.path,
        `not in the recorded tracks (${recorded}) — you edited it, saved as ${shortenPath(b.backup)}, removed${back(b.path)}`,
      ),
    ),
  ];
}

export function outsideLinkRows(links: ReadonlyArray<OutsideLink>): string[] {
  const groups = new Map<string, OutsideLink[]>();
  for (const o of links) groups.set(o.link, [...(groups.get(o.link) ?? []), o]);
  const rows: string[] = [];
  for (const [link, group] of groups) {
    const first = group[0];
    if (first === undefined) continue;
    const fileLink = group.length === 1 && first.path === link;
    rows.push(
      fileLink
        ? `  ${c.yellow(symbol.skip)} ${link} — left as is: the link points outside the project (${first.linkTarget}). Not written; replace the link with a regular file to get the harness version.`
        : `  ${c.yellow(symbol.skip)} ${link}/ — left as is: the link points outside the project (${first.linkTarget}), ${group.length} file(s) not written. Replace the link with a regular folder to get the harness version.`,
    );
  }
  return rows;
}

/**
 * 함께 쓰는 파일 한 줄 — 판정(`judge`)의 줄 + 어댑터가 실제로 한 일. 없는 `.gitignore` 처럼 아무것도 안 한
 * 파일은 말하지 않는다. 못 읽은 파일은 `⊘ left <file> — could not read it (…)` 한 줄이다(#574).
 */
export function sharedFileRow(f: SharedWrite): string | null {
  if (f.line === "") return null;
  if (f.verdict === "leave+advise") return `  ${c.yellow(symbol.skip)} left  ${f.path} — ${f.line}`;
  const parts = [f.line];
  if (f.added.length > 0) parts.push(`added: ${f.added.join(", ")}`);
  // #722 (ADR-106) — `.mcp.json` 은 갈아 끼운 서버 · 걷은 은퇴 서버를 이름과 까닭으로 말한다(update 뒤 무엇이 바뀌었는지)
  if (f.path === ".mcp.json") parts.push(...mcpChangeParts(f));
  if (f.kept.length > 0) parts.push(`kept yours: ${f.kept.join(", ")}`);
  if (f.restored.length > 0) parts.push(restoredKeysPart(f.restored));
  if (f.unrestored.length > 0) parts.push(unrestoredPart(f.unrestored));
  parts.push(...excludedKeyParts(f));
  // #881 — 못 되돌린 몫이 있으면 성공(✓)으로 말하지 않는다
  const ok = f.changed && f.unrestored.length === 0;
  const row = assetRow(ok ? "success" : "skip", f.path, parts.join(" · "), 28);
  // ADR-100 — 기록 폴더를 통째로 무시하던 줄을 걷었다: 그 폴더가 이제 커밋 대상이라는 것을 같은 자리에서 말한다
  if (f.path === ".gitignore" && (f.retired ?? []).includes(GITIGNORE_RECORD_DIR_LINE)) {
    return `${row}\n${assetRow("success", f.path, GITIGNORE_RECORD_DIR_NOTE, 28)}`;
  }
  return row;
}

/**
 * #722 (ADR-106) — `.mcp.json` 에서 이번에 갈아 끼운 서버(`updated: name (까닭)`)와 하네스가 더는 깔지 않아 걷은 서버
 * (`retired: name — 까닭`). 까닭은 `writeMcpShared` 가 붙인 것(`PRIOR_MCP_SERVERS` · 트랙 기본 여부)이고 없으면 이름만 낸다.
 */
function mcpChangeParts(f: SharedWrite): string[] {
  const why = (name: string): string | undefined => f.notes?.[name];
  const parts: string[] = [];
  const replaced = f.replaced ?? [];
  if (replaced.length > 0) {
    parts.push(
      `updated: ${replaced.map((n) => (why(n) === undefined ? n : `${n} (${why(n)})`)).join(", ")}`,
    );
  }
  for (const n of f.retired ?? []) {
    parts.push(why(n) === undefined ? `retired: ${n}` : `retired: ${n} — ${why(n)}`);
  }
  return parts;
}

/**
 * #711 · 설계 검증 B2 — 원격(HTTP) MCP 서버의 첫 사용 안내(NEXT 이어지는 줄). install 은 이번 렌더에 원격 서버가 있을 때,
 * update 는 이번에 더했거나 갈아 끼운 원격 서버가 있을 때 같은 줄을 낸다. 줄은 그 서버를 읽는 CLI 것만 — 문장은 각 CLI 공식
 * 문서(Claude `claude mcp login` · Codex `codex mcp login` · OpenCode `opencode mcp auth`)를 옮겼다. 토큰 서버(`bearerEnv`)는
 * 로그인하지 않는다 — 그 환경변수를 CLI 를 띄우는 셸에 둔다.
 */
export function remoteMcpNextLines(
  servers: ReadonlyArray<{ name: string; bearerEnv?: string }>,
  clis: ReadonlyArray<string>,
): string[] {
  const reads = clis.filter((c) => c === "claude" || c === "codex" || c === "opencode");
  if (servers.length === 0 || reads.length === 0) return [];
  const oauth = servers.filter((s) => s.bearerEnv === undefined).map((s) => s.name);
  const lines: string[] = [];
  const one = oauth[0];
  if (one !== undefined) {
    lines.push(`Remote MCP servers sign in on first use — ${oauth.join(" · ")}`);
    if (reads.includes("claude"))
      lines.push(
        `  Claude Code: approve the project's .mcp.json servers when asked, then /mcp → Authenticate (or: claude mcp login ${one})`,
      );
    if (reads.includes("codex"))
      lines.push(
        `  Codex: ${oauth.map((n) => `codex mcp login ${n}`).join(" · ")} (after trusting this folder)`,
      );
    if (reads.includes("opencode"))
      lines.push(`  OpenCode: opens the browser by itself (or: opencode mcp auth ${one})`);
  }
  for (const s of servers) {
    if (s.bearerEnv === undefined) continue;
    lines.push(
      `${s.name} needs ${s.bearerEnv} in the shell you start the CLI from — a GitHub personal access token (fine-grained: https://github.com/settings/personal-access-tokens/new). The harness writes only the variable name, never the token`,
    );
  }
  return lines;
}

/** #1133 — install 과 update 가 같은 말을 한다. 커밋하지 않으면 `.gitignore` 가 없는 프로젝트의 팀원은 가려지지 않는다. */
const BROWSER_PROFILE_ROW = assetRow(
  "success",
  BROWSER_PROFILE_IGNORE,
  "keeps browser logins out of git — commit it",
  28,
);

/** ADR-100 — 옛 판이 `.gitignore` 에 더하던, 설치 기록 폴더를 통째로 무시하는 줄. */
const GITIGNORE_RECORD_DIR_LINE = ".uzys-agent-harness/";
const GITIGNORE_RECORD_DIR_NOTE =
  "now ignores only the harness's runtime files — commit .uzys-agent-harness/ so teammates get the install record";

/**
 * 리뷰 #693 NOTE-2 — 설치자가 `--without <키 id>` 로 뺀 하네스 몫을 이번에 실제로 어떻게 했는지. 걷었으면 걷었다고(고친
 * 훅 핸들러를 걷었으면 그것도), 고쳐 둬서 남겼으면 남겼다고 — 빼기가 화면 어디서도 확인되지 않는 일이 없게.
 */
export function excludedKeyParts(f: {
  removedOut: ReadonlyArray<string>;
  removedEdited: ReadonlyArray<string>;
  keptOut: ReadonlyArray<string>;
  /** #800 — 고친 몫을 걷기 전에 만든 그 파일의 백업(project 상대). */
  backup?: string;
}): string[] {
  const parts: string[] = [];
  if (f.removedOut.length > 0) {
    const asked = f.removedOut.map((id) => `--without ${shellArg(id)}`).join(" ");
    parts.push(`removed the harness part: ${f.removedOut.join(", ")} (you asked: ${asked})`);
  }
  if (f.removedEdited.length > 0) {
    const where = f.backup === undefined ? "went with it" : `are in the copy: ${f.backup}`;
    parts.push(
      `your edits to ${f.removedEdited.join(", ")} ${where} (a hook entry calls a harness script — left alone it would call a script that is no longer wired)`,
    );
  }
  if (f.keptOut.length > 0) {
    parts.push(
      `left in place, no longer managed by the harness (excluded, but you edited it): ${f.keptOut.join(", ")}`,
    );
  }
  return parts;
}

/**
 * ADR-104 (#726) — 카탈로그에서 뺀 자산 한 줄씩. 지우지 않으므로 "깐 것은 그대로 남는다"를 말하고, 두 행동(새 것 받기 ·
 * 옛 것 치우기)을 명령으로 준다. skill 은 update 가 갱신하던 것이라 갱신 중단을 함께 말한다 — 플러그인은 하네스가 원래
 * 갱신하지 않았으니 말하지 않는다. 대체 자산이 이 설치본의 CLI 에 안 닿으면 받는 명령 대신 그 사실을 말한다.
 */
/** #918 — update 가 갱신은 했지만 링크로 밖이라 부르지 않은 스킬 자리. 자산마다 한 줄 — install 의 자산 행과 같은 문구. */
export function leftAsIsRows(
  items: NonNullable<UpdateModeReport["externalSkillsLeftAsIs"]>,
): string[] {
  return items.map(({ id, outside }) =>
    assetRow("skip", "external skills", `${id}: ${outside.map(outsideSlotNote).join(" · ")}`),
  );
}

export function catalogRemovedRows(items: ReadonlyArray<CatalogRemoved>): string[] {
  return items.map((e) => {
    const parts: string[] = [
      e.replacedBy === undefined ? "카탈로그에서 빠졌다" : `${e.replacedBy} 로 바뀌었다`,
      e.method === "skill"
        ? "깐 것은 그대로 남고 update 가 더는 갱신하지 않는다"
        : "깐 것은 그대로 남는다",
    ];
    if (e.replacedBy !== undefined) {
      if (e.replacementReaches === false) {
        const next = EXTERNAL_ASSETS.find((a) => a.id === e.replacedBy);
        const only = next
          ? assetCliSupport(next)
              .map((cli) => CLI_DISPLAY_NAMES[cli])
              .join(" · ")
          : "다른 CLI";
        parts.push(`${e.replacedBy} 는 ${only} 전용이라 이 설치본의 CLI 에는 깔리지 않는다`);
      } else {
        parts.push(`새 것은 agent-harness install --with ${shellArg(e.replacedBy)}`);
      }
      parts.push(`옛 것을 치우려면 agent-harness uninstall --only ${shellArg(e.id)}`);
    } else {
      parts.push(`치우려면 agent-harness uninstall --only ${shellArg(e.id)}`);
    }
    return assetRow("skip", e.id, parts.join(" · "));
  });
}

/** ADR-099 R3 — 뺐는데 그대로 있는 id 한 줄씩. */
export function excludedStillThereRows(items: ReadonlyArray<ExcludedStillThere>): string[] {
  // 리뷰 #693 NOTE-1 · 설계 selection-record §3 — 두 행동(다시 관리하기 · 치우기)이 다 보여야 한다. 다시 관리하는 길은
  // `--without` 없이 install 하는 것이다(install 의 선택이 기록을 대체한다)
  return items.map((e) =>
    e.catalog
      ? `  ${c.yellow(symbol.skip)} ${e.id} — excluded, so the harness no longer updates it (still installed). To manage it again: run install (without --without ${shellArg(e.id)}; add --with ${shellArg(e.id)} if it is opt-in) · remove it: agent-harness uninstall --only ${shellArg(e.id)}`
      : `  ${c.yellow(symbol.skip)} ${e.id} — excluded (still on disk — an earlier install put it there; the harness does not delete it. Remove the file yourself, or run uninstall) · to manage it again: run install without --without ${shellArg(e.id)}`,
  );
}

/** 설계 selection-record §3 — 전에 뺐는데 이번 install 이 `--without` 을 주지 않은 id 한 줄씩. */
type ReleasedItem = { id: string; again: boolean; tail: string };

/** #844 — 외부 단계(npm · 플러그인 · `npx skills`)가 까는 카탈로그 자산인가 — 번들(internal)은 Phase 1 이 깐다. */
function installedByExternalPhase(id: string): boolean {
  return EXTERNAL_ASSETS.some((a) => a.id === id && a.method.kind !== "internal");
}

/**
 * @param notInstalled #844 · #864 — 외부 단계가 깔지 않은 id → 까닭(설치 실패 · 고른 CLI 밖). 다시 골랐어도 깔리지 않았으니
 *   "installed again" 이라 하지 않는다.
 */
export function releasedRows(
  items: ReadonlyArray<ReleasedItem>,
  notInstalled: ReadonlyMap<string, string> = new Map(),
): string[] {
  return items.map((r) =>
    notInstalled.has(r.id)
      ? `  ${c.yellow(symbol.skip)} ${r.id} — selected again, but ${notInstalled.get(r.id)}: this install did not pass --without ${shellArg(r.id)}`
      : r.again
        ? `  ${c.green("↺")} ${r.id} — dropped earlier, installed again: this install did not pass --without ${shellArg(r.id)}`
        : `  ${c.green("↺")} ${r.id} — no longer excluded: ${r.tail} (this install did not pass --without ${shellArg(r.id)})`,
  );
}

/** 설계 selection-record §2.2 규칙 2 — 옛 기록에서 마지막 install 이 다시 깐 것으로 판정해 푼 카탈로그 id. */
export function legacyReleasedCatalogRows(ids: ReadonlyArray<string>): string[] {
  return ids.map(
    (id) =>
      `  ${c.green("↺")} ${id} — released: the last install re-added it (26.162–26.163 record)`,
  );
}

/**
 * 빼는 명령의 효과 범위 — 화면의 모든 "빼려면" 안내가 이 한 문구로 말한다(설계 selection-record §3: install 의 선택은 다음
 * install 이 대체하고 update 는 지킨다). "영구히" 라 말하지 않는다 — 사실이 아니다.
 */
export const KEPT_OUT_SCOPE =
  "kept out by update; a later install without that flag brings it back";

/**
 * ADR-099 §4 — 기록에 있는데 사라져 되돌린 하네스 키. 손으로 지운 것은 빼 달라는 신호가 아니라서 되돌리고, 빼는
 * 명령(`--without <키 id>`)과 그 효과 범위를 같은 줄 끝에 흐리게 붙인다 — update 가 지키고, 다음 install 이 대체한다.
 */
export function restoredKeysPart(ids: ReadonlyArray<string>): string {
  const drop = ids.map((id) => `--without ${shellArg(id)}`).join(" ");
  return `was missing — restored: ${ids.join(", ")} ${c.dim(`(drop it: install … ${drop} — ${KEPT_OUT_SCOPE})`)}`;
}

/**
 * #881 — 기록에 있는데 사라진 하네스 몫을 되돌리지 못했다: 들어갈 자리를 모양이 다른 값(예: 목록이어야 할 `hooks.<Event>` 에
 * 객체)이 차지했다. 그 값은 설치자 것이라 덮지 않는다 — 고칠 곳과 다시 돌릴 명령을 말한다. update · install(--reinstall 포함)이
 * 같은 줄을 쓴다.
 */
export function unrestoredPart(names: ReadonlyArray<string>): string {
  return `was missing — could not restore: ${names.join(", ")} ${c.dim("(the value it goes into has a different shape — fix or remove that value, then run update)")}`;
}

/**
 * ADR-099 R2 · §4 — 기록에 있는데 파일째 사라져 되살린 CLI 산출물. 손으로 지운 것은 빼기가 아니라서 되살리고, 빼는 길(그
 * CLI 를 뺀다)을 같은 줄 끝에 흐리게 붙인다. 쓰는 CLI 를 모르면(옛 기록) 꼬리를 달지 않는다. 설치자 파일에 블록만 담아
 * 되살렸으면(`ids` — 블록 모델 `AGENTS.md`) 빼는 길은 그 키 id 의 `--without` 이다(`restoredKeysPart` 와 같은 꼬리).
 */
export function restoredFilePart(f: {
  clis: ReadonlyArray<string>;
  how?: string;
  ids?: ReadonlyArray<string>;
}): string {
  const how = f.how === undefined ? "" : ` — ${f.how}`;
  const drop =
    f.ids !== undefined && f.ids.length > 0
      ? ` ${c.dim(`(drop it: install … ${f.ids.map((id) => `--without ${shellArg(id)}`).join(" ")} — ${KEPT_OUT_SCOPE})`)}`
      : f.clis.length === 0
        ? ""
        : ` ${c.dim(`(drop this CLI for good: ${f.clis.map((cli) => `agent-harness uninstall --cli ${cli}`).join(" and ")})`)}`;
  return `was missing — restored${how}${drop}`;
}

/**
 * ADR-099 R5 — 옛 판(v26.162–26.163)이 "설치자가 뺐다" 로 자동 기록했던 하네스 키를 이번 실행이 실제로 되살렸으면 한 줄.
 * 되살린 것이 없으면(기록만 풀렸다) 말하지 않는다.
 */
export function legacyRestoredRow(ids: ReadonlyArray<string>): string | null {
  if (ids.length === 0) return null;
  return `  ${c.green("↺")} restored ${ids.length} harness part(s) an earlier version had marked as removed (${ids.join(", ")}) — to drop one: install … --without <id> (${KEPT_OUT_SCOPE})`;
}

function formatOptions(spec: InstallSpec): string {
  // v26.81.0 (ADR-022) — 자산 플래그 13종 삭제 후 동작 옵션만. 키 순회로 enumeration drift 차단.
  const flags = (Object.keys(spec.options) as Array<keyof OptionFlags>)
    .filter((k) => spec.options[k])
    .map((k) =>
      k
        .replace(/^with/, "")
        .replace(/([a-z])([A-Z])/g, "$1-$2")
        .toLowerCase(),
    );
  // v26.63.3 (clarify H1): "(defaults only)" 모호 → "(none added)" 명료.
  return flags.length > 0 ? flags.join(", ") : c.dim("(none added)");
}

/**
 * Shorten an absolute path for display:
 *   /Users/foo/bar     → ~/bar (HOME relative)
 *   /private/tmp/x.X   → /tmp/x.X
 *   /a/very/long/path  → …/long/path (≥3 segs from end if > 50 chars)
 *
 * v26.48.0 — export for direct unit test (branch coverage 복구).
 */
export function shortenPath(p: string): string {
  if (p.length <= 50) return p;
  const home = process.env.HOME ?? "";
  if (home && p.startsWith(home)) {
    const rel = p.slice(home.length);
    return `~${rel.startsWith("/") ? "" : "/"}${rel}`;
  }
  // private/tmp prefix on macOS — drop /private
  if (p.startsWith("/private/tmp/")) {
    return p.slice("/private".length);
  }
  // Last 3 segments
  const segs = p.split("/").filter(Boolean);
  if (segs.length > 3) {
    return `…/${segs.slice(-3).join("/")}`;
  }
  return p;
}

/**
 * 루트 `CLAUDE.md` 행의 설명. 세 경우를 한 문구로 묶지 않는다 — 묶는 순간 거짓 보고가 된다
 * (P5 · ADR-060: 기존 사용자 파일에는 스캐폴드를 쓰지 않는다. #528: 옮겨 심은 경우가 늘었다).
 */
function rootClaudeMdMeta(
  root: { created: boolean; seededFrom?: string | null },
  trackCount: number,
): string {
  const tracks = `${trackCount} track${trackCount > 1 ? "s" : ""} noted`;
  if (!root.created) return `@import ${HARNESS_ANCHOR_FILE} (body preserved)`;
  if (root.seededFrom) {
    return `Project Context seeded from ${root.seededFrom} + @import · ${tracks} · CLI 고유 표현은 audit-harness-fit 으로 맞춘다`;
  }
  return `fill-in scaffold + @import · ${tracks}`;
}

/**
 * v0.7.0 — CliTargets에서 codex/opencode 포함 여부에 따라 title 결정.
 * Phase 3는 codex 또는 opencode 1개 이상 포함 시 호출됨.
 * v26.48.0 — export for direct unit test (branch coverage 복구).
 */
export function formatCliPhaseTitle(targets: CliTargets): string {
  // v26.78.1 (R2) — antigravity 추가. 누락 시 `--cli antigravity` 산출물 헤더가
  //   "CLI artifacts" generic 으로만 떠 antigravity 가 invisible 했음.
  const labels: string[] = [];
  if (targets.includes("codex")) labels.push("Codex");
  if (targets.includes("opencode")) labels.push("OpenCode");
  if (targets.includes("antigravity")) labels.push("Antigravity");
  return labels.length > 0 ? `${labels.join(" + ")} artifacts` : "CLI artifacts";
}

/**
 * #600 — install 이 도중에 멈춘 뒤의 안내. 무엇이 이미 깔렸는지(최상위 자리별로 묶어) · 그것을 기록했는지 · 어떻게
 * 마저 깔거나 걷는지를 말한다. 전에는 `install failed — <원인>` 한 줄뿐이라 설치자는 반쯤 깔린 프로젝트를 하네스
 * 명령으로 정리할 수 있는지조차 알 수 없었다.
 */
export function renderInterruptedInstall(
  err: (msg: string) => void,
  e: InstallInterruptedError,
  cwd: string = process.cwd(),
): void {
  const replaced = e.backups.filter((b) => b.replaced);
  // 백업 직후 쓰기가 실패한 자리 — 원본은 그대로이고 백업은 사본일 뿐이다. "replaced" 라고 하면 거짓이다.
  const untouched = e.backups.filter((b) => !b.replaced);
  const untouchedLines = (): void => {
    if (untouched.length === 0) return;
    err("  Backed up but not replaced — the original is unchanged:");
    for (const b of untouched) err(`    ${b.original} (copy: ${b.copy})`);
  };
  if (e.written.length === 0) {
    err(
      untouched.length === 0
        ? "  Nothing was written. Fix the cause above, then run the same install again."
        : "  Nothing was installed. Fix the cause above, then run the same install again.",
    );
    untouchedLines();
    return;
  }
  const groups = new Map<string, number>();
  for (const path of e.written) {
    const slash = path.indexOf("/");
    const key = slash > 0 && !path.endsWith(")") ? path.slice(0, slash + 1) : path;
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  const { path, error } = e.record;
  err(
    path !== null
      ? `  Already in place before it stopped — recorded in ${relative(cwd, path) || path}:`
      : "  Already in place before it stopped:",
  );
  for (const [key, n] of groups) {
    err(`    ${key.endsWith("/") ? `${key} (${n} file${n === 1 ? "" : "s"})` : key}`);
  }
  if (replaced.length > 0) {
    err("  Your files it replaced were backed up first:");
    for (const b of replaced) err(`    ${b.copy}`);
  }
  untouchedLines();
  if (path !== null) {
    err("  Fix the cause above, then either run the same install again to finish,");
    // 옛 설치 위에서 멈췄으면 uninstall 은 이번 몫만이 아니라 설치 전체(앞 실행분 포함)를 뺀다
    err(
      e.hadInstall
        ? "  or remove the whole harness install (earlier runs included): agent-harness uninstall"
        : "  or remove what was written: agent-harness uninstall",
    );
  } else {
    err(
      `  ${c.yellow(`Could not record them (${error ?? "unknown error"}) — uninstall will not find them.`)}`,
    );
    err(
      "  Fix the cause above, then run the same install again — files already in place are kept or backed up, never lost.",
    );
  }
}
