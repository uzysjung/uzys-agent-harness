/**
 * env-files.ts — 환경 파일 자동 생성.
 *
 * SPEC: docs/specs/cli-rewrite-completeness.md F7, F8
 * Source: bash setup-harness.sh@911c246~1 L880~890 + L954~996.
 *
 * 2 종 산출:
 *   1. .env.example  (csr-supabase / full Track) — Supabase 토큰 가이드. 없을 때만 한 번 쓴다.
 *   2. .gitignore 의 하네스 몫 렌더(`gitignoreRender`) — 쓰기는 installer 가 `lines` 어댑터로 한다(#551 PR-3).
 *   3. .browser-profile/.gitignore (chrome-devtools 서버를 까는 설치) — 로그인 정보를 git 에서 뺀다. 없을 때만 한 번 쓴다.
 *
 * 2026-08-16 (ADR-072) — `.mcp-allowlist` 생성기 제거. 그 파일을 읽던 `mcp-pre-exec.sh` 훅이
 * 목적 부적합으로 빠지면서(루트 `CLAUDE.md` §판정은 목적에서 시작한다) 읽는 쪽이 없어졌다.
 * 생성기만 남기면 아무도 안 보는 파일을 남의 저장소에 계속 만든다.
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { InstallLogRootFile } from "./install-log.js";
import type { McpJson } from "./mcp-merge.js";
import { outsideProjectTarget } from "./outside-project.js";
import type { Track } from "./types.js";

const ENV_EXAMPLE_BODY = `# .env.example — csr-supabase Track
# Copy to .env (gitignored) and fill in values: cp .env.example .env

# ===== Supabase Management API =====
# MCP 서버(https://mcp.supabase.com/mcp)는 첫 사용 때 브라우저 OAuth 로그인 — 이 토큰이 필요 없다.
# Personal Access Token — 로컬 stdio 서버(@supabase/mcp-server-supabase)나 CI 처럼 브라우저 로그인이 안 되는 곳에서만
# 발급: https://supabase.com/dashboard/account/tokens
SUPABASE_ACCESS_TOKEN=

# 프로젝트 참조 ID (예: "abcdefghijklmnop")
# 위치: Supabase Dashboard → Project Settings → General
SUPABASE_PROJECT_REF=

# DB 패스워드 (supabase db push 등 직접 DB 접근용)
# 위치: Supabase Dashboard → Project Settings → Database
SUPABASE_DB_PASSWORD=

# ===== Frontend (public, 클라이언트 노출 OK) =====
# 위치: Supabase Dashboard → Project Settings → API
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# ===== Optional — 앱 측 AI 기능용 =====
# OPENAI_API_KEY=
# ANTHROPIC_API_KEY=

# ===== Note =====
# - Vercel/Netlify는 별도 CLI login 사용 (env 불필요): vercel login / netlify login
# - Supabase CLI(supabase login)는 OAuth로 ~/.config/supabase/에 토큰 저장 — env 별개
# - .env는 .gitignore됨 (자동 추가). 절대 commit 금지.
`;

const ENV_EXAMPLE_TRACKS: ReadonlyArray<Track> = ["csr-supabase", "full"];

const GITIGNORE_ENV_COMMENT = "# Secret env (auto-added by agent-harness install)";

/**
 * ADR-100 — 설치 기록 폴더(`.uzys-agent-harness/`)는 하네스 파일과 함께 커밋된다. 그 안에서 기계마다 다른 런타임 파일
 * 둘만 무시한다 — 훅 차단 로그 · 이번 update 의 백업 목록.
 */
export const HARNESS_RUNTIME_IGNORES = [
  ".uzys-agent-harness/hook-blocks.log",
  ".uzys-agent-harness/update-backups.json",
] as const;

/**
 * 하네스가 전에 더했지만 더는 렌더하지 않는 줄 → 그때의 렌더 값. 옛 기록(몫 기록 이전)의 이관이 이 값으로 그 줄을
 * 하네스 몫으로 알아본다(`legacyGitignoreSeed`) — 렌더에서 빠졌다고 못 알아보면 옛 줄이 설치자 것처럼 영영 남는다.
 */
export const RETIRED_GITIGNORE_LINES: ReadonlyMap<string, string> = new Map([
  // ADR-100 — 폴더째 무시하던 줄(2026-08-02 · ADR-061). 기록을 클론에서 떼어 놓아 #658 을 만들었다
  [".uzys-agent-harness/", ".uzys-agent-harness/"],
]);

