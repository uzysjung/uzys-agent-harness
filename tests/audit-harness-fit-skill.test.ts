import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { listFilesRecursive } from "../src/fs-ops.js";

// ADR-084 (#425) — audit-harness-fit 2판의 계약.
//
// 1판(ADR-064·066)은 **공식 체크리스트 인용**이 판정 근거였고, 그래서 이 파일의 핵심 게이트는
// `references/official-criteria.md` 의 blockquote 전량을 리포 안 리서치 원장과 문자 대조하는
// 것이었다(날조 인용을 실제로 잡았다). 2판은 판정 근거를 **확정된 사용자 의도 + 리포 실증**으로
// 바꿨고 인용 파일이 없다 — 그 게이트는 대상이 사라져 은퇴했다(ADR-084 §Consequences).
//
// **여기 남긴 것은 뜻을 안 읽는다**(`.claude/rules/change-management.md` §자산은 자기 변경 요청
// 없이 건드리지 않는다 — 문장의 의미를 무는 자동 검사는 만들지 마라). 2판은 SKILL.md 가
// 라우터이고 본문이 `references/` 에 있으므로, 깨지면 설치자에게 **빈 껍데기**가 되는 축만 잰다:
//   ① 라우터가 가리키는 참조 파일이 실재한다
//   ② 낯선 프로젝트에서 돌아야 하므로 이 리포 전용 도구·경로에 기대지 않는다 (부재 대조)

const here = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));
const read = (rel: string): string => readFileSync(here(rel), "utf8");

const SKILL_DIR = "../templates/skills/audit-harness-fit";

/** 배포 원본의 파일 목록. 열거하지 않는다 — 참조 파일이 늘면 모집단이 따라온다. */
const shippedFiles = listFilesRecursive(here(SKILL_DIR)).filter(
  (rel) => !rel.split("/").some((seg) => seg.startsWith(".")),
);
const skillMd = read(`${SKILL_DIR}/SKILL.md`);

/** SKILL.md 본문이 `[..](references/x.md)` 로 가리키는 상대 경로 전부. */
function routedReferences(md: string): string[] {
  const out = new Set<string>();
  for (const m of md.matchAll(/\]\(((?:references|scripts|evals)\/[^)#]+)(?:#[^)]*)?\)/g)) {
    if (m[1] !== undefined) out.add(m[1]);
  }
  return [...out].sort();
}

describe("audit-harness-fit — 라우터가 가리키는 참조 파일의 실재", () => {
  const routed = routedReferences(skillMd);

  it("라우터가 가리키는 참조 파일이 전부 실재한다", () => {
    expect(routed.length, "라우터가 아무 참조도 안 가리킨다").toBeGreaterThan(0);
    const missing = routed.filter((rel) => !shippedFiles.includes(rel));
    expect(missing, "SKILL.md 가 없는 파일로 라우팅한다 — 설치자에게는 빈 껍데기다").toEqual([]);
  });
});

describe("audit-harness-fit — 참조 파일의 이식성", () => {
  it("이 리포 전용 도구·경로에 의존하지 않는다 (배포물 전 파일)", () => {
    const forbidden = [
      /npm run (cost:report|cost:baseline|ci\b)/,
      /docs\/research\//,
      /docs\/decisions\//,
    ];
    for (const rel of shippedFiles) {
      const text = read(`${SKILL_DIR}/${rel}`);
      for (const re of forbidden) {
        expect(text, `${rel} 가 이 리포 전용 표면(${re.source})을 가리킨다`).not.toMatch(re);
      }
    }
  });
});
