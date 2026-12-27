import { describe, expect, it } from "vitest";
import { hasDevTrack, hasUiTrack, matchTrack } from "../src/track-match.js";
import { TRACKS, type Track } from "../src/types.js";

describe("matchTrack", () => {
  it.each([
    ["csr-supabase", "csr-*", true],
    ["csr-supabase", "csr-fastapi", false],
    ["full", "csr-*|full", true],
    ["data", "csr-*|full", false],
    ["tooling", "*", true],
    ["executive", "csr-*|ssr-*", false],
  ] as const)("matchTrack(%s, %s) = %s", (track, pattern, expected) => {
    expect(matchTrack(track as Track, pattern)).toBe(expected);
  });
});

// 이 둘이 개발용 · 화면용 자산을 기본으로 까는 트랙을 가른다 — 틀리면 문서 일을 고른 설치자가 개발 스킬을 받는다.
describe("트랙 분류", () => {
  it("개발 트랙이 아닌 것은 executive · project-management · growth-marketing 뿐이다", () => {
    expect(TRACKS.filter((t) => !hasDevTrack([t])).sort()).toEqual([
      "executive",
      "growth-marketing",
      "project-management",
    ]);
  });

  it("화면이 있는 트랙은 csr-* · ssr-* · full 이다", () => {
    expect(TRACKS.filter((t) => hasUiTrack([t]))).toEqual(
      TRACKS.filter((t) => /^(csr|ssr)-/.test(t) || t === "full"),
    );
  });
});
