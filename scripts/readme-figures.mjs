#!/usr/bin/env node
// README 첫 화면의 그림 두 개(무엇인가 · 무엇이 달라지나)를 언어 × 명암으로 그린다 → docs/assets/readme/*.svg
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
const TOOLS = ["Claude Code", "Codex", "OpenCode", "Antigravity"];
const COPY = {
  ko: {
    how: {
      heads: ["쓰던 에이전트에", "명령 한 줄로 깔면", "이렇게 일합니다"],
      parts: [
        ["작업 원칙", "매 세션 읽습니다"],
        ["스킬", "필요할 때만 부릅니다"],
        ["독립 검토", "중요한 변경에만 붙습니다"],
        ["보호 장치", "되돌릴 수 없는 일을 막습니다"],
      ],
      results: [["없는 자료는", "없다고 알립니다"], ["어긋난 테스트는", "고치지 않고 알립니다"], ["할 일 문서까지", "맞춰 둡니다"]],
    },
    proof: {
      cols: ["하네스 없이", "하네스와 함께"],
      rows: [["없는 자료를 지어내지 않고", "없다고 알립니다"], ["명세와 어긋난 테스트를", "고치지 않고 알립니다"], ["코드를 고치면", "할 일 문서도 고칩니다"]],
      legend: ["그렇게 했습니다", "하지 않았습니다"],
    },
  },
  en: {
    how: {
      heads: ["The agent you use", "One command adds", "How it works after"],
      parts: [
        ["Working principles", "read every session"],
        ["Skills", "loaded only when needed"],
        ["Independent review", "for risky changes only"],
        ["Guards", "stop what can't be undone"],
      ],
      results: [["Tells you when an", "input is missing"], ["Flags a wrong test,", "doesn't rewrite it"], ["Keeps your TODO", "in step with the code"]],
    },
    proof: {
      cols: ["Without the harness", "With the harness"],
      rows: [["Reports a missing input", "instead of inventing it"], ["Flags a test that contradicts", "the spec, doesn't rewrite it"], ["Updates the TODO", "along with the code"]],
      legend: ["Did", "Didn't"],
    },
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, { size = 16, fill, weight = 400, anchor = "start" }) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const rect = (x, y, w, h, r, fill, stroke) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>`;
const svg = (w, h, label, c, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" font-family='${FONT}'>\n${rect(0.5, 0.5, w - 1, h - 1, 12, c.bg, c.line)}\n${body.join("\n")}\n</svg>\n`;

function how({ heads, parts, results }, c) {
  const top = 72;
  const rowH = 52;
  const cols = [{ x: 28, w: 170 }, { x: 250, w: 292 }, { x: 594, w: 218 }];
  const b = [];
  for (const [i, col] of cols.entries()) b.push(text(col.x, 44, heads[i], { size: 18, weight: 700, fill: c.ink }));
  for (const [i, t] of TOOLS.entries()) {
    const y = top + i * rowH;
    b.push(rect(cols[0].x, y, cols[0].w, 40, 8, c.card, c.line), text(cols[0].x + 16, y + 26, t, { fill: c.ink }));
  }
  for (const [i, [name, note]] of parts.entries()) {
    const y = top + i * rowH;
    b.push(rect(cols[1].x, y, 4, 40, 2, c.on));
    b.push(text(cols[1].x + 18, y + 16, name, { weight: 600, fill: c.ink }), text(cols[1].x + 18, y + 37, note, { size: 15, fill: c.sub }));
  }
  const step = (4 * rowH - 12 - 48) / 2;
  for (const [i, lines] of results.entries()) {
    const y = top + i * step;
    b.push(`<path d="M${cols[2].x + 3} ${y + 14} l6 6 l11 -13" fill="none" stroke="${c.on}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    for (const [k, l] of lines.entries()) b.push(text(cols[2].x + 34, y + 19 + k * 23, l, { fill: c.ink }));
  }
  for (const x of [208, 552]) {
    const y = top + 98;
    b.push(`<path d="M${x} ${y} h24 m-8 -8 l8 8 l-8 8" fill="none" stroke="${c.sub}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  return svg(840, 296, `${heads.join(" → ")}`, c, b);
}

function proof({ cols, rows, legend }, c) {
  const X = [312, 580];
  const pitch = 22;
  const top = 72;
  const rowH = 66;
  const dot = (x, y, on) =>
    on
      ? `<circle cx="${x}" cy="${y}" r="8" fill="${c.on}"/>`
      : `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${c.sub}" stroke-width="1.5"/>`;
  const b = [];
  for (const i of [0, 1]) b.push(text(X[i], 44, cols[i], { size: 18, weight: 700, fill: c.ink }));
  for (const [r, lines] of rows.entries()) {
    const y = top + r * rowH;
    b.push(`<path d="M28 ${y - 4} H812" stroke="${c.line}"/>`);
    for (const [k, l] of lines.entries()) b.push(text(28, y + 25 + k * 23, l, { fill: c.ink }));
    for (const i of [0, 1]) {
      const [ok, n] = PROOF[r][i];
      for (let d = 0; d < n; d++) b.push(dot(X[i] + 8 + d * pitch, y + 30, d < ok));
      b.push(text(X[i] + 9 * pitch + 6, y + 36, `${ok}/${n}`, { size: 17, weight: i ? 700 : 400, fill: c.ink }));
    }
  }
  const y = top + 3 * rowH + 18;
  b.push(`<path d="M28 ${y - 22} H812" stroke="${c.line}"/>`);
  b.push(dot(X[0] + 8, y, true), text(X[0] + 24, y + 5, legend[0], { size: 14, fill: c.sub }));
  b.push(dot(X[1] + 8, y, false), text(X[1] + 24, y + 5, legend[1], { size: 14, fill: c.sub }));
  return svg(840, y + 24, `${cols.join(" / ")}`, c, b);
}

mkdirSync(OUT, { recursive: true });
for (const [lang, copy] of Object.entries(COPY))
  for (const [mode, c] of Object.entries(MODES)) {
    writeFileSync(join(OUT, `how-${lang}-${mode}.svg`), how(copy.how, c));
    writeFileSync(join(OUT, `proof-${lang}-${mode}.svg`), proof(copy.proof, c));
  }