const AGENT_ARTIFACT_DIRS = [
  ".factory/",
  ".goose/",
  ...HARNESS_RUNTIME_IGNORES,
  // #657 — 하네스가 만드는 백업 디렉터·파일. gitignore 에 안 걸면 팀원의 `git add -A` 가
  // update 마다 백업을 커밋한다(#556 으로 no-op 사본은 없어지지만, 진짜 백업은 계속 생긴다).
  ".claude.backup-*/",
  ".codex.backup-*/",
  ".opencode.backup-*/",
  "*.backup-[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]T*",
  // #1133 — 하위 폴더에서 CLI 를 시작하면 브라우저 프로필(로그인 정보)이 그 아래에 생긴다. 프로젝트 루트의 것은 폴더 안의
  // 파일(`BROWSER_PROFILE_IGNORE`)이 가리므로 여기서는 걸지 않는다 — 걸면 그 파일까지 커밋에서 빠진다
  "/*/**/.browser-profile/",
];
const GITIGNORE_AGENT_ARTIFACT_HEADER =
  "# agent CLI / harness 자동 생성물 (auto-added by agent-harness)";

/**
 * .env.example 생성 (csr-supabase/full Track 한정, idempotent).
 * @returns true if created, false if skipped (already exists or non-applicable track)
 */
export function writeEnvExample(projectDir: string, tracks: ReadonlyArray<Track>): boolean {
  if (!tracks.some((t) => ENV_EXAMPLE_TRACKS.includes(t))) {
    return false;
  }
  const path = join(projectDir, ".env.example");
  if (existsSync(path)) {
    return false;
  }
  writeFileSync(path, ENV_EXAMPLE_BODY);
  return true;
}

/** `chrome-devtools` 서버의 프로필(`--userDataDir=.browser-profile/devtools`)이 사는 폴더를 git 에서 빼는 파일. */
export const BROWSER_PROFILE_IGNORE = ".browser-profile/.gitignore";

/** #1133 — 설치 기록에 남기는 한 줄. install 과 update 가 같은 것을 적는다. */
export const BROWSER_PROFILE_IGNORE_RECORD: InstallLogRootFile = {
  path: BROWSER_PROFILE_IGNORE,
  change: "created",
  notes: ["브라우저 로그인 정보를 git 에서 뺀다"],
};

/**
 * #1133 — 프로필에는 로그인 정보가 들어간다. 루트 `.gitignore` 의 한 줄로는 모자라다: 그 파일이 없는 프로젝트에는 쓰지 않고,
 * 스캐폴더가 덮을 수 있고, uninstall 이 걷는다. 그래서 폴더가 스스로 빠지게 하고 **이 파일만 커밋되게** 한다 — `.mcp.json` 과
 * 함께 클론으로 가서 팀원의 프로필도 지킨다. `.env.example` 처럼 없을 때만 쓰고, 쓴 뒤에는 설치자 것이다.
 * @returns 이번에 만들었나 — 서버를 깔지 않거나 · 이미 있거나 · 링크 너머가 프로젝트 밖이거나 · 쓸 수 없으면 false
 */
export function writeBrowserProfileIgnore(projectDir: string, mcp: McpJson): boolean {
  if (mcp.mcpServers["chrome-devtools"] === undefined) return false;
  const path = join(projectDir, BROWSER_PROFILE_IGNORE);
  if (outsideProjectTarget(projectDir, path) !== null) return false;
  try {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(
      path,
      "# browser profiles hold your logins — keep them out of git\n*\n!.gitignore\n",
      {
        flag: "wx",
      },
    );
    return true;
  } catch {
    return false; // 이미 있다(EEXIST) · 폴더 자리에 파일이 있다 · 권한 — 설치를 멈출 일이 아니다
  }
}

/**
 * `.gitignore` 의 하네스 몫 — `lines` 어댑터의 렌더(#551 PR-3 · ADR-097 §6.2). 키 = 줄 원문, 값 = 그 줄 앞에 딸린
 * 주석 + 그 줄. 없는 줄만 파일 끝에 붙고, 설치자가 이미 둔 같은 줄은 설치자 것이다(기록하지 않는다).
 *
 * - `.env` — 시크릿 파일을 커밋하지 않게.
 * - `.factory/` · `.goose/` — v0.8.0 `npx skills` 가 다중 CLI 로 깔 때 만드는 자리(사용자 보고 #3).
 * - `.uzys-agent-harness/hook-blocks.log` · `update-backups.json` — 그 폴더의 런타임 파일만. 기록과 보조 스크립트는
 *   커밋돼 클론으로 함께 간다(ADR-100 — 전에는 폴더째 무시해 클론에 기록이 없었다, #658).
 *
 * 머리 주석은 묶음의 첫 줄(`.factory/`)에 딸린다 — 그 줄을 설치자가 이미 갖고 있으면 머리 없이 붙는다.
 */
export function gitignoreRender(): Map<string, string> {
  return new Map([
    [".env", `${GITIGNORE_ENV_COMMENT}\n.env`],
    ...AGENT_ARTIFACT_DIRS.map((line, i): [string, string] => [
      line,
      i === 0 ? `${GITIGNORE_AGENT_ARTIFACT_HEADER}\n${line}` : line,
    ]),
  ]);
}
