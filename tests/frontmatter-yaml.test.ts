import { readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { listFilesRecursive } from "../src/fs-ops.js";

/**
 * 우리가 내보내는 `.md` 의 frontmatter 가 **YAML 로 읽히는가**.
 *
 * 왜 게이트인가: `templates/agents/implementer.md` 의 `description` 이 따옴표 없이
 * `... from deciding to building: a feature ...` 를 담고 있었다. YAML 의 plain scalar 안에서
 * `콜론+공백`은 중첩 매핑의 시작으로 읽히므로 엄격한 파서는 거기서 죽는다 —
 * *"mapping values are not allowed in this context at line 2 column 174"*. 사용자가 마크다운
 * 프리뷰에서 그 에러를 봤고, 독립 파서(Ruby Psych)로 같은 메시지·같은 열을 재현했다.
 *
 * Claude Code 자신은 관대해서 이 파일도 읽었다. 그래서 **아무도 안 물었다** — 한 소비자가
 * 너그럽다는 사실은 계약이 아니고, 우리는 이 파일을 남의 저장소에 설치한다.
 *
 * **검사 범위는 이 결함 종류 하나다**(plain scalar 안의 `: `). 전체 YAML 문법을 보려면 파서를
 * 의존성으로 들여야 하는데, 3줄짜리 frontmatter 하나 때문에 그러지는 않는다.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** `---` 로 시작하는 파일의 frontmatter 본문. 없으면 null. */
function frontmatterOf(raw: string): string | null {
  if (!raw.startsWith("---\n")) return null;
  const end = raw.indexOf("\n---", 3);
  return end < 0 ? null : raw.slice(4, end);
}

/**
 * frontmatter 의 `description` 값. 없으면 null.
 *
 * folded scalar(`>-`)를 한 줄로 접어 길이를 잰다 — 공식 상한이 그 값에 걸리기 때문이다.
 * 들여쓰기가 풀리는 첫 줄에서 멈춘다(다음 키의 시작).
 */
type Description =
  | { kind: "none" }
  | { kind: "value"; text: string }
  | { kind: "unsupported"; why: string };

/**
 * frontmatter 의 `description` 값. **읽을 수 없는 형태는 값이 아니라 `unsupported` 를 낸다.**
 *
 * 1차 판본은 block 지시자에 안 걸리는 첫 줄을 **그 줄 하나만** 값으로 읽고 끝냈다. YAML 은
 * 따옴표 스칼라도 plain 스칼라도 들여쓴 줄로 이어지는 것을 허용하므로, 이어쓰기로 감싼
 * description 은 **실제보다 짧게** 읽혀 상한을 조용히 통과했다. 독립 리뷰가 세 형태를
 * 실증했다(전부 유효 YAML, 전부 `npm run ci` exit 0):
 *   여러 줄 double-quoted 528 → 1,237자 · plain 이어쓰기 232 → 1,141자 · `>+` 984 → 1,294자.
 *
 * 손으로 YAML 을 온전히 파싱하다 난 문제라, 정교화 대신 **모르는 형태는 실패시킨다.** 아는 것은
 * ⓐ block 스칼라(`>` `>-` `>+` `|` `|-` `|+`) ⓑ 그 줄에서 끝나는 한 줄 값(따옴표는 같은 줄에서
 * 닫히고, plain 은 다음 줄이 들여쓰기로 이어지지 않는다) 둘뿐이다. 그 밖은 값을 안 내고
 * `unsupported` 를 내며, 아래 게이트가 그것을 **실패로** 판정한다. 파서를 의존성으로 들이는
 * 대신 표기를 좁히는 쪽을 골랐다 — 긴 description 은 block 스칼라로 쓰면 된다.
 */
function describeDescription(frontmatter: string): Description {
  const lines = frontmatter.split("\n");
  const at = lines.findIndex((l) => /^description:/.test(l));
  if (at < 0) return { kind: "none" };
  const head = (lines[at] as string).replace(/^description:[ \t]*/, "").trim();

  /** 뒤따르는 들여쓴 줄들 (빈 줄은 건너뛰되, 들여쓰기가 끊기면 멈춘다). */
  const indented = (): string[] => {
    const out: string[] = [];
    for (let i = at + 1; i < lines.length; i++) {
      const line = lines[i] as string;
      if (line.trim() === "") continue;
      if (!/^[ \t]/.test(line)) break;
      out.push(line.trim());
    }
    return out;
  };

  // ⓐ block 스칼라. `+`(keep)·`-`(strip)·무표기 전부. 접힘(`>`)은 공백 하나로 잇는다.
  if (/^([>|])[-+]?$/.test(head)) {
    return { kind: "value", text: indented().join(head.startsWith(">") ? " " : "\n") };
  }

  // ⓑ 따옴표 스칼라 — **같은 줄에서 닫혀야** 안다.
  const q = head.slice(0, 1);
  if (q === '"' || q === "'") {
    const closed = new RegExp(`^${q}(?:[^${q}\\\\]|\\\\.)*${q}$`).test(head);
    if (!closed) {
      return {
        kind: "unsupported",
        why: `따옴표가 같은 줄에서 안 닫힌다 — 여러 줄 따옴표 스칼라는 실제보다 짧게 읽힌다. block 스칼라(\`>-\`)로 써라`,
      };
    }
    return { kind: "value", text: head.slice(1, -1) };
  }

  // ⓒ plain 스칼라 — 다음 줄이 들여쓰기로 **이어지면** 한 줄만 읽는 것이 틀린다.
  if (indented().length > 0) {
    return {
      kind: "unsupported",
      why: "plain 스칼라가 다음 줄로 이어진다 — 첫 줄만 읽히므로 상한이 헛통과한다. block 스칼라(`>-`)로 써라",
    };
  }
  return { kind: "value", text: head };
}

/** 값이 읽히면 그 문자열, 아니면 null. 기존 호출부 호환용. */
function descriptionOf(frontmatter: string): string | null {
  const d = describeDescription(frontmatter);
  return d.kind === "value" ? d.text : null;
}

/** 공식 상한 (platform.claude.com Agent Skills, 실측 2026-08-30). */
const DESCRIPTION_LIMIT = 1024;

interface Violation {
  line: number;
  key: string;
  column: number;
  excerpt: string;
}

/**
 * plain scalar 안의 `콜론+공백`(또는 줄 끝 콜론)을 찾는다.
 *
 * 따옴표·flow(`[`/`{`)·블록(`>`/`|`)으로 시작하는 값은 plain scalar 가 아니라 건너뛴다.
 * 들여쓴 줄도 안 본다 — 블록 스칼라의 본문일 수 있어 키:값으로 읽으면 오탐이 된다.
 * `https://` 처럼 콜론 뒤가 공백이 아닌 것은 YAML 이 허용하므로 걸리지 않는다.
 */
function plainScalarColonViolations(frontmatter: string): Violation[] {
  const out: Violation[] = [];
  frontmatter.split("\n").forEach((line, i) => {
    const m = line.match(/^([A-Za-z0-9_.-]+):[ \t]+(.*)$/);
    if (!m) return;
    const [, key, value] = m as unknown as [string, string, string];
    if (value === "" || /^["'[{>|&*!]/.test(value)) return;
    const at = value.search(/:(\s|$)/);
    if (at < 0) return;
    out.push({
      line: i + 2, // +1 for 0-index, +1 for the opening `---`
      key,
      column: key.length + 2 + at + 1,
      excerpt: value.slice(Math.max(0, at - 24), at + 16),
    });
  });
  return out;
}

/**
 * 설치자에게 나가는 `.md` 만 본다 — 개발 사본(`.claude/`)은 배포물이 아니라 대상이 아니다.
 */
function ownedMarkdown(): string[] {
  const roots = ["templates"];
  return roots.flatMap((r) =>
    listFilesRecursive(join(ROOT, r))
      .filter((rel) => rel.endsWith(".md"))
      .map((rel) => join(r, rel)),
  );
}

describe("frontmatter 가 YAML 로 읽힌다", () => {
  const files = ownedMarkdown();

  it("우리 소유 파일에 plain scalar 콜론 위반이 없다", () => {
    expect(files.length, "배포되는 .md 를 못 찾았다").toBeGreaterThan(0);
    const found: string[] = [];
    for (const rel of files) {
      const fm = frontmatterOf(readFileSync(join(ROOT, rel), "utf8"));
      if (fm === null) continue;
      for (const v of plainScalarColonViolations(fm)) {
        found.push(
          `${relative(ROOT, join(ROOT, rel))}:${v.line} [${v.key}] col ${v.column} → …${v.excerpt}…`,
        );
      }
    }
    expect(
      found,
      `frontmatter 값 안의 \`콜론+공백\`은 YAML 매핑의 시작으로 읽혀 엄격한 파서가 죽는다.\n` +
        `값을 따옴표로 감싸라 (형제 파일 data-analyst·reviewer·strategist 가 이미 그렇게 한다):\n` +
        found.map((f) => `  ${f}`).join("\n"),
    ).toEqual([]);
  });
});

/**
 * 스킬 `description` 은 **매 세션 상주**하고, 공식 상한은 **1,024자**다
 * (platform.claude.com Agent Skills — "YAML frontmatter requirements ... specific validation
 * rules", 2026-08-30 실측). 초과 시 무슨 일이 나는지는 **문서에 없다** — Claude Code 는
 * 1,362자짜리를 거절하지 않고 실어 준 관측이 있다. 그래서 이 게이트가 무는 것은 "잘린다"가
 * 아니라 **공표된 검증 규칙을 우리가 어긴 채 남의 저장소에 설치한다**는 사실이다.
 *
 * 하필 잘릴 자리가 나쁘다는 것이 이 상한을 지킬 실질적 이유다 — 초과분 6종은 전부 끝에
 * **트리거 문구와 `Do NOT` 경계절**을 달고 있었다(#333 실측). 상한에서 끊기면 발화 조건과
 * 금지 조건이 먼저 사라진다.
 *
 * **글롭이다, 열거가 아니다.** 자산 목록을 여기 적으면 그 목록이 두 번째 하드코딩 사본이 되어
 * 썩는다 — 이 저장소가 5회 재발로 배운 형태다. 상한 검사가 자산 하나에만 붙어 있어 나머지
 * 27종이 무검사였던 것이 #333 이다.
 */
describe("스킬 description 이 공식 상한 안에 든다", () => {
  const skills = ownedMarkdown().filter((f) => f.endsWith("/SKILL.md"));

  /**
   * **읽을 수 없는 표기는 실패다 — 통과가 아니다.** 상한 검사는 값을 못 읽으면 저절로
   * 통과하므로, 못 읽는 상태 자체를 red 로 만들어야 사각이 안 열린다.
   */
  it("모든 SKILL.md 의 description 표기를 읽을 수 있다", () => {
    expect(skills.length, "SKILL.md 를 못 찾았다").toBeGreaterThan(0);
    const bad: string[] = [];
    for (const rel of skills) {
      const fm = frontmatterOf(readFileSync(join(ROOT, rel), "utf8"));
      const d = describeDescription(fm ?? "");
      if (d.kind === "unsupported") bad.push(`${rel} → ${d.why}`);
      if (d.kind === "none") bad.push(`${rel} → description 이 없다`);
    }
    expect(
      bad,
      `검사한 SKILL.md ${skills.length}개 중 ${bad.length}개의 description 을 읽을 수 없다. ` +
        `읽을 수 없으면 상한 검사가 헛통과한다:\n${bad.map((b) => `  ${b}`).join("\n")}`,
    ).toEqual([]);
  });

  it("모든 SKILL.md 의 description 이 1,024자 이내다", () => {
    const over: string[] = [];
    for (const rel of skills) {
      const fm = frontmatterOf(readFileSync(join(ROOT, rel), "utf8"));
      const description = fm === null ? null : descriptionOf(fm);
      if (description === null) continue;
      if (description.length > DESCRIPTION_LIMIT) {
        over.push(`${rel} → ${description.length}자 (+${description.length - DESCRIPTION_LIMIT})`);
      }
    }
    expect(
      over,
      `검사한 SKILL.md ${skills.length}개 중 ${over.length}개가 공식 상한 ` +
        `${DESCRIPTION_LIMIT}자를 넘겼다. 끝에 붙은 트리거·\`Do NOT\` 절이 먼저 잘릴 자리다 — ` +
        `중복 트리거 열거부터 줄이고 금지절은 남겨라:\n` +
        over.map((o) => `  ${o}`).join("\n"),
    ).toEqual([]);
  });
});
