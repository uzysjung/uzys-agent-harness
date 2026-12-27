/**
 * config.toml transform — fill placeholders + append [mcp_servers.X] from the harness MCP servers.
 * Mirrors `claude-to-codex.sh` steps 2 + 5.
 *
 * #563 (ADR-097 §6.2) — 이 렌더는 **하네스 몫**이고 설치자 파일에는 `configRegions` 가 자른 두 구간으로만
 * 들어간다(`toml-region` 어댑터). 하네스가 새로 만드는 파일도 같은 두 구간뿐이다.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readToml, TOP_REGION } from "../adapters/toml-region.js";
import { hashContent } from "../install-log.js";
import { homeThroughShell, type McpJson } from "../mcp-merge.js";
import { tomlBasicString } from "./trust-entry.js";

/** 표 구간 이름 — `toml-region` 은 `top` 만 파일 맨 앞에 두고 나머지 이름은 파일 끝에 둔다. */
export const TABLES_REGION = "tables";

/**
 * 렌더 결과를 하네스 몫 두 구간으로 자른다(ADR-097 §6.2): 첫 `[table]` 헤더 줄 앞 = `top`(최상위 키) · 그 뒤 =
 * `tables`. 줄로 자르는 것은 **우리 렌더**라서다 — 템플릿에 여러 줄 문자열이 없다. 설치자 파일은 이렇게 읽지 않는다
 * (그쪽 판정은 파서가 한다 — `toml-region`).
 */
export function configRegions(rendered: string): Map<string, string> {
  const lines = rendered.split(/\r?\n/);
  const at = lines.findIndex((l) => l.startsWith("["));
  const top = (at === -1 ? lines : lines.slice(0, at)).join("\n").trim();
  const tables = at === -1 ? "" : lines.slice(at).join("\n").trim();
  const out = new Map<string, string>();
  if (top !== "") out.set(TOP_REGION, top);
  if (tables !== "") out.set(TABLES_REGION, tables);
  return out;
}

/** 하네스 훅 스크립트 — 옛 판이 이 파일을 통째로 썼다는 내용 표지(설계 §5 의 "하네스 훅을 부르는 항목"). */
const HARNESS_HOOK = /(?:^|\/)\.codex\/hooks\/session-start\.sh$/;

function callsHarnessHook(parsed: Record<string, unknown>): boolean {
  const hooks = parsed.hooks;
  if (typeof hooks !== "object" || hooks === null) return false;
  const record = hooks as Record<string, unknown>;
  // #627 — 옛 판(flat `session_start`, command 배열)과 현행(중첩 `SessionStart.hooks`) 둘 다 본다.
  // 구간 없는 옛 파일의 이행 판정에 쓰이므로 옛 형식 감지는 계속 필요하다.
  if (flatHookCommands(record.session_start).some((c) => HARNESS_HOOK.test(c))) return true;
  const nested = record.SessionStart;
  // `[[hooks.SessionStart]]` 가 있으면 배열 — 하네스 산출물의 형태. 부모 없이
  // `[[hooks.SessionStart.hooks]]` 만 손으로 쓴 파일은 객체로 파싱되므로 그것도 본다.
  const events = Array.isArray(nested) ? nested : [nested];
  return events.some((event) =>
    flatHookCommands((event as { hooks?: unknown } | null)?.hooks).some((c) =>
      HARNESS_HOOK.test(c),
    ),
  );
}

/**
 * #625 — 파일에 옛 판의 하네스 훅 등록(flat `[[hooks.session_start]]`, command 배열)이 있나. 현행 템플릿은
 * `[[hooks.SessionStart]]` + 중첩 `[[hooks.SessionStart.hooks]]` 이고(#627 · 5be0f56), 현행 Codex 는 옛 형식을 경고 없이
 * 무시해 훅이 돌지 않는다. update 가 그 구간을 남길 때 화면이 이 사실을 덧붙인다. 같은 파일에 현행 형식의 하네스 훅도
 * 있으면 훅은 그쪽으로 돈다 — "돌지 않는다" 가 거짓이 되므로 false. 못 읽는 파일도 false.
 */
export function hasLegacyHarnessHook(disk: string): boolean {
  const parsed = readToml(disk);
  const hooks = parsed?.hooks;
  if (parsed === null || typeof hooks !== "object" || hooks === null) return false;
  const flat = flatHookCommands((hooks as Record<string, unknown>).session_start).some((c) =>
    HARNESS_HOOK.test(c),
  );
  const { session_start: _flat, ...rest } = hooks as Record<string, unknown>;
  return flat && !callsHarnessHook({ ...parsed, hooks: rest });
}

/** #724 — 옛 판 템플릿이 `[features]` 에 넣던 키 중 Codex 가 매 세션 경고하는 둘(deprecated · unrecognized). */
const RETIRED_FEATURE_KEYS = ["codex_hooks", "child_agents_md"] as const;

/**
 * #724 — 파일의 `[features]` 에 Codex 가 경고하는 옛 키가 남았나 — 있는 이름만 돌려준다. 못 읽는 파일은 `[]`.
 * 현행 템플릿은 `[features]` 를 쓰지 않으니 이 키는 갈아 끼우지 못한 옛 구간(또는 설치자)의 것이다.
 */
export function retiredFeatureKeys(disk: string): string[] {
  const features = readToml(disk)?.features;
  if (typeof features !== "object" || features === null || Array.isArray(features)) return [];
  return RETIRED_FEATURE_KEYS.filter((k) => Object.hasOwn(features, k));
}

