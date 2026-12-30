#!/usr/bin/env node
// README 첫 화면의 그림 두 개(무엇을 잡아 주나 · 얼마나 달라지나)를 언어 × 명암으로 그린다 → docs/assets/readme/*.svg
//
// 실행: node scripts/readme-figures.mjs
// 측정값을 고치면 아래 PROOF 와 README 두 판의 alt 문구를 함께 고친다. 값의 정본은 docs/METRICS.md §효과 측정(2026-12-01 · 12-28 행)이다.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../docs/assets/readme/", import.meta.url));
const FONT = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Noto Sans", sans-serif`;
const MODES = {
  light: { bg: "#ffffff", card: "#f6f8fa", line: "#d1d9e0", ink: "#191919", sub: "#59636e", on: "#257de0" },
  dark: { bg: "#0d1117", card: "#151b23", line: "#3d444d", ink: "#f0f6fc", sub: "#9198a1", on: "#338ced" },
};

/** [맞게 한 횟수, 맡긴 횟수] — 하네스 없이 · 하네스와 함께 */
const PROOF = [
  [[2, 8], [8, 8]],
  [[4, 9], [9, 9]],
  [[4, 8], [8, 8]],
];
const W = 640; // 휴대폰 폭(약 350px)으로 줄어도 글자가 읽히게 좁게 그린다
const COPY = {
  ko: {
    how: {
      parts: [
        ["목표", "무엇을 위한", "일인지 정하기"],
        ["맥락", "다음 세션이", "이어받기"],
        ["책임", "맡길 일과", "정할 일 나누기"],
        ["완료 기준", "테스트와", "증거로 판단하기"],
      ],
      label: "남는 이력",
      records: ["목표 문서", "이어받을 지점", "이슈 · 결정 기록", "테스트 결과"],
      stackLabel: "내 스택에 맞춰 함께 깔리는 스킬",
      stacks: ["React", "Next.js", "Supabase", "htmx", "Python", "문서 작성"],
    },
    proof: {
      cols: ["하네스 없이", "하네스와 함께"],
      rows: ["없는 자료를 지어내지 않고 없다고 알리기", "명세와 어긋난 테스트를 고치지 않고 알리기", "코드를 고치면 할 일 문서도 고치기"],
      legend: ["그렇게 했습니다", "하지 않았습니다"],
    },
  },
  en: {
    how: {
      parts: [
        ["Goal", "Settle what the", "work is for"],
        ["Context", "The next session", "picks it up"],
        ["Responsibility", "Split its calls", "from yours"],
        ["Done criteria", "Judge by tests", "and evidence"],
      ],
      label: "What stays on record",
      records: ["Goal document", "Handoff note", "Issues, decisions", "Test results"],
      stackLabel: "Skills for your stack come along",
      stacks: ["React", "Next.js", "Supabase", "htmx", "Python", "Documents"],
    },
    proof: {
      cols: ["Without the harness", "With the harness"],
      rows: ["Reports a missing input instead of inventing it", "Flags a test that contradicts the spec, doesn't rewrite it", "Updates the TODO along with the code"],
      legend: ["Did", "Didn't"],
    },
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, { size = 17, fill, weight = 400, anchor = "start" }) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const rect = (x, y, w, h, r, fill, stroke) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>`;
const svg = (h, label, c, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(label)}" font-family='${FONT}'>\n${rect(0.5, 0.5, W - 1, h - 1, 12, c.bg, c.line)}\n${body.join("\n")}\n</svg>\n`;

function how({ parts, label, records, stackLabel, stacks }, c) {
  const x = (i) => 24 + i * 152;
  const b = [];
  for (const [i, [title, ...lines]] of parts.entries()) {
    b.push(rect(x(i), 22, 36, 4, 2, c.on), text(x(i), 54, title, { size: 20, weight: 700, fill: c.ink }));
    for (const [k, l] of lines.entries()) b.push(text(x(i), 81 + k * 23, l, { size: 16, fill: c.sub }));
  }
  b.push(rect(12, 124, W - 24, 78, 10, c.card, c.line), text(24, 150, label, { size: 15, fill: c.sub }));
  for (const [i, r] of records.entries()) b.push(text(x(i), 182, r, { size: 17, weight: 600, fill: c.ink }));
  b.push(text(24, 234, stackLabel, { size: 15, fill: c.sub }));
  for (const [i, s] of stacks.entries()) {
    const cx = 24 + i * 100;
    b.push(rect(cx, 246, 92, 34, 17, c.bg, c.line), text(cx + 46, 268, s, { size: 15, fill: c.ink, anchor: "middle" }));
  }
  return svg(296, parts.map((s) => s[0]).join(" · "), c, b);
}

function proof({ cols, rows, legend }, c) {
  const X = [24, 340];
  const pitch = 23;
  const rowH = 80;
  const dot = (x, y, on) =>
    on
      ? `<circle cx="${x}" cy="${y}" r="8.5" fill="${c.on}"/>`
      : `<circle cx="${x}" cy="${y}" r="7.5" fill="none" stroke="${c.sub}" stroke-width="1.5"/>`;
  const b = [];
  for (const i of [0, 1]) b.push(text(X[i], 38, cols[i], { size: 19, weight: 700, fill: c.ink }));
  for (const [r, l] of rows.entries()) {
    const y = 56 + r * rowH;
    b.push(`<path d="M24 ${y} H${W - 24}" stroke="${c.line}"/>`, text(24, y + 28, l, { fill: c.ink }));
    for (const i of [0, 1]) {
      const [ok, n] = PROOF[r][i];
      for (let d = 0; d < n; d++) b.push(dot(X[i] + 9 + d * pitch, y + 54, d < ok));
      b.push(text(X[i] + 9 * pitch + 10, y + 60, `${ok}/${n}`, { size: 18, weight: i ? 700 : 400, fill: c.ink }));
    }
  }
  const y = 56 + 3 * rowH;
  b.push(`<path d="M24 ${y} H${W - 24}" stroke="${c.line}"/>`);
  for (const i of [0, 1]) b.push(dot(X[i] + 9, y + 24, !i), text(X[i] + 26, y + 29, legend[i], { size: 15, fill: c.sub }));
  return svg(y + 46, cols.join(" / "), c, b);
}

mkdirSync(OUT, { recursive: true });
for (const [lang, copy] of Object.entries(COPY))
  for (const [mode, c] of Object.entries(MODES)) {
    writeFileSync(join(OUT, `how-${lang}-${mode}.svg`), how(copy.how, c));
    writeFileSync(join(OUT, `proof-${lang}-${mode}.svg`), proof(copy.proof, c));
  }
