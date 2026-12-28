import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { INTERNAL_BUNDLED_SKILL_IDS, isAssetSelected } from "../src/external-assets.js";
import { type AssetSpec, buildManifest } from "../src/manifest.js";
import { DEFAULT_OPTIONS, TRACKS } from "../src/types.js";

/**
 * **항상 깔리는 `settings.json` 이 자기보다 좁게 깔리는 경로를 부르지 않는가.**
 *
 * 계기(M-1): 배포 설정의 PreToolUse 훅이 스킬 디렉터리 안의 스크립트를 무조건 불렀는데, 그 스킬은 일부 설치에만 깔렸다.
 * 그 설치자는 파일을 고칠 때마다 없는 스크립트를 실행했다. 이 저장소에는 그 스크립트가 있어 로컬에서는 안 보였다 —
 * 그래서 판정을 디스크가 아니라 manifest 로 한다.
 *
 * 설치 · 갱신은 죽은 훅 참조를 지우지 않고 알리기만 한다(#603 · ADR-099). 그래서 "나중에 치워진다"는 이유의 면제는 없다.
 */

const SETTINGS_SOURCE = "settings.json";
const SETTINGS_TEMPLATE = join(resolve(__dirname, ".."), "templates", SETTINGS_SOURCE);

/** `$CLAUDE_PROJECT_DIR/<path>` — `${...}` 표기와 인용부호 종료를 함께 다룬다. */
const PROJECT_DIR_REF = /\$\{?CLAUDE_PROJECT_DIR\}?\/([^"'\s\\]+)/g;

/** 설정 전체에서 프로젝트 상대 참조를 모은다 — 훅 이벤트 이름이나 키를 고르지 않는다. */
function referencesFromSettings(): string[] {
  const raw = readFileSync(SETTINGS_TEMPLATE, "utf8");
  return [...raw.matchAll(PROJECT_DIR_REF)].flatMap((m) => m[1] ?? []);
}

/** 트랙 × Tauri × 스킬 선택(기본 · 전부 해제) — 해제는 위저드와 `--without` 이 실제로 만든다. */
function specMatrix(): AssetSpec[] {
  return TRACKS.flatMap((track) => {
    const ctx = { tracks: [track], options: DEFAULT_OPTIONS };
    const defaults = INTERNAL_BUNDLED_SKILL_IDS.filter((id) => isAssetSelected(id, ctx));
    return [false, true].flatMap((withTauri) =>
      [defaults, []].map((selectedInternalSkills) => ({
        tracks: [track],
        withTauri,
        selectedInternalSkills,
      })),
    );
  });
}

describe("settings.json 참조 경로의 설치 파리티", () => {
  it("settings.json 이 깔리는 모든 spec 에서 그 참조 대상도 깔린다", () => {
    const refs = referencesFromSettings();
    expect(refs.length, `${SETTINGS_TEMPLATE} 에서 참조를 못 읽었다`).toBeGreaterThan(0);
    const broken: string[] = [];
    for (const spec of specMatrix()) {
      const installed = buildManifest(spec).filter((e) => e.applies(spec));
      if (!installed.some((e) => e.source === SETTINGS_SOURCE)) continue;
      for (const ref of refs) {
        if (installed.some((e) => ref === e.target || ref.startsWith(`${e.target}/`))) continue;
        broken.push(
          `${ref} — ${spec.tracks.join("+")} 스킬 ${spec.selectedInternalSkills?.length}개`,
        );
      }
    }
    expect(
      broken,
      "settings.json 이 이 조합에 깔리지 않는 파일을 부른다 — 설치자는 없는 훅을 매번 실행한다.\n" +
        "참조 대상의 설치 조건을 넓히거나 참조를 뺀다",
    ).toEqual([]);
  });

  it("`.env` · 인증서를 지키는 훅이 새로 쓰기와 고치기 둘 다에 걸린다", () => {
    const settings = JSON.parse(readFileSync(SETTINGS_TEMPLATE, "utf8")) as {
      hooks: { PreToolUse: { matcher: string; hooks: { command: string }[] }[] };
    };
    const tools = settings.hooks.PreToolUse.filter((h) =>
      h.hooks.some((x) => x.command.includes("protect-files.sh")),
    ).flatMap((h) => h.matcher.split("|"));
    expect(tools).toEqual(expect.arrayContaining(["Write", "Edit"]));
  });
});