/**
 * #724 — 이번 실행이 `.codex/config.toml` 의 하네스 표 구간을 갈아 끼우지 못했으면(파일째 남김 · 구간을 남김) 디스크에
 * 남은 옛 `[features]` 키. 갈아 끼웠으면 새 렌더에 그 표가 없으니 말할 것이 없다(`[]`). install · update 화면이 같이 쓴다.
 */
export function retiredFeaturesLeftBehind(
  projectDir: string,
  r: { action: string; leftAsIs: ReadonlyArray<string> },
): string[] {
  if (r.action !== "left" && !r.leftAsIs.includes(TABLES_REGION)) return [];
  try {
    return retiredFeatureKeys(readFileSync(join(projectDir, ".codex/config.toml"), "utf8"));
  } catch {
    return [];
  }
}

/** 훅 항목 배열에서 command 필드(문자열·배열 양쪽)를 꺼낸다. */
function flatHookCommands(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .flatMap((entry) => {
      const command = (entry as { command?: unknown } | null)?.command;
      return Array.isArray(command) ? command : [command];
    })
    .filter((c): c is string => typeof c === "string");
}

/**
 * 마커 구간이 **없는** 읽히는 `config.toml` 이 옛 판(구간 모델 이전)이 통째로 쓴 파일인데 그 뒤 바뀌었나.
 *
 * 그렇다(= 하네스 훅을 부르는 항목이 있고 기준선 sha 와 다르거나 기록이 없다)면 어디까지가 설치자 것인지 가를 수
 * 없어 **쓰지 않는다** — 구간을 더하면 같은 훅이 두 번 돈다(`[[배열 표]]` 는 더하기라 충돌로 안 본다, `toml-region`).
 * 기준선 sha 그대로인 옛 파일은 여기 오지 않는다 — `writeShared` 가 새 형식으로 옮겨 쓴다. 훅을 부르지 않는 파일은
 * 설치자 파일이다(#563 첫 접촉 — 몫만 더한다).
 */
export function isChangedLegacyConfig(disk: string, baselineSha: string | undefined): boolean {
  if (baselineSha !== undefined && hashContent(disk) === baselineSha) return false;
  const parsed = readToml(disk);
  return parsed !== null && callsHarnessHook(parsed);
}

export interface RenderConfigTomlParams {
  template: string;
  projectName: string;
  projectDir: string;
  /** 하네스 MCP 서버 (`renderHarnessMcp`). When provided, one [mcp_servers.X] block per server is appended. */
  mcp?: McpJson | null;
}

/**
 * Substitute placeholders + append one `[mcp_servers.<name>]` per harness MCP server.
 *
 * 템플릿에는 살아 있는 `[mcp_servers.*]` 가 없다 — 서버의 원천은 하네스 MCP 하나다(#568). 예전에는 템플릿의 기본 블록을
 * 줄 단위로 걷어내고 바꿔 끼웠는데(`stripExistingMcpSection`), 원천이 하나가 된 뒤로는 걷어낼 것이 없다(#563).
 */
export function renderConfigToml(params: RenderConfigTomlParams): string {
  const substituted = params.template
    .replaceAll("{PROJECT_NAME}", params.projectName)
    // #733 — `{PROJECT_DIR}` 는 템플릿에서 늘 기본 문자열(`"…"`) 안에 있다. 경로의 `"` · `\` 를 #685 trust 키와 같은
    // 규칙으로 이스케이프한다(따옴표 쌍은 템플릿 몫이라 벗긴다). 그대로 넣으면 렌더가 TOML 이 아니어서 설치가 멈춘다.
    .replaceAll("{PROJECT_DIR}", tomlBasicString(params.projectDir).slice(1, -1));

  if (!params.mcp) {
    return substituted;
  }
  return `${substituted.trimEnd()}\n\n${renderMcpServers(params.mcp)}\n`;
}

function renderMcpServers(mcp: McpJson): string {
  // #568 — 날짜를 찍지 않는다. 출력이 날마다 바뀌면 아무것도 안 바뀐 update 도 이 파일을 다시 쓰고
  // "갱신했다"로 센다. 원천도 이제 `.mcp.json` 이 아니라 템플릿 + 트랙 표다(`renderHarnessMcp`).
  const blocks = Object.entries(mcp.mcpServers).map(([name, cfg]) => {
    const lines = [`[mcp_servers.${quoteIfNeeded(name)}]`];
    // #711 (ADR-106) — 원격(Streamable HTTP) 서버. 토큰은 환경변수 **이름**만 쓴다(`bearer_token_env_var` — "The actual secret
    // value must be provided via the environment"). 평문 `bearer_token` 필드는 쓰지 않는다.
    if (cfg.type === "http") {
      lines.push(`url = ${jsonString(cfg.url)}`);
      if (cfg.auth !== undefined)
        lines.push(`bearer_token_env_var = ${jsonString(cfg.auth.bearerEnv)}`);
      return lines.join("\n");
    }
    const { command, args } = homeThroughShell(cfg.command, cfg.args);
    lines.push(`command = ${jsonString(command)}`);
    lines.push(`args = ${JSON.stringify(args)}`);
    if (cfg.env && Object.keys(cfg.env).length > 0) {
      const envBody = Object.entries(cfg.env)
        .map(([k, v]) => `${k} = ${jsonString(v)}`)
        .join(", ");
      lines.push(`env = { ${envBody} }`);
    }
    return lines.join("\n");
  });

  return blocks.join("\n\n");
}

function jsonString(s: string): string {
  return JSON.stringify(s);
}

function quoteIfNeeded(name: string): string {
  return /^[A-Za-z0-9_-]+$/.test(name) ? name : `"${name}"`;
}
