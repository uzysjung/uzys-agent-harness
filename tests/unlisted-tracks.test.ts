/**
 * ADR-129 (#1128) — PM · 마케팅 트랙은 전용 구성이 없어 고르는 목록에서 내렸다.
 *
 * 설치자에게 달라지는 것: 새로 고르는 사람은 두 이름을 보지 않는다. 이미 고른 설치자는 자기 트랙이 목록에 그대로 보인다 —
 * 안 보이면 Update 화면에서 자기 설치가 사라진 것으로 읽힌다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TRACKS, UNLISTED_TRACKS } from "../src/types.js";

const clack = vi.hoisted(() => ({ multiselect: vi.fn() }));
vi.mock("@clack/prompts", async (orig) => ({
  ...(await orig<typeof import("@clack/prompts")>()),
  multiselect: clack.multiselect,
}));

const STEP = { current: 1, total: 5 };
const offered = (): string[] =>
  (clack.multiselect.mock.calls[0]?.[0] as { options: { value: string }[] }).options.map(
    (o) => o.value,
  );

describe("트랙 고르기 화면", () => {
  beforeEach(() => {
    clack.multiselect.mockReset().mockResolvedValue(["executive"]);
  });
  afterEach(() => vi.restoreAllMocks());

  it("새로 고를 때는 내린 트랙만 빠지고 나머지는 다 보인다", async () => {
    const { defaultPrompts } = await import("../src/prompts.js");
    await defaultPrompts.selectTracks(undefined, STEP);
    expect(offered()).toEqual(TRACKS.filter((t) => !UNLISTED_TRACKS.includes(t)));
    expect(offered()).not.toContain("growth-marketing");
    expect(offered()).not.toContain("project-management");
  });

  it("이미 깔린 설치자에게는 자기 트랙이 보인다 — 안 깔린 쪽은 여전히 빠진다", async () => {
    const { defaultPrompts } = await import("../src/prompts.js");
    await defaultPrompts.selectTracks(["growth-marketing"], STEP, ["growth-marketing"]);
    expect(offered()).toContain("growth-marketing");
    expect(offered()).not.toContain("project-management");
  });

  it("기록 없이 흔적으로 추천된 트랙도 보인다 — 체크된 채 안 보이면 고르지 않은 것이 깔린다", async () => {
    const { defaultPrompts } = await import("../src/prompts.js");
    await defaultPrompts.selectTracks(["growth-marketing"], STEP);
    expect(offered()).toContain("growth-marketing");
  });
});
