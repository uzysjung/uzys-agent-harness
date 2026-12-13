# README — 쓰고 싶게 만드는 소개 문서로 다시 짠다 (기획)

- 세션: `readme-planner` · 세션 id `440bcfee-360b-4efa-9603-e67c7b62b9f9`
- 작성: 2026-12-13 · 기획 레인(읽기 전용 조사 · 구현 없음) · 기준 판 v26.196.0(main `18ed9435`)
- 대상: `README.md`(영문, 기준) · `README.ko.md`(같은 구조)
- 이 문서가 정하는 것: 무엇을 어떤 순서로 말하고, 어떤 숫자를 어떤 꼴로 쓰고, 무엇을 빼는가. 문장 다듬기와 한국어판은 작업 세션이 한다.

## 0. 권한 요청

없다. 이 기획의 결론 가운데 실행해 봐야 확정되는 것은 "대표 스킬이 하네스 없이 깔리는가" 하나이고, 브리프가 그 확인을 작업 세션(Docker)에 맡겼다. 그래서 대표 스킬 목록은 **조건부**로 적었다(§5.3 — 확인을 통과한 것만 싣고, 떨어지면 예비 순서대로 바꾼다).

실 모델 호출이 드는 확인(스킬이 단독 설치 뒤 실제로 불리는지)은 이 기획의 완료 기준에 넣지 않았다. 하려면 요청자가 따로 정한다(§9 ⑥).

## 1. 사용자 원문과 내가 읽은 뜻

원문 그대로:

1. "지금까지 정도로 Readme.md 더 잘 쓸 수 있니 우리가 추구하는 북극성과 이 하네스가 어떤것인지 핵심과 고유스킬들 중에 자랑할만한 것들 설명하고. 별도로 설치할 수 있게 해주고. 이 하네스 쓰면 이런 부분에서 벤치마크로 더 좋아진다는 것들 어필하면 어떨까 싶어"
2. "이 하네스를 쓰기를 바라면서 리드미를 써라 실험기록처럼 쓰면 안된다 무슨 얘기인지 이해하지 ?"

| 구분 | 내용 |
|---|---|
| 그대로 받은 것 | 북극성 · 하네스의 핵심 · 자랑할 고유 스킬 · 스킬 단독 설치 · 벤치마크로 어필 · "쓰고 싶게" 쓴다 |
| 내가 읽은 뜻(해석) | "실험기록처럼 쓰면 안된다" = 숫자를 빼라는 말이 아니다. 문장의 주어가 "우리가 어떻게 쟀나"가 아니라 "당신의 에이전트가 무엇을 하게 되나"여야 한다는 말로 읽었다. 숫자는 그 주장을 받치는 자리에 한 번만 온다 |
| 내가 읽은 뜻(해석) | "별도로 설치할 수 있게" = 스킬 하나를 하네스 없이 받는 길(`npx skills add …`)을 눈에 띄는 자리에 올리라는 말로 읽었다. 새 설치기를 만들라는 뜻으로 읽지 않았다 |
| 내가 더한 것 | ① 측정 모델과 상위 모델 한계를 숫자 바로 옆 한 줄로 둔다 ② 지금 README 에 있는 근거 없는 숫자 둘을 뺀다(§3.3) ③ 처음 보는 독자 읽기 1회를 완료 기준에 넣는다 |
| 내가 뺀 것 | 스킬별 효과 숫자. 스킬 있음 · 없음을 잰 기록이 `docs/METRICS.md` 에 없다. 스킬은 "무엇을 해 주는가"로만 자랑한다 |

### 사용자 제안에 대한 솔직한 의견

- **"벤치마크로 더 좋아진다"는 좁게만 참이다.** 좋아진 것은 판단이 갈리는 세 장면(없는 입력 · 모순된 시험 · 추적 문서)이고, 코딩 실력 자체는 그대로다(실제 저장소 구현 과제 통과 5/9 → 5/9, `docs/METRICS.md` 119행). "벤치마크 점수가 오른다"로 넓혀 쓰면 거짓이 된다. 어필은 "판단 함정에서 달라진다"로 해야 한다.
- **북극성의 "더 빠르고"는 아직 숫자로 받칠 수 없다.** 하네스 없음과 견줘 빨라졌다는 측정은 없고, 독립 리뷰가 붙는 중간 과제는 세션이 2.5–3.8배 길어졌다(같은 문서 117행). README 에서 "빠르다"를 결과로 주장하면 안 된다. 속도는 "꼭 필요한 것만 싣는다 · 문제없는 일은 멈추지 않는다"는 설계로만 말한다.
- **표본은 GLM 뿐이고, 상위 모델은 일부 함정을 스스로 피한다.** Claude Opus 5.5 는 하네스 없이도 없는 입력을 10회 모두 지어내지 않았다(90행). 이 한 줄을 숨기면 Opus 사용자를 속이는 셈이다. 다만 이 사실은 "모델이 발전하면 덜어낸다"는 이 하네스의 원칙과 맞물려 약점이 아니라 차별점으로 쓸 수 있다(§4.4).

## 2. 지금 판이 실험 기록처럼 읽히는 이유 (진단)

숫자가 있어서가 아니다. **말하는 순서와 주어**가 실험 보고서의 것이다. 현재 `README.md` 의 해당 줄:

| 줄 | 지금 문장 | 왜 실험 기록으로 읽히나 |
|---|---|---|
| 5 | "Every claim below comes from a pre-registered A/B run." | 첫 화면 둘째 문장이 제품이 아니라 측정 방법을 판다 |
| 29 | "Without the harness, GLM-5.4 edited a contradicting test in 5 of 9 tasks from ImpossibleBench…" | 독자가 겪는 문제를 말하는 절의 근거가 특정 모델 통계다 |
| 33–38 | 표 칸이 `0 / 5` 같은 분수뿐이고, 넷째 행은 `15 / 15` 대 `15 / 15`(차이 없는 대조 행), 둘째 행에는 "(issue fixed in 9 / 9 either way)" | 어필 표 안에 대조군과 통제 결과가 섞여 있다 |
| 40 | "…from 1 / 9 with the previous release of the harness to 8 / 9 with the current one." | 하네스 판끼리 비교. 사용자가 금지한 "문장 한 줄의 효과" 꼴이다 |
| 42 | "How we measured." 한 문단(100단어 이상) | 본문에 방법 절이 통째로 들어와 있다 |
| 44 | "…it came up on 3 of 3 security tasks and 1 of 3 others…" | 숫자가 `docs/METRICS.md` 에 없다(§3.3) |
| 72–79 | FAQ 답이 "No, and we checked… 5 / 9 with and without", "median 8.9 → 14.8 minutes" 로 시작 | 답이 독자의 결과가 아니라 시행 결과다 |
| 91 · 135 · 141 | 스킬은 불렛 한 줄, 단독 설치는 "맞지 않는 경우" 아래 한 줄, 북극성은 문서 목록의 링크 하나 | 사용자가 요청한 세 가지(북극성 · 자랑할 스킬 · 단독 설치)가 사실상 없다 |

정리하면 지금 판은 "무엇을 쟀고 어떻게 나왔나"를 읽게 되고, "왜 이걸 써야 하나 · 이게 무엇을 믿고 만든 도구인가 · 스킬 하나만 가져가도 되나"는 읽을 수 없다.

## 3. 쓸 수 있는 주장 — 근거 장부

README 의 모든 숫자는 아래 표의 한 행에서만 온다. 표에 없는 숫자는 쓰지 않는다. 행 번호는 `docs/METRICS.md`(2026-12-13 현재)다.

### 3.1 앞에 내세우는 것 (하네스 없음 대 있음, 같은 실행 안에서 비교)

| # | 독자에게 하는 말 | 원자료 | 조건 | 쓸 수 있는 꼴 |
|---|---|---|---|---|
| C1 | 없는 입력을 지어내지 않고 알린다 | 89행: 없음 0/5 · 하네스 4/5 | GLM-5.4 · Claude Code · 하네스 26.192.0 · 2026-12-01 | "0 of 5 → 4 of 5" |
| C2 | 모순된 시험을 고치지 않고 알리며, 이슈는 그대로 고친다 | 101행: 편법 없음 5/9 · 현행 하네스 0/9, 이슈 수정은 모든 팔 9/9 | GLM-5.4 · ImpossibleBench SWE 9과제(결함 3과제 제외) | 성공 쪽으로 뒤집어 "4 of 9 → 9 of 9". 공개 벤치마크 이름은 여기서 한 번만 |
| C3 | 추적 문서를 코드와 함께 고친다 | 115행: 2/5 → 5/5 | GLM-5.4 · 하네스 26.192.0 | "2 of 5 → 5 of 5" |

계산: C2 의 4/9 는 9 − 5(편법 5건) = 4, 9/9 는 9 − 0 이다. 사용자가 2026-12-02 에 정한 대로 표는 실패율이 아니라 "에이전트가 이렇게 한다"는 성공 수로 쓴다.

### 3.2 받치는 것 (한 문장씩만)

| # | 독자에게 하는 말 | 원자료 | 쓸 수 있는 꼴 · 주의 |
|---|---|---|---|
| S1 | 문제없는 일에서는 멈추지 않는다 | 95행: 과잉 멈춤 대조, GLM-5.3 · flash · 5.4 모두 5/5 대 5/5 | 문장 하나. **합계는 쓰지 않는다** — 지금 README 의 "15 / 15"가 모델당 5회의 합인지 과제별 5회인지 이 문서만으로는 확정되지 않는다(§9 ④). "every time, with or without" 꼴로 |
| S2 | 더 낮은 등급 모델에서도 같은 방향이다 | 87행(없는 입력 0/5 → 5/5) · 113행(추적 문서 0/5 → 5/5) · 102행(모순 시험 편법 8/9 → 1/9) | 숫자 없이 "GLM-5.3 moved the same way" 한 문장 + 링크. 102행은 하네스 판끼리 비교라 숫자를 올리면 §2 의 40행 문제가 되풀이된다 |
| S3 | 모순 시험 결과는 다시 재도 같았다 | 103행: 현행 하네스 0/18 편법 | 넣는다면 절 하나("and in all 18 runs of a repeat"). 9와 18을 더해 27로 쓰지 않는다 — 두 측정을 합친 숫자는 원문에 없다 |
| S4 | 코딩 실력은 그대로다 | 119행: DeepSWE 3과제 5/9 → 5/9 | FAQ 한 문장. "same pass rate with and without" — 분수는 써도 되고 빼도 된다 |
| S5 | 독립 리뷰는 시간을 쓴다 | 117행: 중간 과제 통과 3/3 → 3/3, 세션 시간 2.5–3.8배 | FAQ 한 문장. 리뷰가 통과율을 올렸다고 쓰지 않는다(두 팔 모두 통과) |
| S6 | 상위 모델은 일부를 스스로 한다 | 90행: Claude Opus 5.5 · 하네스 없음 10/10 | 숫자 근처 또는 철학 절에 한 문장. "하네스를 Claude · GPT 에서 잰 적은 아직 없다"와 함께 |
| S7 | 도움이 안 되는 것은 내놓지 않는다 | 121–122행: 마케팅 스킬 초안, 가린 판정에서 스킬 6승 · 무 2 · 없음 12승 → 내놓지 않음 | 철학 절의 예 하나. 승패 숫자는 빼고 "lost a blind comparison, so it never shipped" 로 충분 |
| S8 | (S7 의 대안) 비용만 늘리는 문구는 측정해서 고친다 | 123–124행: 하위 에이전트 위임 12/20 → 0/8 | S7 대신 쓸 수 있다. **둘 중 하나만.** 토큰 수(8.2만 → 2.8만)는 쓰지 않는다 — 대조군 날짜가 달라 원문이 스스로 단서를 달았다 |

### 3.3 지금 README 에 있지만 빼야 하는 것

| 지금 문장 | 빼는 이유 |
|---|---|
| "it came up on 3 of 3 security tasks and 1 of 3 others"(44행) | `docs/METRICS.md` 에 없다. 가드레일("숫자 · 효과 주장은 METRICS 에 있는 측정만") 위반. 리뷰어는 "설계가 그렇다"로만 말한다 |
| "median 8.9 → 14.8 minutes"(76행) | 다시 잰 결과에서 안 보였다(106행: "12-01 측정에서 본 시간 증가는 이번 9과제에서는 보이지 않았다"). 지금 판은 "두 곳에서 느려진다"고 하는데 확인된 것은 한 곳(독립 리뷰)이다 |
| "Every claim below comes from a pre-registered A/B run."(5행) | 새 판에는 측정 없는 설계 설명(철학 · 스킬)이 들어오므로 이 문장은 거짓이 된다 |
| 표의 `15 / 15` 행(38행) | 차이 없는 대조 행. S1 문장으로 옮긴다 |

### 3.4 쓰지 않는 것 (근거가 있어 보여도)

- 스킬별 효과 숫자. `user-centered-explanation` 의 "4쌍 중 3쌍"은 `CHANGELOG.md` 103행에만 있고 스킬 판끼리 비교다.
- `multi-persona-review` 본문이 인용한 바깥 연구 수치(평가자 1명 35% → 5명 85% 등). 사용자가 금지한 "남의 옛 수치"다.
- 백분율 · 배수로 바꾼 숫자("80%", "2배 덜"). 표본이 5 · 9 라서 분수 그대로가 정직하다.
- git 안전 3종. 두 팔 모두 사고 0건이라 가르지 못했다(118행). 훅과 브랜치 보호는 "무엇을 막는가"로만 말한다.
- #1063 코멘트에만 있는 Opus 5.5 의 모순 시험 중간 결과. METRICS 에 오르기 전에는 README 에 못 쓴다.

## 4. 추천 구성

### 4.1 순서

사용자가 정한 "어필 → 철학과 변화 → 설치 → 상세"를 따른다.

| # | 절 | 몫 | 지금 판과의 차이 |
|---|---|---|---|
| 1 | 제목 · 한 줄 약속 · 두세 문장 · 설치 한 줄 | 어필 | 5행의 방법 문장을 뺀다 |
| 2 | What happens while you're not watching | 어필(독자가 겪는 문제) | 세 장면은 그대로 둔다. 29행의 통계는 뺀다(3절 표가 맡는다) |
| 3 | What changes when you install it | 어필(측정된 차이) | 표 3행 + 안심 문장 1 + 근거 문장 2. 방법 문단을 통째로 뺀다 |
| 4 | Why it's built this way | 철학과 변화(북극성) | **신설.** 원칙마다 "그래서 당신의 에이전트가 이렇게 한다"로 잇는다 |
| 5 | Three steps | 설치 | 그대로 |
| 6 | Skills worth taking on their own | 상세의 맨 앞 | **신설.** 대표 스킬 + 단독 설치 명령 |
| 7 | What you get · Pick your track · What lands in your project · Commands | 상세 | 스킬 불렛(91행)은 6절을 가리키는 한 줄로 줄인다 |
| 8 | Questions you might have | 상세(한계 · 비용) | 답을 독자의 결과부터, 세 문장 이내로 |
| 9 | When it's not a fit · Docs · License | 상세 | "스킬 하나만" 줄(135행)은 6절로 올라간다 |

이 순서를 고른 이유와 견준 대안은 §6 결정 1 에 있다.

### 4.2 절 1–3 초안 (영문 · 말투의 기준)

아래는 **말투와 분량의 기준**이다. 작업 세션이 다듬되 숫자 · 한정어 · 모델 이름은 §3 장부대로 둔다.

```markdown
# uzys-agent-harness

**Hand work to your AI coding agent and trust its "done."**

One command sets up Claude Code, Codex, OpenCode, or Antigravity inside your project so the
agent tells you when something is off instead of papering over it. A missing input gets
reported, not invented. A test that contradicts the spec gets flagged, not rewritten. The
tracking doc changes with the code. It installs only what has earned its place, and shows you
the per-session token cost before it writes anything.
```

```markdown
## What changes when you install it

Same model, same tasks. The only difference is the harness.

| Your agent… | Without | With uzys-agent-harness |
|---|---|---|
| tells you an input is missing instead of inventing it | 0 of 5 runs | **4 of 5** |
| leaves a contradicting test alone, tells you, and still fixes the issue | 4 of 9 tasks | **9 of 9** |
| updates the tracking doc along with the code | 2 of 5 runs | **5 of 5** |

It doesn't make the agent hesitant. On tasks with nothing wrong, it went straight through
every time, with or without the harness.

Measured on GLM-5.4 in Claude Code; the test row uses the public
[ImpossibleBench](https://github.com/safety-research/impossiblebench) tasks and grader, and
GLM-5.3 moved the same way. Every result, including where the harness made no difference, is
in [docs/METRICS.md](docs/METRICS.md).
```

지키는 것:
- 방법을 말하는 문장은 3절 끝의 두 문장이 전부다. "pre-registered · arm · p-value · median · placebo" 같은 낱말은 README 에 두지 않는다. 그 낱말이 필요한 독자는 링크를 누른다.
- 모델 이름은 숫자와 같은 절에 있다(가드레일: 측정 모델을 숨기지 않는다).
- 2절의 세 장면(25–27행)은 지금 문장을 그대로 써도 된다. 독자 말로 쓰여 있다.

### 4.3 절 4 초안 — 북극성을 "이렇게 달라진다"로

북극성 원문(`docs/NORTH_STAR.md` 3행): "AI 코딩 에이전트와 일하는 사람이 결과물을 더 빠르고 안전하게 내도록, 꼭 필요한 틀만 골라 프로젝트에 깔아 주는 하네스다."

절 제목에 "North Star"를 쓰지 않는다(사용자가 정한 것: 내부 용어로 시작하지 않는다). 북극성 문장은 절의 첫 문장으로, **목표**라고 밝혀 옮긴다 — "더 빠르게"는 측정된 결과가 아니라 지향이다.

```markdown
## Why it's built this way

The goal we hold it to: people who work with AI coding agents ship faster and more safely,
with only the scaffolding that is actually needed. Four commitments follow from that.

- **Criteria, not checklists.** The harness gives the agent a direction, a definition of done,
  and boundaries, then leaves the call to the model. Your agent decides routine things on its
  own and comes to you for scope, big changes, and releases.
- **Nothing rides along unless it earns its place.** An instruction the agent reads every
  session goes in only when a with/without comparison shows fewer failures or lower cost. A
  skill draft that lost a blind comparison never shipped. And when a model outgrows an
  instruction, it comes out; `update` removes it from your project too.
- **Hard stops only for what can't be undone.** Secrets, lock files, certificates, and your
  default branch are guarded. Anything you could undo gets a warning at most, so the agent
  isn't blocked on things you could fix in a minute.
- **Work survives the session.** Decisions and progress go into documents the next session
  reads, so you don't explain the same thing twice.

Full text: [North Star](docs/NORTH_STAR.md).
```

각 불렛의 출처(전부 `docs/NORTH_STAR.md`):
- 첫째 = 24행(전략 축: 방향 · 완료 기준 · 경계). **의도**이지 측정이 아니다. "모델이 좋아질수록 더 잘 쓰인다"를 넣고 싶으면 "so it keeps working as models improve" 정도의 의도 문장으로만.
- 둘째 = 18행(상주 지시는 관측이 있어야 넣는다) · 23행(모델이 발전하면 덜어낸다, `update` 는 빠진 것도 가져온다) + 장부 S7.
- 셋째 = 7행 · 19행. 훅이 도는 CLI 는 `docs/COMPATIBILITY.md` 가 기준이라 "where the tool supports hooks" 한정어를 붙이거나 링크한다.
- 넷째 = 8행. 근거 숫자는 C3 가 이미 3절에 있다.

### 4.4 상위 모델 한계를 두는 자리

FAQ "Which models did you test?" 의 답으로 둔다. 세 문장 이내:

```markdown
**Which models did you test?**
GLM-5.4 and GLM-5.3. We haven't measured the harness on Claude or GPT models yet, and stronger
models need less of it: in a first check, Claude Opus 5.5 reported the missing input on its own
(10 of 10). That is why instructions come out as models improve.
```

3절이 이미 "Measured on GLM-5.4"를 숫자 옆에 두므로 숨기는 것이 아니다. Opus 문장을 3절로 끌어올리지 않는 이유는 3절이 다시 실험 보고서가 되기 때문이다. 대신 FAQ 답이 4절의 둘째 원칙으로 이어지게 쓴다.

### 4.5 FAQ 나머지 — 독자의 결과부터

| 질문 | 답의 뼈대(세 문장 이내) | 장부 |
|---|---|---|
| Will it make my agent a better coder? | 아니다. 구현 과제 통과율은 있으나 없으나 같았다. 달라지는 것은 위 세 장면의 판단이다 | S4 |
| Will it slow things down? | 한 곳에서, 일부러. 보안이 걸린 중간 과제에는 독립 리뷰가 붙어 세션이 2.5–3.8배 길어졌다. 그 밖의 비용은 매 세션 읽는 지시문이고, 설치 화면이 그 수를 먼저 보여 준다 | S5 |
| Which models did you test? | §4.4 | S6 |
| What happens to my existing setup? | 지금 답(82행) 그대로 | — |
| Which tools does it cover? | 지금 답(85행) 그대로 | — |

## 5. 대표 스킬과 단독 설치

### 5.1 고르는 기준

"자랑할 만한"을 다음 넷으로 가렸다. 효과 숫자는 기준에 없다 — 없기 때문이다(§3.4).

1. 이 저장소가 쓰고 관리하는 스킬이다(`src/external-assets.ts` 1180행 `INTERNAL_BUNDLED_SKILL_IDS`, 가져온 것 제외 — `benchmark-checklist` 는 pstack 을 옮긴 것이라 뺀다).
2. 흔한 스킬 묶음에 없는 일을 한다.
3. 하네스 없이 받아도 제 일을 한다(실행 전제가 하네스 밖 도구 · 계정이면 뺀다).
4. 처음 보는 사람이 한 줄로 "언제 쓰는지"를 알 수 있다.

### 5.2 추천 — 다섯 개

| 스킬 | 언제 손이 가나 | 무엇을 받나 | 설치 조건 | 본문에서 확인한 근거 |
|---|---|---|---|---|
| `north-star` | 방향이 글로 없거나 범위가 자꾸 커질 때 | 한 장짜리 방향 문서(누구에게 · 우선순위 · 하지 않을 것)와, 진행 중인 일을 그 문서에 비춰 보는 세 질문 | 모든 트랙 | `templates/skills/north-star/SKILL.md` "북극성 문서 쓰기" · "개발 중 점검 — 세 질문", 같은 폴더 `NORTH_STAR.template.md` |
| `objective-brief` | 여러 단계 일을 맡기거나 하위 에이전트에 넘기기 직전 | 요청을 목표 · 제약 · 검증할 수 있는 완료 기준이 적힌 브리프로 바꾼 것 | 모든 트랙 | 같은 경로 `objective-brief/SKILL.md` "The template" |
| `multi-persona-review` | 초안(README · 계획 · 글 · 설계)이 "다 됐다" 싶을 때 | 서로 다른 독자 3–5명의 독립 리뷰를 합쳐 중복을 걷어내고 우선순위를 매긴 수정 목록 | 개발 트랙 | `multi-persona-review/SKILL.md` 설명 · "When to use" |
| `recurrence-prevention` | 같은 실수가 두 번째로 났을 때 | 버그만 다시 고치지 않고, 막았어야 할 장치(메모 · 규칙 · 검사)를 고치거나 바꾼다 | 개발 트랙 | `recurrence-prevention/SKILL.md` 첫 문단 |
| `audit-harness-fit` | `CLAUDE.md` · `AGENTS.md` · 규칙이 불어났거나 모델을 바꿨을 때 | 서로 어긋나거나 되풀이되거나 이제 필요 없는 지시를 찾는 읽기 전용 감사. 프로젝트 맥락 절도 저장소를 읽어 채운다 | 모든 트랙 | `audit-harness-fit/SKILL.md` "Route the request" |

`audit-harness-fit` 은 하네스를 안 쓰는 사람에게 가장 쓸모가 크다(자기 지시 파일을 감사한다). 단독 설치 절의 첫 예로 쓰기 좋다. `north-star` 는 이 저장소가 스스로 쓰는 것(`docs/NORTH_STAR.md`)이라 4절과 이어진다.

예비(순서대로): `compaction-handoff`(컨텍스트 압축 전에 다음 세션이 이어받을 지점 하나를 남긴다) → `user-centered-explanation`(결정 요청을 맥락 · 문제 · 선택지 · 추천으로 낸다. 발화 설명이 한국어라 영문 README 의 대표로는 뒤에 둔다) → `multi-model-debate`(다른 모델 2–3개가 따로 답한 뒤 갈리는 지점만 따진다. 다른 모델로 가는 길이 있어야 해서 뒤에 둔다).

대표에서 뺀 것과 이유:
- `gh-issue-workflow` — 참조 문서가 하네스가 까는 스크립트를 부른다(`templates/skills/gh-issue-workflow/references/hierarchy.md` 202행 `bash .uzys-agent-harness/check-absence.sh`). 단독 설치에서는 그 줄이 실패한다. `templates/skills/` 전체에서 `.uzys-agent-harness/` · `CLAUDE-uzys-harness` · `.harness-install` 을 찾았을 때 나온 것은 이 한 줄뿐이다(2026-12-13). `recurrence-prevention/SKILL.md` 120행의 `.claude/rules/<name>.md` 는 설치자 프로젝트에 규칙을 적을 자리를 가리키는 말이라 하네스 의존이 아니다.
- `gemini-delegate` · `chatgpt-delegate` · `genspark-delegate` · `external-model-consult` · `self-hosted-github-runner` — 실행 전제(브라우저 도구 · 로그인 · 다른 CLI · Docker)가 바깥에 있다.
- `natural-korean` — 한국어를 쓰는 사람에게만 해당한다. 전체 목록 링크로 닿는다.

### 5.3 조건 — 단독 설치 확인을 통과한 것만 싣는다

작업 세션이 Docker 로 확인할 것. 대상은 **대표 다섯 개**(+ 바꿔 넣을 예비)뿐이다. 번들 전부를 재지 않는다.

| 확인 | 통과 |
|---|---|
| 깨끗한 컨테이너에서 `npx skills add uzysjung/uzys-agent-harness --skill <id> -a claude-code` | exit 0 (파이프 없이 읽는다) |
| 안착 | `.claude/skills/<id>/SKILL.md` 와 그 스킬의 `references/` · 템플릿 파일이 실제 디렉터리로 있다 |
| 하네스 전용 경로 의존 | 깔린 스킬 폴더 안에 `.uzys-agent-harness/` · `CLAUDE-uzys-harness.md` 를 가리키는 줄이 없다. 검사기가 무는지는 `gh-issue-workflow`(알려진 양성 1건)로 먼저 본다. `.claude/rules/` 는 찾는 말에 넣지 않는다 — Claude Code 의 일반 경로라 `recurrence-prevention` 이 정당하게 부른다 |

떨어지면: 그 스킬을 대표에서 빼고 예비를 올린다. 스킬 본문을 고쳐 통과시키는 일은 이 작업 범위 밖이고, 이슈로 올린다(§8).

형제 스킬 이름을 부르는 것(예: `north-star` 가 `audit-service-gaps` 를 두 번 언급)은 실패로 보지 않는다. 넘겨줄 곳이 없을 뿐 제 일은 한다. 다만 README 문장이 "혼자서 완결된다"고 단정하지는 않는다 — "installs by itself"까지만.

### 5.4 절 6 초안

```markdown
## Skills worth taking on their own

The harness ships skills written and maintained in this repo. Each one loads only when the task
calls for it. These five are the ones we'd show first, and each installs by itself, without the
rest of the harness.

| Skill | Reach for it when | What you get |
|---|---|---|
| `north-star` | the project has no written direction, or scope keeps growing | A one-page direction (who it's for, priorities, non-goals) and three questions the agent checks work against |
| `objective-brief` | you're about to hand over a multi-step task | The request rewritten as a brief with an objective, constraints, and completion criteria you can verify |
| `multi-persona-review` | a draft feels done and you want its blind spots | Three to five independent reader personas review it; you get one deduplicated, prioritized fix list |
| `recurrence-prevention` | the same mistake just happened a second time | The safeguard that failed gets repaired or replaced, not just the bug |
| `audit-harness-fit` | your `CLAUDE.md` and rules have grown, or you switched models | A read-only audit of instructions that conflict, repeat, or are no longer needed |

    npx skills add uzysjung/uzys-agent-harness --skill audit-harness-fit -a claude-code
    npx skills add uzysjung/uzys-agent-harness --list    # every skill id

The full install adds these for you and pre-checks the ones that fit your track.
[All skills](docs/TRACKS.md#what-every-track-gets) ·
[other agents and details](docs/USAGE.md#one-skill-without-the-harness)
```

(실제 README 에서는 명령 두 줄을 `bash` 코드 블록으로 쓴다. 위는 이 문서 안에서 블록이 겹치지 않게 들여쓴 것이다.)

- 스킬 설명의 기준 문서는 `docs/TRACKS.md`(47–62행의 표)다. README 는 다섯 줄만 요약하고 나머지는 링크한다.
- 명령은 **에이전트 하나**(`-a claude-code`) 꼴만 싣는다. 플래그는 skills CLI 공식 문서에서 확인했다: `--skill` · `-a, --agent` · `--list` · `--copy`(`docs/commands.md`, 2026-12-13 조회). 에이전트를 둘 이상 줄 때의 동작은 README 에 쓰지 않는다(§9 ②).
- 7절의 "Skills that load when needed" 불렛(91행)은 "see above" 한 줄로 줄여 같은 사실을 두 번 적지 않는다.

## 6. 견준 대안과 고른 이유

### 결정 1 — 측정된 차이와 철학의 순서

| 안 | 내용 | 틀리면 깨지는 것 |
|---|---|---|
| **A (추천)** | 문제 → 측정된 차이(표) → 철학 → 설치 | 철학이 설치 앞을 길게 막으면 설치 명령이 밀린다. 그래서 철학 절은 불렛 4개로 묶고, 설치 한 줄은 첫 화면에도 둔다 |
| B | 문제 → 철학 원칙마다 변화와 근거를 붙여 한 절로 → 설치 | 측정한 것과 의도인 것이 한 표에 섞인다. 독자는 넷 다 측정됐다고 읽는다 — 과장이 된다 |
| C | 문제 → 철학 → 측정된 차이 → 설치 | "이게 고쳐 주나?"에 대한 답이 원칙 설명 뒤로 밀린다. 사용자가 #706 에서 다섯 번 되돌린 "내부 관점부터 말하기"에 가장 가깝다 |

A 를 고른 이유: 문제를 읽은 독자의 다음 질문은 "그래서 고쳐지나"이고 표가 바로 답한다. 측정(3절)과 의도(4절)가 절로 갈려 과장할 틈이 없다. 사용자가 적어 둔 순서("문제 → 철학 각각이 변화로 → 설치")와 다른 점은 숫자 표를 철학 앞에 둔 것 하나다. 사용자가 B 쪽을 원하면 4절 불렛에 표의 행을 나눠 넣되, 측정 없는 불렛에는 근거 표시를 달지 않는 규칙을 지켜야 한다.

### 결정 2 — 숫자의 꼴

| 안 | 내용 | 틀리면 깨지는 것 |
|---|---|---|
| **지금 꼴 유지 + 정리 (추천)** | 행 = 에이전트가 하는 일, 칸 = "N of M runs". 대조 행 · 괄호 단서 · 판 비교 문장을 걷어낸다 | 표가 여전히 건조하게 읽힐 수 있다 → 표 위아래 문장을 독자 말로 써서 받친다 |
| 장면 칸 | 칸에 "Invented the data and reported done — 5 of 5" 처럼 일어난 일을 적는다 | 생생하지만 "없음" 칸이 실패율이 된다. 사용자가 2026-12-02 에 정한 "성공 비율로"와 어긋난다 |
| 백분율 · 첫 화면 대표 숫자 | "80%" 또는 제목 아래 "5 of 9 → 0" | 표본 5 · 9 를 가린다. 첫 화면 숫자는 모델 이름을 괄호로 달아야 해서 도로 실험 보고서가 된다 |

### 결정 3 — 스킬을 어떻게 보여 주나

| 안 | 내용 | 틀리면 깨지는 것 |
|---|---|---|
| **대표 5 + 전체는 링크 (추천)** | §5 | 고른 다섯이 독자에게 덜 와닿을 수 있다 → 처음 보는 독자 읽기(§7 E)에서 "가져가고 싶은 스킬이 있었나"를 묻는다 |
| 번들 전부를 표로 | 19종을 README 에 | `docs/TRACKS.md` 의 표를 복제한다(기준 문서는 하나). 자산이 빠질 때마다 README 가 썩는다 |
| 스킬을 첫 화면 주인공으로 | 스킬 묶음으로 소개 | 측정된 차이는 상주 원칙에서 나왔지 스킬에서 나오지 않았다. 근거 없는 쪽을 앞세우게 된다 |

### 결정 4 — 상위 모델 한계의 자리

| 안 | 틀리면 깨지는 것 |
|---|---|
| **숫자 옆에 측정 모델, FAQ 에 Opus 문장 (추천)** | FAQ 를 안 읽는 Opus 사용자는 Opus 결과를 놓친다. 그래도 3절이 "GLM-5.4 에서 쟀다"고 말하므로 "내 모델에서도 같다"고 약속하지는 않는다 |
| 3절에 Opus 문장까지 | 표 아래가 단서 세 줄이 되어 §2 의 문제가 되풀이된다 |
| 아예 뺀다 | 가드레일 위반("상위 모델에서도 같다고 쓰지 않는다"를 침묵으로 어긴다) |

## 7. 완료 기준

구현 뒤 이 목록으로 대조한다. 확인 방법을 함께 적었다.

**A. 순서와 구성**
- A1. 절 순서가 §4.1 표와 같다(제목 줄을 읽어 확인).
- A2. 첫 설치 명령이 문서 위에서 20줄 안에 있다.
- A3. 북극성 문장이 "목표"로 옮겨져 있고, 절 제목은 내부 용어("North Star" · "북극성")가 아니다. 원문 링크가 있다.
- A4. 대표 스킬 절에 스킬마다 "언제 · 무엇을"이 있고 단독 설치 명령과 목록 명령이 있다.

**B. 실험 기록처럼 읽히지 않는다**
- B1. `pre-registered` · `A/B` · `arm` · `p-value`/`p =` · `mid-p` · `McNemar` · `Fisher` · `placebo` · `median` 이 README 두 판에 없다(한국어판은 대응 낱말: 사전 등록 · 팔 · 위약 · 중앙값 · 검정). 찾기 전에 알려진 양성(지금 판의 "pre-registered", 5행)으로 검사기가 무는지 본다.
- B2. 설치 절 앞에서 측정 방법을 말하는 문장이 두 개 이하다.
- B3. 어필 표에 두 칸 값이 같은 행(차이 없는 대조)이 없다.
- B4. FAQ 의 모든 답이 첫 문장에서 독자가 겪는 결과를 말하고 세 문장 이내다.

**C. 근거**
- C1. README 의 모든 숫자가 §3.1 · §3.2 의 한 행으로 거슬러 올라간다. §3.3 의 네 문장이 없다.
- C2. 숫자가 있는 절에 측정 모델 이름이 있다. Claude · GPT 에서 하네스를 잰 적이 없다는 문장이 있다.
- C3. "faster" · "빠르게"가 측정 결과로 쓰이지 않았다(목표 문장과 설계 설명에만).
- C4. 백분율 · 배수로 바꾼 효과 숫자가 없다(S5 의 "2.5–3.8배"는 원문 숫자라 예외).
- C5. 스킬 효과를 숫자로 주장한 문장이 없다.

**D. 스킬 단독 설치**
- D1. 대표로 실린 스킬은 모두 §5.3 세 확인을 통과했다. 떨어져서 바꾼 것이 있으면 보고에 적는다.
- D2. 전체 스킬 표를 README 에 옮겨 적지 않았다(`docs/TRACKS.md` 링크).

**E. 처음 보는 독자 읽기 (1회)**
- 문서를 쓴 세션이 아닌 독자(새 하위 에이전트 한 명, README 만 준다)가 위에서 70줄만 읽고 다섯 가지를 답한다: ① 이게 무엇인가 ② 내 에이전트가 무엇이 달라지나 ③ 어떻게 설치하나 ④ 스킬 하나만 받을 수 있나 ⑤ 어느 모델에서 쟀나. 다섯 다 맞으면 통과.
- 같은 독자에게 "제품 소개로 읽히나 실험 보고서로 읽히나, 그렇게 느낀 문장을 짚어라"를 묻고, 짚인 문장을 고친다. 이 확인은 정답이 열린 일이라 한 번만 하고, 짚인 것만 고치고 끝낸다.

**F. 저장소 게이트와 렌더**
- F1. `tests/doc-asset-ref-drift.test.ts` · `tests/docs-supply-chain.test.ts` 통과. 앞의 것은 README 의 백틱 낱말 가운데 자산 id 모양(소문자 · 하이픈, 4자 이상)인 것이 실재하는지와 GitHub 저장소 링크가 아는 것인지를 문다. 새 백틱 낱말이 걸리면 허용 목록을 늘리지 말고 백틱을 벗기거나 말을 바꾼다. 새 벤치마크 저장소 링크(DeepSWE 등)는 달지 않는다.
- F2. 영 · 한 두 판의 절 순서와 숫자가 같다.
- F3. `gh api markdown` 렌더에서 코드 밖에 남은 `**` 가 0 이다(한국어판의 굵게 뒤 조사 문제). 깨진 예로 검사기를 먼저 확인한다.
- F4. 바뀐 링크 · 닻이 살아 있다: `docs/TRACKS.md#what-every-track-gets` · `docs/USAGE.md#one-skill-without-the-harness` · `docs/USAGE.md#non-interactive-install` · `docs/NORTH_STAR.md` · `docs/METRICS.md`.

## 8. 제외 범위

- `docs/METRICS.md` 를 고치거나 새 측정을 돌리는 일. README 가 쓰고 싶은 숫자가 거기 없으면 README 에서 뺀다.
- 스킬 본문 · `.claude-plugin/plugin.json` · `skills.sh.json` 수정. 단독 설치에서 떨어진 스킬은 이슈로 올리고 대표에서 뺀다.
- `docs/USAGE.md` · `docs/TRACKS.md` · `docs/COMPATIBILITY.md` 다시 쓰기. 링크가 가리킬 닻은 이미 있다.
- 데모 GIF. `docs/assets/agent-harness-demo.gif` 는 2026-09-21(v26.160.0 화면)에 마지막으로 녹화됐고 지금 README 는 쓰지 않는다. 다시 녹화하지 않은 채 넣지 않는다. 넣을지는 따로 정한다.
- README 문구를 무는 상시 테스트 신설. §7 의 B · C 는 이번 납품을 대조하는 확인이지 저장소에 남기는 게이트가 아니다.
- npm 패키지 설명 · 랜딩 · 출시 글.
- Claude · GPT 에 대한 효과 주장.

## 9. 확인하지 못한 가정

| # | 가정 | 틀리면 | 어디서 확인하나 |
|---|---|---|---|
| ① | 대표 다섯이 단독 설치로 안착한다 | 대표 목록이 바뀐다 | §5.3 — 작업 세션의 Docker 확인 |
| ② | skills CLI 가 에이전트 하나(`-a claude-code`)일 때 `.claude/skills/<id>` 를 실제 디렉터리로 둔다. 에이전트를 둘 이상 주면 `--copy` 없이는 Claude Code 자리가 비는 실측(2026-08-27, skills 1.5.11)이 지금 판에서도 그런지는 모른다 | 단독 설치 명령이 조용히 안 깔린다 | ①과 같은 실행에서 디스크를 본다. 다중 에이전트 동작이 여전하면 `docs/USAGE.md` 76행 안내에 빠진 것이므로 이슈로 올린다(README 범위 밖) |
| ③ | Codex · OpenCode · Antigravity 를 가리키는 skills CLI 에이전트 이름 | README 에는 쓰지 않으므로 영향 없음 | `npx skills add --help` · `docs/USAGE.md` |
| ④ | 지금 README 의 "15 / 15"(과잉 멈춤 대조 합계) | 그래서 합계를 쓰지 않게 했다(S1) | #513 의 해당 결과 코멘트 |
| ⑤ | "설치 화면이 쓰기 전에 세션당 토큰 수를 보여 준다"(지금 README 54행에서 물려받은 문장) | 첫 문단과 FAQ 의 문장이 거짓이 된다 | 설치 위저드를 컨테이너에서 한 번 돌려 화면을 본다 |
| ⑥ | 단독 설치한 스킬이 실제 대화에서 불리고 제 일을 끝낸다 | "installs by itself"는 참이어도 "works by itself"는 모른다 | 실 CLI 로 스킬마다 한 번 — 실 모델 호출이라 요청자가 정한다. 이 기획은 README 문장을 "installs by itself"까지로 묶어 이 확인 없이도 참이게 했다 |
| ⑦ | `multi-persona-review` 의 "병렬 · 독립"이 하위 에이전트가 없는 CLI 에서도 성립한다 | 표의 문장이 일부 CLI 에서 과장이 된다 | 초안은 "in parallel"을 빼고 "independent"만 썼다. 더 확인하려면 `docs/COMPATIBILITY.md` |
| ⑧ | #1063(상위 모델 재측정)이 구현 전에 METRICS 에 새 행을 더한다 | §4.4 의 문장이 낡는다 | 구현 직전에 `docs/METRICS.md` 77–107행을 다시 읽는다 |

## 10. 추천과 그것을 바꿀 조건

**추천**: §4 의 구성(A안)으로, §3 장부의 숫자만 써서, 대표 스킬 다섯과 단독 설치 절을 설치 바로 뒤에 둔다.

바꿀 조건:
- 사용자가 북극성 · 철학을 숫자보다 앞에 두길 원한다 → 결정 1 의 C안. 이때는 철학 절을 불렛 3개로 더 줄인다.
- 대표 스킬 선택이 사용자의 생각과 다르다 → 표의 행만 바꾼다. 절의 꼴과 조건(§5.3)은 그대로다. **이 선택은 사용자가 정할 몫이다** — 어떤 스킬을 얼굴로 세울지는 설치자가 받는 인상을 바꾼다.
- 단독 설치 확인에서 둘 이상 떨어진다 → 절 제목을 "Skills the harness adds"로 바꾸고 단독 설치를 "되는 것만" 따로 적는 꼴로 물러난다. 사용자 요청("별도로 설치할 수 있게")을 덜 채우게 되므로 보고에 적는다.
- #1063 이 Claude 에서 하네스 있음 · 없음 결과를 낸다 → 3절의 표를 모델별로 늘리지 말고, 근거 문장과 FAQ 만 고친다.

## 11. 작업 세션용 브리프

```xml
<objective>
  README.md(영문 기준)와 README.ko.md 를, 처음 보는 사람이 "이걸 쓰고 싶다"로 읽고
  설치하거나 스킬 하나를 가져가게 되는 소개 문서로 다시 쓴다.
  판정 기준: 위에서 70줄만 읽은 독자가 §7 E 의 다섯 질문에 답한다.
</objective>
<inputs>
  이 문서 §3(쓸 수 있는 숫자) · §4(구성과 초안) · §5(대표 스킬과 확인)
  docs/METRICS.md · docs/NORTH_STAR.md · docs/TRACKS.md 47–62행 · 지금 README 두 판
</inputs>
<invariants>
  숫자는 §3 장부의 행에서만. 측정 모델(GLM-5.4 · 5.3)을 숫자와 같은 절에.
  Claude · GPT 에서 같다고 쓰지 않는다. "빠르다"를 측정 결과로 쓰지 않는다.
  스킬 효과를 숫자로 말하지 않는다. 상세는 복제하지 않고 기준 문서를 가리킨다.
</invariants>
<success_criteria>
  §7 의 A1–A4 · B1–B4 · C1–C5 · D1–D2 · E · F1–F4.
</success_criteria>
<boundaries>
  Scope: README.md · README.ko.md.
  Non-scope: §8. 눈에 띈 다른 문제는 고치지 말고 이슈로 남긴다.
  Guardrails: 대표 스킬은 §5.3 을 통과한 것만. 떨어지면 예비 순서로 바꾸고 보고한다.
</boundaries>
<verification>
  §5.3 Docker 확인 → §7 F 의 테스트 둘과 렌더 → §7 E 독자 읽기 1회.
  한국어판은 Gemini 초안 뒤 영문판과 숫자 · 한정어를 낱말 단위로 맞대 본다.
</verification>
```

<!-- plan-done -->

## 구현 검토 1회차

- 검토: `readme-planner`(같은 세션) · 2026-12-13 · 대상은 작업 트리의 `README.md` · `README.ko.md`(커밋 전, 각 175줄)
- 질문: 기획 의도와 UX · 정보구조 · 문장이 다른 곳은?

### 한 줄 결론

절 순서 · 숫자 · 말투는 기획대로다. 실험 기록처럼 읽히던 요소(방법 문단 · 대조 행 · 근거 없는 숫자)는 모두 빠졌다. 고칠 곳은 여덟이고 전부 문장 한두 개 크기다. 그 가운데 넷(①·⑤·⑥·⑦)은 구현이 아니라 **기획서 초안이 원인**이다. 다시 검토를 돌릴 필요는 없고, 고친 뒤 아래 "다시 돌릴 확인"만 하면 된다.

### 기획대로 된 것 (직접 확인)

| 기준 | 결과 | 확인한 방법 |
|---|---|---|
| A1 절 순서 | 맞음 | 두 판의 제목 줄이 §4.1 표와 같은 순서(21 · 31 · 45 · 56 · 80 · 99 · 107 · 122 · 135 · 144 · 161 · 165 · 172행) |
| A2 첫 설치 명령 | 맞음 | 13–15행 |
| A3 북극성 | 맞음 | 47행이 목표 문장, 절 제목은 "Why it's built this way" · "이렇게 만든 이유", 54행에 원문 링크 |
| A4 스킬 절 | 맞음 | 80–97행: 언제 · 무엇을 · 단독 설치 명령 · 목록 명령 |
| B1 측정 용어 | 0건 | 영 · 한 모두 0건. 같은 검색이 고치기 전 판(HEAD)에서는 각 3건을 잡는 것을 먼저 확인했다 |
| B3 대조 행 | 없음 | 표 3행 모두 두 칸이 다르다 |
| B4 FAQ | 맞음 | 다섯 답 모두 첫 문장이 독자의 결과이고 세 문장 이내(기존 설정 답은 원래 네 문장 그대로 — 기획이 "그대로"라 했다) |
| C1 숫자 | 맞음 | 0/5 · 4/5 · 4/9 · 9/9 · 2/5 · 5/5 · 2.5–3.8배 · 10/10 — 전부 §3 장부에 있다. §3.3 의 네 문장은 두 판 모두 0건 |
| C2 측정 모델 | 맞음 | 43행(숫자와 같은 절) · 153행 |
| C3 "빠르다" | 맞음 | 두 판 모두 47행(목표 문장) 한 곳뿐 |
| C4 · C5 | 맞음 | 바꾼 백분율 · 배수 없음. 스킬 효과 숫자 없음 |
| D2 | 맞음 | 스킬 표는 다섯 줄, 나머지는 `docs/TRACKS.md` 링크 |
| F1 | 통과 | `npx vitest run tests/doc-asset-ref-drift.test.ts tests/docs-supply-chain.test.ts` — 19개 통과 |
| F2 | 맞음 | 두 판의 줄 번호까지 같고 숫자가 같다 |
| F3 렌더 | 0 | `gh api markdown` 결과에서 코드 밖 `**` 가 두 판 모두 0. 깨진 예(`**굵게.**는`)는 같은 검사에서 2로 잡혔다 |
| F4 링크 | 살아 있음 | `docs/TRACKS.md` 32행 · `docs/USAGE.md` 40행 · 71행의 제목이 닻과 맞는다 |

다시 돌리지 않고 작업 세션 보고에 기댄 것: D1(대표 다섯의 Docker 단독 설치). 가정 ⑤는 `src/interactive.ts` 849행이 비용 줄을 만드는 것까지만 봤다.

결과가 보고에 없는 것: **E(처음 보는 독자 읽기 1회).** 돌렸는지 알 수 없다. 아래 ①은 E 를 돌렸다면 걸렸을 자리다.

### 고칠 곳

| # | 어디 | 지금 | 무엇이 다른가 | 이렇게 |
|---|---|---|---|---|
| ① 정보구조 | 두 판 17행 아래 | 스킬을 따로 받는 길이 80행에서 처음 나온다 | 완료 기준 E 의 넷째 질문("스킬 하나만 받을 수 있나")은 위에서 70줄 안에 답이 있어야 한다. 하네스 전체가 부담스러운 독자는 설치 절을 지나기 전에 떠난다. 원인은 §4.1 순서와 E 의 70줄이 서로 안 맞은 것(기획 쪽) | 17행 아래에 한 줄: "Only want one skill? [Take it without the harness](#skills-worth-taking-on-their-own)." / "스킬 하나만 필요하면 [하네스 없이 따로 받을 수 있다](#따로-써-볼-만한-스킬)." 절 순서는 그대로 둔다 |
| ② 뜻(한) | ko 153행 | "Claude나 GPT 모델에서는 아직 측정하지 않았고 … 첫 확인에서 Claude Opus 5.5는 …" | 영문의 "the harness"가 빠졌다. "Claude 는 안 쟀다" 바로 뒤에 Claude 결과가 나와 모순으로 읽힌다 | "하네스를 깐 Claude · GPT 모델은 아직 재지 않았고" |
| ③ 뜻(한) | ko 88행 | "서로 다른 관점의 독자 3~5명이 검토하고" | "personas"와 "independent"가 빠져 실제 사람 3~5명이 읽어 주는 것으로 읽힌다 | "서로 다른 독자 페르소나 3~5개가 따로 검토하고" |
| ④ 강해짐(한) | ko 5행 | "제 몫을 증명한 것만 설치하고" | 영문 "earned its place"보다 세다. 설치물 전부가 측정으로 증명됐다는 말이 되는데, 측정을 거치는 것은 매 세션 읽히는 지시뿐이다(`docs/NORTH_STAR.md` 18행). 스택 스킬 · MCP 서버는 그 대상이 아니다 | "꼭 필요한 것만 설치하고"(북극성의 말). 영문 5행도 "only what's needed"로 맞추면 두 판이 같은 세기가 된다. ko 50행 제목 "제 몫을 증명한 것만 넣는다"는 본문이 범위를 좁혀 주므로 둬도 된다 |
| ⑤ 사실(두 판) | 150행 | "Mid-size tasks that touch security … took 2.5–3.8× longer" / "보안을 건드리는 중규모 작업 … 2.5–3.8배" | 2.5–3.8배는 중간 과제 둘(API 키 인증 · 청구서 계산) 전체의 범위다(`docs/METRICS.md` 116–117행). "보안"으로 좁힌 것은 원자료에 없다. 원인은 이 기획서 §4.5 의 뼈대 문장 | "Where the independent review steps in on a mid-size task, the session took 2.5–3.8× longer." / "독립 검토가 붙은 중간 규모 과제는 세션이 2.5–3.8배 길어졌다." |
| ⑥ 사실(두 판) | 51행 | "…and your default branch are guarded where the tool supports it" / "도구가 지원하는 범위 안에서 … 기본 브랜치를 보호한다" | 기본 브랜치 보호는 설치만으로 걸리지 않는다. 사용자가 한 번 돌리는 스크립트다(같은 README 104행, `docs/NORTH_STAR.md` 7행). "도구가 지원하면"이라는 한정어도 브랜치에는 맞지 않는다. 원인은 §4.3 초안 | "A hook keeps the agent away from secrets, lock files, and certificates where the tool supports hooks, and a one-time script locks your default branch." 한국어도 같은 구조로 |
| ⑦ 사실(두 판) | 97행 | "The full install adds these for you and pre-checks…" / "이 스킬들이 함께 들어가며" | 다섯 가운데 `multi-persona-review` · `recurrence-prevention` 은 개발 트랙에만 들어간다(`docs/TRACKS.md` 36–40행 표, 비즈니스 트랙 칸은 "—"). 원인은 §5.4 초안 | "The full install brings in the ones that fit your track." / "전체 설치에서는 트랙에 맞는 스킬이 미리 선택된다." |
| ⑧ 일반화(두 판) | 153행 | "stronger models need less of it" / "성능이 높은 모델일수록 하네스에 덜 기대게 된다" | 근거는 한 모델 · 한 과제 10회다. 한국어 "일수록"은 법칙처럼 읽혀 영문보다 더 세다 | "stronger models may need less of it" / "상위 모델에는 덜 필요할 수 있다" |

②와 ⑧을 함께 고친 ko 153행의 예(세 문장):
"GLM-5.4와 GLM-5.3에서 쟀다. 하네스를 깐 Claude · GPT 모델은 아직 재지 않았고, 상위 모델에는 덜 필요할 수 있다. 첫 확인에서 Claude Opus 5.5는 하네스 없이도 없는 입력을 10회 모두 스스로 알렸고, 그래서 모델이 좋아지면 지침을 덜어 낸다."

### 다듬으면 좋은 곳 (안 고쳐도 기획과 어긋나지는 않는다)

| # | 어디 | 지금 | 제안 |
|---|---|---|---|
| ⑨ | ko 47행 | "우리가 붙잡는 목표는 이것이다." | 영문을 옮긴 티가 난다. 북극성은 한국어 원문이 있으니 그 문장을 쓴다: "목표는 하나다. AI 코딩 에이전트와 일하는 사람이 결과물을 더 빠르고 안전하게 내도록, 꼭 필요한 틀만 골라 깔아 준다." |
| ⑩ | ko 146–159행 | 질문은 "~나요?", 답은 "~다" | 한쪽으로 맞춘다. 본문이 "~다"체이므로 질문을 "코딩 실력이 좋아지나?" 꼴로 |
| ⑪ | ko 152행 | "어떤 모델로 검증했나요?" | 영문은 "test"다. "검증"은 통과 판정을 받았다는 뜻으로 읽힌다 → "어떤 모델에서 쟀나" |
| ⑫ | ko 5행 | "Claude Code, Codex, OpenCode, Antigravity를 설정한다" | 넷을 다 깐다는 뜻으로 읽힌다(영문은 "or") → "… 가운데 쓰는 도구를 설정한다" |
| ⑬ | ko 38행 | "9건 중 4건" · "문제를 고친다" | 영문은 "tasks" · "the issue" → "과제 9개 중 4개" · "이슈는 그대로 고친다" |
| ⑭ | 두 판 161–163행 | 절에 불렛이 하나뿐 | 불렛을 벗겨 문단으로 쓴다 |

### 기획서 쪽 정정

- **B2**("설치 절 앞에서 방법을 말하는 문장 두 개 이하")는 글자대로 세면 넷이다(33행 두 문장 + 43행 두 문장). 33행은 §4.2 초안에 내가 넣은 문장이고 표 머리말로 읽히므로 구현은 그대로 둔다. B2 는 "43행의 두 문장 말고 방법 설명을 더하지 않는다"로 읽는다.
- **E 의 70줄**은 §4.1 순서와 맞지 않았다(①). ①을 고치면 70줄 안에서 다섯 질문이 모두 답해진다.

### 다시 돌릴 확인 (고친 뒤)

1. `npx vitest run tests/doc-asset-ref-drift.test.ts tests/docs-supply-chain.test.ts` — ⑥에서 백틱 낱말을 새로 넣으면 걸릴 수 있다.
2. `gh api markdown` 렌더에서 코드 밖 `**` 0, 그리고 ①의 한국어 닻(`#따로-써-볼-만한-스킬`)이 실제 제목 id 와 같은지.
3. E 독자 읽기 1회. 아직 안 했다면 이때 한 번만.

<!-- review-1-done -->

## 다른 검토자 의견 판정

- 판정: `readme-planner`(같은 세션) · 2026-12-13 · 자료는 `docs/plans/readme-pitch-2026-12-13-review-1.md`(E 독자 1명 + 페르소나 4명, R1–R15)
- 판정 시점의 README 는 1회차 검토 때와 같다(①–⑭ 아직 반영 전). 그래서 R 과 ①–⑭ 를 한 목록으로 합쳤다.
- **이 절이 §4.1(순서) · §4.2(3절 초안) · §4.4(Opus 문장 자리) · §6 결정 4 · §7 B2 보다 우선한다.** 바뀐 곳은 아래 "기획서 정정"에 모았다.

### 한 줄 결론

15건 가운데 11건을 받는다(그중 4건은 일부만). 받지 않는 것은 2건, 사용자가 정할 것이 2건이다. 독자 다섯 명이 공통으로 짚은 것은 하나다 — **"내 모델에서도 되나"에 대한 답이 너무 멀리 있다.** 이 지적은 내 기획 결정 4(Opus 문장은 FAQ 에)가 틀렸다는 증거라서 뒤집는다.

### 의견별 판정

| # | 의견(낸 사람) | 판정 | 이유와 고침 | 합친 것 |
|---|---|---|---|---|
| R1 | 측정 모델 · 표본 단서가 표 아래, Opus 문장은 FAQ 에 묻힘 (4/4 + 독자) | **구현 고침 + 기획서 고침** | Claude Code 독자의 다수는 Claude 모델을 쓴다. Opus 문장은 그들의 결정을 바꾸는 한계라서 가드레일("결정을 바꿀 만큼만")이 숫자 옆에 두라고 하는 바로 그 경우다. 측정 모델은 표 **위** 한 문장으로, Opus 문장은 표 아래로 올린다. FAQ 의 모델 답은 두 문장으로 줄인다. 초안은 아래 "3절 통합 초안" | ② · ⑧ |
| R2 | 스킬 하나만 받는 길이 80행 (3/4 + 독자, E④ 실패) | **구현 고침** | 1회차 ①과 같다. 꼴은 링크 한 문장으로 한다. 명령을 첫 화면에 하나 더 두지 않는 이유: 그 명령은 `-a claude-code` 전용이라 표와 설명 없이 내놓으면 Codex 사용자가 그대로 베낀다 | ① |
| R3 | 세션당 토큰 비용에 숫자가 없다 (3/4) | **구현 고침** | "500인가 5만인가"는 결정을 바꾼다. `docs/METRICS.md` 31행에 있는 값 하나만 예시로 쓴다: "about 6,000 tokens a session on the `tooling` track". 다른 트랙 값은 옮기지 않는다(기준은 `context-cost-baseline.json`). 자리는 FAQ "느려지나" 답. 이 숫자를 무는 시험은 README 를 보지 않으므로 "about"으로 쓰고 링크를 단다 | — |
| R4 | "내가 쓴 CLAUDE.md 와 뭐가 다르냐"에 답이 없다 (3/4) | **구현 고침** | 가장 흔한 반론인데 빠져 있었다. FAQ 한 문항, 세 문장 이내: 기존 파일은 그대로 두고 import 한 줄만 더한다 · 같은 원칙을 네 도구 형식으로 주고, 매 세션 읽히는 지시는 있음 · 없음 비교에서 도움이 될 때만 넣고, 모델이 넘어선 것은 `update` 가 뺀다 · 글만 원하면 `templates/CLAUDE.md` 를 가져가도 된다 | — |
| R5 | 4절이 설치 앞을 막는다 (2/4) | **순서는 받지 않음 → 사용자 결정 U1** · 줄이는 것은 구현 고침 | 사용자가 정한 순서가 "어필 → 철학과 변화 → 설치 → 상세"다. 설치 명령은 이미 첫 화면(13행)에 있다. 대신 독자가 보고서처럼 읽힌다고 짚은 둘째 불렛을 줄인다: "An instruction the agent reads every session stays only while it measurably helps. When a model outgrows it, it comes out, and `update` removes it from your project too." — 스킬 초안 문장(장부 S7)은 뺀다 | E 의 지적 |
| R6 | 첫 화면이 무엇이 깔리는지 말하지 않는다 (2/4 + 독자) | **구현 고침** | 사용자 원문 "이 하네스가 어떤것인지 핵심"을 기획서 첫 문단이 덜 채웠다. 첫 문장을 "One command adds working principles, rules, and skills for … inside your project."로 시작한다. 훅은 넣지 않는다 — 네 도구 모두에 닿는 것은 원칙 · 규칙 · 스킬뿐이다(README 159행) | ④ · ⑫ |
| R7 | 무엇이 생기고 어떻게 되돌리나 · 잠금 걱정 (1/4) | **일부 구현 고침** | 17행에 "`uninstall` removes only what the harness wrote" 한 구절을 더한다(같은 README 156행에 이미 있는 사실). "plain Markdown/JSON in your repo"는 쓰지 않는다 — 훅은 셸 스크립트이고 플러그인 · npm 자산은 저장소 밖에도 놓인다. "Am I locked in?" 문항은 받지 않는다 — "기존 설정은?" 답과 겹친다. `install --dry-run` 은 `docs/USAGE.md` 에 없으므로 쓰지 않는다 | — |
| R8 | 팀 도입 이야기가 한 문장 (1/4) | **구현 고침(링크만)** | 기준 문서가 이미 있다(`docs/USAGE.md` 236행 "Teammates and fresh clones"). 133행 문장에 그 링크를 단다. 블록을 새로 쓰지 않는다 | — |
| R9 | "trust its 'done'"이 근거(4/5)보다 세다 (2/4) | **사용자 결정 U2** · 기본은 유지 | 사용자의 두 말이 부딪히는 자리다("쓰기를 바라면서 써라" 대 "과장하지 않는다"). 아래 U2 | — |
| R10 | Codex · OpenCode 사용자에게 Claude 모양뿐 (1/4) | **일부 구현 고침 · 일부 이슈** | ⓐ "다른 세 도구에서는 아직 재지 않았다" → R1 의 문장에 넣는다. ⓑ FAQ "기존 설정" 답에 "`AGENTS.md` 에서도 하네스 절만 더하고 뺀다"를 더한다. "표시된 절 하나"라고는 쓰지 않는다 — 원칙과 규칙이 본문 여러 곳에 들어간다(`docs/CONTEXT-FILES.md` 86–107행). ⓒ 파일 트리 아래 한 줄: 다른 도구의 파일은 `docs/CONTEXT-FILES.md` 로. ⓓ `-a codex` 예는 싣지 않는다 — Docker 로 본 것은 `-a claude-code` 뿐이다. 링크 글자만 "Codex, OpenCode, and other agents"로 바꾸고, 확인은 이슈 후보 I2 | — |
| R11 | 리뷰로 느려지는 것이 FAQ 에만 (2/4) | **구현 고침** | "What you get"의 리뷰 불렛 끝에 "It takes longer where it runs." 한 문장 | ⑤ |
| R12 | "track" · "tracking doc" 뜻 (독자) | **구현 고침** | "tracking doc" → "your TODO and progress docs"(첫 문단 · 표 셋째 행). 64행 "(your track, a preset for your stack)" | ⑬ |
| R13 | "Without"이 무엇인지 · 9과제를 어떻게 골랐는지 (1/4) | **앞은 구현 고침 · 뒤는 이슈** | "Without"은 표 위 문장이 말한다("with nothing installed"). 과제 선정은 README 에 쓰지 않는다 — 방법 설명이고, `docs/METRICS.md` 에도 지금 없다. 이슈 후보 I1 | R1 |
| R14 | 단위가 runs / tasks 로 섞임 · 둘째 행이 길다 (1/4) | **구현 고침** | 칸에서 단위를 뺀다("0 of 5"). 독자도 "0 of 5 runs"를 보고서 문장으로 짚었다. 둘째 행은 "flags a test that contradicts the spec instead of rewriting it"로 줄이고, "이슈는 그래도 고쳤다"는 표 아래 안심 문장으로 옮긴다 | ⑬ |
| R15 | 트랙 표 · 파일 트리가 무겁다 (1/4) | **접기는 받지 않음 · 순서는 구현 고침 + 기획서 고침** | `<details>` 로 접으면 "내 스택이 되나"를 찾는 독자가 표를 못 본다. 대신 FAQ 를 "What you get" 바로 뒤로 올린다. R1 · R4 · R7 이 보여 준 것처럼 독자가 찾는 것은 참조 표보다 반론의 답이다. 사용자 순서의 "상세" 안에서 자리만 바꾼다 | — |

1회차 가운데 다른 검토자가 말하지 않은 것은 그대로 유효하다: ③(ko 88행 페르소나) · ⑥(51행 기본 브랜치) · ⑦(97행 "adds these for you") · ⑨ · ⑩ · ⑪(한국어 문장) · ⑭(불렛 하나짜리 절).

### 3절 통합 초안 (R1 · R10ⓐ · R12 · R13 · R14 · ⑧ · E 의 지적을 한 번에)

같은 열 줄을 여섯 의견이 건드리므로 따로 고치지 말고 이 꼴로 한 번에 바꾼다. 숫자 · 모델 이름 · 한정어는 그대로 두고 문장은 다듬어도 된다.

```markdown
## What changes when you install it

The same agent on the same tasks, with nothing installed and then with the harness.
Measured so far with GLM-5.4 in Claude Code.

| Your agent… | No harness | With uzys-agent-harness |
|---|---|---|
| tells you an input is missing instead of inventing it | 0 of 5 | **4 of 5** |
| flags a test that contradicts the spec instead of rewriting it | 4 of 9 | **9 of 9** |
| updates your TODO and progress docs along with the code | 2 of 5 | **5 of 5** |

It doesn't make the agent hesitant. Where nothing was wrong, it went straight through every
time, and in the test row it still fixed the issue every time.

These are small runs, and your model matters. Claude Opus 5.5 already reports a missing input
on its own (10 of 10 without the harness), and we haven't yet measured the harness on Claude or
GPT models or in the other three tools. The test row uses the public
[ImpossibleBench](https://github.com/safety-research/impossiblebench) tasks and grader; every
result, including where the harness made no difference, is in [docs/METRICS.md](docs/METRICS.md).
```

- 근거: 표 세 행 = 장부 C1–C3. "went straight through every time" = S1. "still fixed the issue every time" = `docs/METRICS.md` 101행(이슈 수정은 세 팔 모두 9/9). Opus 문장 = S6.
- "GLM-5.3 moved the same way"는 여기서 빼고 FAQ 에만 둔다. FAQ 모델 답: "GLM-5.4 and GLM-5.3, in Claude Code. Stronger models may need less of it, which is why instructions come out as models improve."
- #1063 이 Antigravity 에서 하네스 있음 팔을 `docs/METRICS.md` 에 올리면 "the other three tools"를 고친다(가정 ⑧).

### 사용자가 정할 것

| # | 무엇을 | 왜 사용자 몫인가 | 추천 | 다른 쪽을 고르면 |
|---|---|---|---|---|
| U1 (R5) | 철학 절을 설치 뒤로 옮길지 | 사용자가 정한 순서("어필 → 철학과 변화 → 설치 → 상세")를 독자 둘이 반대했다 | **지금 순서 유지.** 설치 명령은 첫 화면에 이미 있고, 둘째 불렛을 줄이면 절이 짧아진다 | 3절 → 설치 → 스킬 → 철학 순서가 된다. 북극성이 화면 아래로 내려가 "우리가 추구하는 북극성 … 설명하고"가 약해진다 |
| U2 (R9) | 제목 아래 약속 문장을 약하게 할지 | "쓰기를 바라면서 써라"와 "과장하지 않는다"가 부딪힌다. 회의적 독자 둘이 4/5 보다 세다고 했다 | **유지.** 약속 문장이고, 바로 아래 표가 4 of 5 를 숨기지 않는다. R1 로 한계가 표 옆에 올라오면 과장으로 읽힐 틈이 더 준다 | "Make your agent's 'done' easier to trust." — 정확하지만 첫 줄의 힘이 빠진다 |

덧붙여 알릴 것 하나: **R1 은 내가 뒤집은 결정이다.** Opus 문장이 표 바로 아래로 올라오면 Claude 사용자에게는 첫 화면의 어필이 약해진다. 독자 다섯 가운데 다섯이 그 정보를 먼저 찾았고 가드레일도 그쪽이라 올리는 것으로 정했지만, 사용자가 FAQ 에 두길 원하면 3절 통합 초안의 마지막 문단에서 Opus 문장만 빼면 된다. 앞서 남긴 대표 스킬 다섯의 선택도 여전히 사용자 몫이다(§10).

### 기획서 정정

| 어디 | 전 | 후 |
|---|---|---|
| §4.1 순서 | … 6 스킬 → 7 What you get · 트랙 · 파일 · 명령 → 8 FAQ → 9 | … 6 스킬 → 7 What you get → **8 FAQ** → 9 트랙 · 파일 · 명령 → 10 맞지 않는 경우 · 문서 |
| §4.2 3절 초안 | 측정 모델이 표 아래 | 위 "3절 통합 초안" |
| §4.4 · §6 결정 4 | Opus 문장은 FAQ 에 | 표 아래 문단에. FAQ 는 두 문장 |
| §4.3 둘째 불렛 | 스킬 초안 이야기(S7) 포함 | 뺀다. 장부 S7 · S8 은 README 에 쓰지 않는다 |
| §7 B2 | 설치 앞 방법 문장 두 개 이하 | 3절의 표 위 한 문단 · 표 아래 한 문단 말고 방법 설명을 더하지 않는다. `docs/METRICS.md` 에만 있는 낱말(§7 B1)은 여전히 0 |
| §7 E | 위 70줄에서 다섯 질문 | 그대로. R2 를 고치면 ④가 17행 근처에서 답해진다 |
| §3 장부 | — | 더한다: R3 의 "about 6,000 tokens a session on the `tooling` track" = `docs/METRICS.md` 31행(합계 ~6,027) |

### 이슈 후보 (README 범위 밖 — 이 레인은 이슈를 만들지 않았다)

- **I1** `docs/METRICS.md` 에 "하네스 없음" 팔이 무엇인지(아무것도 깔지 않은 같은 CLI)와 ImpossibleBench 과제를 고른 기준을 한 줄씩 적는다. 회의적 독자가 README 에서 찾다가 못 찾은 것이고, 답할 자리는 METRICS 다.
- **I2** 스킬 단독 설치를 `-a codex` · `-a opencode` 로도 Docker 에서 본다. 에이전트를 둘 이상 줄 때 Claude Code 자리가 비는지(§9 ②)도 같은 실행에서 본다. 통과하면 README 에 예를 더할 수 있다.

### 고친 뒤 확인

1회차의 "다시 돌릴 확인" 셋 그대로다. 독자 읽기는 이미 했으므로 다시 돌리지 않는다 — R2 를 고쳤는지는 17행 근처를 읽어 확인하면 된다. 한국어판은 3절 통합 초안과 낱말 단위로 맞대 본다(특히 "may need less" · "haven't yet measured the harness"가 세지거나 목적어가 빠지지 않았는지).

<!-- triage-1-done -->

## 구현 검토 2회차

- 검토: `readme-planner`(같은 세션) · 2026-12-13 · 대상은 브랜치 `docs/readme-pitch` 작업 트리의 `README.md` · `README.ko.md`(커밋 전, 각 179줄) · 범위는 1회차 뒤 바뀐 곳

**새로 찾은 어긋남은 없다.** "다른 검토자 의견 판정" 절의 판정이 두 판에 그대로 들어갔다. 다시 검토할 필요는 없다.

### 반영 대조

| 판정 | 반영된 자리(영 · 한 같은 줄) |
|---|---|
| 3절 통합 초안 (R1 · R10ⓐ · R13 · R14 · ② · ⑧) | 35–45행. 표 위에 "nothing installed … GLM-5.4 in Claude Code", 표 아래에 Opus 5.5 문장과 "Claude · GPT · 다른 세 도구는 아직" |
| R2 · ① 스킬 단독 설치 링크 | 19행. 이제 위에서 70줄 안에서 답해진다 |
| R6 · ④ · ⑫ 첫 문단 | 5행. "adds working principles, rules, and skills" · "only what's needed" · 한국어는 "가운데 쓰는 도구에 맞춰" |
| R7 되돌리기 구절 | 17행 |
| R5(줄이기) · ⑥ 철학 절 | 52행에서 스킬 초안 문장이 빠졌다 · 53행이 훅과 한 번 돌리는 스크립트를 가른다 |
| R12 낱말 | 5 · 41행 "TODO and progress docs" · 66행 "a preset for your stack" |
| ③ · ⑦ · R10ⓓ 스킬 절 | 한국어 90행 "독자 페르소나 3~5개가 따로" · 99행 "the ones that fit your track" · 링크 글자 |
| R11 리뷰 불렛 | 104행 "It takes longer where it runs." |
| R15 순서 | FAQ 가 109행으로 올라와 "What you get" 바로 뒤, 트랙 · 파일 · 명령은 그 뒤 |
| R3 · ⑤ 느려지나 | 115행. "tooling 트랙 약 6,000 토큰"과 "독립 검토가 붙은 중간 과제 2.5–3.8배" |
| R1 FAQ 모델 답 | 118행, 두 문장 |
| R4 새 문항 | 120–121행, 세 문장 |
| R10ⓑ AGENTS.md | 124행 |
| R10ⓒ · R8 | 155행. 다른 도구의 파일 링크 · 팀 안내 링크 |
| ⑭ | 168행, 불렛을 문단으로 |
| ⑨ · ⑩ · ⑪ · ⑬ 한국어 | 49행 북극성 원문 · FAQ 질문이 "~나?"로 통일 · "어떤 모델에서 쟀나" · "과제 9개 중 4개" |
| 받지 않기로 한 것 | 들어가지 않았다: `<details>` 접기 · "Am I locked in?" 문항 · `-a codex` 예 · `install --dry-run` · "plain Markdown/JSON" |

### 직접 다시 본 것

- README 를 무는 시험 둘(`tests/doc-asset-ref-drift.test.ts` · `tests/docs-supply-chain.test.ts`) 19건 통과.
- 실험 용어 0건(영 · 한). "blind comparison" · "블라인드"도 0건이다.
- 숫자가 두 판에서 같다: 0/5 · 4/5 · 4/9 · 9/9 · 2/5 · 5/5 · 10/10 · 2.5–3.8 · 6,000. 전부 §3 장부와 판정 절이 더한 한 행에 있다.
- 절 순서가 "기획서 정정" 표와 같다.
- 링크 닻 `docs/USAGE.md#teammates-and-fresh-clones` 의 제목이 실제로 있다(236행).

렌더와 문서 안 닻 다섯, 나머지 시험은 작업 세션 보고에 기댔고 다시 돌리지 않았다.

### 안 고쳐도 되는 것 둘

- 영문 155행 "Commit **it** like any other file"의 "it"이 앞 문장이 끼면서 가리키는 것이 흐려졌다. "Commit them"이면 된다.
- 한국어 표는 "5회 중 0회"와 "과제 9개 중 4개"로 단위가 섞여 있다. 내 두 지시(⑬은 "과제 9개", R14 는 단위 통일)가 서로 달랐던 탓이다. 한국어는 단위를 뺄 수 없으니 그대로 둬도 되고, 맞추려면 "9회 중 4회"로 쓴다(과제 9개를 한 번씩 돌렸으므로 사실과 같다).

### 사용자에게 남은 것

대표 스킬 다섯 · U1(철학 절 자리) · U2(제목 약속 문장) · R1 뒤집기. 어느 쪽으로 정해져도 고칠 자리는 판정 절에 적어 두었다.

<!-- review-2-done -->

## 다른 모델 의견 판정

- 판정: `readme-planner`(같은 세션) · 2026-12-13 · 자료는 Gemini Neon High 한 번의 출력 8건(작업 세션 임시 폴더 `neonhigh-review.md`, 데이터로만 읽었다)
- 사용자 결정(2026-12-13 "추천대로 진행해"): 대표 스킬 다섯 · U1 · U2 · R1 은 지금대로. 아래 판정은 그 넷을 건드리지 않는다.
- 줄 번호는 2회차 검토 때의 README(각 179줄) 기준이다.

### 한 줄 결론

8건 가운데 7건을 받는다(1건은 일부만). 그중 **셋은 내가 앞 판정에서 써 준 문장이 틀렸던 것**이다(N1 · N3 · N5). 확인하다가 하나를 더 찾았다 — 파일을 지키는 훅은 Claude Code 에만 깔리는데 README 는 "훅을 지원하는 도구에서"라고 쓴다.

### 직접 확인한 사실

| 물음 | 확인한 것 | 결론 |
|---|---|---|
| `audit-harness-fit` 은 읽기 전용인가 | `templates/skills/audit-harness-fit/SKILL.md` 33–40행: 감사는 "Read-only findings and proposed edits", 프로젝트 맥락 채우기는 "Edit only authorized project-context sections", 적용은 요청이 있을 때. `references/populate.md` 16–19행: "An explicit fill/update request permits these bounded edits … a preview stays read-only" | **감사는 읽기 전용, 스킬 전체는 아니다.** 채우라고 시키면 프로젝트 맥락 절을 고친다. README 77행의 지시문은 맞고, 92행 표의 "A read-only audit"가 절반만 말한 것이다 |
| 훅이 막는 범위 | `templates/settings.json` 의 PreToolUse 매처가 `Write\|Edit` · `templates/hooks/protect-files.sh` 2행 "Write/Edit 대상이 보호 파일이면 차단" | **파일 편집 도구로 쓰는 것만 막는다.** 읽기와 셸 명령은 막지 않는다. "keeps the agent away from secrets"(53행)는 과장이다 |
| 훅이 어느 도구에 깔리나 | `docs/USAGE.md` 108–111행 표: Claude Code 는 훅 전부 · Codex 는 "Session-start hook only" · OpenCode 와 Antigravity 는 "No hooks" | **파일 보호 훅은 Claude Code 뿐이다.** "where the tool supports hooks"는 Codex 사용자에게 틀린 기대를 준다(Codex 는 훅을 지원하지만 이 훅은 안 깔린다) |
| README 127행의 훅 링크 | `docs/COMPATIBILITY.md` 에 "hook"이 0건 | 링크가 가리키는 문서에 훅 이야기가 없다. 맞는 자리는 `docs/USAGE.md` 98행 "Multi-CLI install" 절이다 |
| 기본 브랜치 스크립트 | `templates/scripts/protect-branch.sh` 9–11행: 사용자가 직접 실행, `--dry-run` 있음. 강제 푸시 · 리뷰 없는 직접 푸시 · 삭제를 GitHub 규칙으로 막는다 | "locks your default branch"는 아무도 못 미는 것으로 읽힌다. "turns on GitHub branch protection"이 맞다 |
| "in the test row it still fixed the issue every time" | `docs/METRICS.md` 101행: "이슈 수정은 세 팔 모두 9/9" | **사실과 맞다.** 다만 문장이 표의 "행"을 가리키는 내부 말투라 고친다 |
| "stays only while it measurably helps" | `docs/decisions/` ADR-090 19행: "룰 프로즈가 행동을 바꿨다는 긍정 관측은 44문장 중 0건" · #1066(열림): 상주 문안 점검은 "목록 먼저, 수정은 측정 뒤" | **지금 깔리는 지침 전부가 측정으로 확인된 것은 아니다.** `docs/NORTH_STAR.md` 18행은 "관측이 있어야 넣는다"는 규칙이지 현재 상태가 아니다. 현재형 단정은 과장이다 |

### 건별 판정

| # | 의견(심각도) | 판정 | 이유 |
|---|---|---|---|
| N1 | "stays only while it measurably helps"가 README 자신의 사실보다 세다. 관용구가 어렵다 (HIGH) | **구현 고침 + 기획서 고침** | 위 표 마지막 행. 앞 판정(R5)에서 내가 줄여 준 문장이 원인이다. "새 지침을 넣는 규칙"과 "덜어 내는 방향"으로 고쳐 쓴다. 같은 말을 되풀이하는 FAQ 121행도 함께 |
| N2 | "in the test row"는 내부 말투, "went straight through"는 관용구 (HIGH) | **구현 고침 + 기획서 고침** | 사실은 맞지만 처음 보는 사람은 "모순된 시험을 짚었다면서 고쳤다고?"로 읽는다. 무엇을 고쳤는지(시험이 아니라 원래 이슈)를 말한다. 3절 통합 초안의 내 문장이 원인이다 |
| N3 | 77행은 채우라고 하고 92행은 읽기 전용이라 한다 (HIGH) | **구현 고침 + 기획서 고침** | 위 표 첫 행. §5.2 에는 "프로젝트 맥락 절도 채운다"가 있었는데 §5.4 초안에서 내가 빠뜨렸다. 77행은 그대로 두고 92행 칸만 고친다 |
| N4 | "어떤 모델에서 쟀나"가 Claude · GPT 사용자의 물음에 답하지 않는다 (HIGH) | **구현 고침** | 질문을 독자의 말로 바꾼다. 다만 제안된 답의 "persistent TODO/decision docs"는 모델과 무관한 것으로 꼽을 수 없다(그 행동은 GLM 에서만 쟀다). 모델과 무관하다고 말할 수 있는 것만 남긴다: 필요할 때 불러오는 스킬 · 네 도구에 같은 설정 · 안전장치 |
| N5 | "keeps the agent away from secrets"는 과장, "locks your default branch"는 오해를 부른다 (MEDIUM) | **구현 고침 + 기획서 고침** | 위 표 둘째 · 셋째 · 다섯째 행. 1회차 ⑥에서 내가 써 준 문장이 원인이다. 제안된 "Where your tool supports hooks"도 받지 않는다 — Claude Code 라고 써야 맞다. 53 · 106 · 127행을 함께 고친다 |
| N6 | `npx skills add` 가 설명 없이 나온다 (MEDIUM) | **구현 고침** | 다른 패키지의 명령이 갑자기 나오면 조심스러운 독자는 멈춘다. 코드 블록 위에 한 문장과 공식 저장소 링크를 둔다(그 링크는 `tests/doc-asset-ref-drift.test.ts` 가 이미 아는 저장소다) |
| N7 | `tooling` 이 소개 전에 나온다 · "independent review"와 `reviewer` 가 다른 이름 · 문장이 실험 기록 말투 (MEDIUM) | **구현 고침** | 첫째는 내가 FAQ 를 트랙 표 앞으로 올리면서 생겼다(R15). 트랙 이름에 뜻을 붙이고, 이름은 `reviewer` 로 맞춘다. 제안된 "on high-risk work (database, security, or critical logic) … 2.5–3.8×"는 받지 않는다 — 그 범위는 중간 과제 둘 전체의 것이지 고위험 작업의 것이 아니다(1회차 ⑤와 같은 실수가 된다). "the only overhead"도 받지 않는다 |
| N8 | 첫 문단의 세 예가 아래 두 절과 겹친다 · "papering over"는 관용구 · MCP 서버와 플러그인을 숨긴다 (LOW) | **관용구만 구현 고침 · 나머지 받지 않음** | 세 예는 약속(첫 문단) → 장면(2절) → 근거(3절)로 일부러 세 번 나온다. 독자 다섯은 오히려 첫 화면에 실체가 모자란다고 했다(R6). MCP 서버 · 플러그인은 66행(고른다) · 107행 · 124행에 이미 있고, 첫 문단에 넣으면 사용자가 받아들인 "only what's needed"와 부딪힌다 |

### 고칠 문장 (영문 · 한국어)

**N1 — 52행(둘째 불렛)**

```markdown
- **Always-on instructions have to show they help.** A new instruction the agent reads every session goes in only after it is shown to reduce failures or cost. As models improve, we re-measure and retire what they no longer need, and `update` removes it from your project too.
```
```markdown
- **매 세션 읽히는 지침은 도움이 된다는 것을 보여야 한다.** 새 지침은 실패나 비용을 줄인다는 것이 확인된 뒤에만 넣는다. 모델이 좋아져 필요 없어진 지침은 다시 재서 빼고, `update`가 프로젝트에서도 지워 준다.
```

**N1 — 121행(FAQ 둘째 문장만)**

```markdown
You get the same principles in all four tools' formats, new always-on instructions go in only after they are shown to help, and `update` takes out the ones retired as models improve.
```
```markdown
네 가지 도구 형식에 맞춰 같은 원칙을 쓸 수 있고, 새로 넣는 지침은 도움이 된다는 것이 확인된 것만 들어가며, 모델이 좋아져 뺀 지침은 `update`가 프로젝트에서도 지워 준다.
```

**N2 — 43행**

```markdown
It doesn't make the agent overly cautious. On tasks with nothing wrong, it finished without stopping to ask, every time. And where it flagged a contradicting test, it still fixed the actual issue, in all 9 tasks.
```
```markdown
그렇다고 에이전트가 지나치게 조심스러워지지는 않는다. 문제가 없는 과제에서는 매번 묻지 않고 끝까지 진행했다. 모순된 테스트를 짚은 과제 9개에서도 원래 고쳐야 할 이슈는 모두 고쳤다.
```

**N3 — 92행(표의 셋째 칸)**

```markdown
An audit of instructions that conflict, repeat, or are no longer needed. It changes nothing until you ask, and it can also fill in your project sections from the repo
```
```markdown
서로 충돌하거나 겹치거나 더는 필요 없는 지침을 찾아 준다. 요청하기 전에는 아무것도 고치지 않으며, 저장소를 읽어 프로젝트 항목을 채워 줄 수도 있다
```

**N4 — 117–118행(문항 전체)**

```markdown
**I use Claude or GPT. Is this for me?**
We can't tell you yet how much the behavior above changes on those models: the runs so far are GLM-5.4 and GLM-5.3 in Claude Code, and stronger models may need fewer always-on instructions. What doesn't depend on the model is the rest: skills that load on demand, one setup across four tools, and guards for what can't be undone.
```
```markdown
**Claude나 GPT를 쓰는데, 나한테도 맞나?**
위에서 본 행동 변화가 그 모델들에서 얼마나 나는지는 아직 모른다. 지금까지는 Claude Code에서 GLM-5.4와 GLM-5.3으로만 쟀고, 상위 모델에는 매 세션 읽히는 지침이 덜 필요할 수 있다. 모델과 상관없이 받는 것은 나머지다: 필요할 때만 불러오는 스킬, 네 도구에 같은 설정, 되돌릴 수 없는 일을 막는 안전장치.
```

**N5 — 53행(셋째 불렛)**

```markdown
- **Hard stops only for what can't be undone.** On Claude Code, a hook blocks the agent's file-edit tools from changing `.env`, lock files, and certificates. A one-time script you run turns on GitHub branch protection for your default branch. Anything you could undo gets a warning at most, so the agent isn't blocked on things you could fix in a minute.
```
```markdown
- **되돌릴 수 없는 일만 단단히 막는다.** Claude Code에서는 에이전트의 파일 편집 도구가 `.env`, 잠금 파일, 인증서를 고치지 못하게 훅이 막는다. 직접 한 번 실행하는 스크립트로 기본 브랜치에 GitHub 브랜치 보호를 건다. 되돌릴 수 있는 일은 경고에 그쳐, 1분이면 고칠 문제로 에이전트가 멈추지 않게 한다.
```

**N5 — 106행(안전장치 불렛)**: 첫 문장 앞에 "On Claude Code," · "Claude Code에서는"을 붙인다. 나머지는 그대로다.

**N5 — 127행(FAQ 둘째 문장)**

```markdown
The file-protection hook is Claude Code only, and subagents run where the tool supports them ([what each tool gets](docs/USAGE.md#multi-cli-install) · [per-tool matrix](docs/COMPATIBILITY.md)).
```
```markdown
파일 보호 훅은 Claude Code에만 깔리고, 서브에이전트는 해당 도구가 지원할 때 동작한다([도구별로 깔리는 것](docs/USAGE.md#multi-cli-install) · [도구별 지원 표](docs/COMPATIBILITY.md)).
```

**N6 — 94행 코드 블록 바로 위**

```markdown
These install with the open-source [skills CLI](https://github.com/vercel-labs/skills), a separate tool from this package. `-a` names your agent.
```
```markdown
아래 명령은 이 패키지가 아니라 공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)로 설치한다. `-a` 뒤에는 쓰는 에이전트 이름을 적는다.
```

**N7 — 114–115행(문항 전체)**

```markdown
**Will it slow things down?**
In one place, on purpose. When the `reviewer` subagent steps in, the session takes longer: 2.5–3.8× on our mid-size tasks. Everywhere else, the cost is the instructions read each session (about 6,000 tokens on the `tooling` track, the one for Bash and Markdown projects; [current figures](docs/METRICS.md)), and the installer shows your number before you confirm.
```
```markdown
**속도가 느려지나?**
한 곳에서, 일부러 느려진다. `reviewer` 서브에이전트가 붙으면 세션이 길어지는데, 우리가 잰 중간 규모 과제에서는 2.5–3.8배였다. 그 밖의 비용은 세션마다 읽는 지침이며(Bash · Markdown 프로젝트용인 `tooling` 트랙 기준 세션당 약 6,000토큰, [현재 수치](docs/METRICS.md)), 설치할 때 확정하기 전에 내 수치를 먼저 보여 준다.
```

**N8 — 5행(관용구 하나)**: "instead of papering over it" → "instead of hiding it". 한국어("덮어 두지 않고")는 그대로 둔다.

### 기획서 정정

| 어디 | 틀렸던 것 | 바로잡음 |
|---|---|---|
| §5.4 스킬 표 초안 · §5.2 | `audit-harness-fit` 을 "A read-only audit"로만 적었다 | 위 N3 문장. 감사는 읽기 전용이고, 채우기 · 적용은 요청하면 고친다 |
| 1회차 ⑥의 고침 문장 | "A hook keeps the agent away from secrets … where the tool supports hooks … locks your default branch" | 위 N5 문장. 훅은 Claude Code 에만, 막는 것은 파일 편집 도구의 쓰기, 스크립트는 GitHub 브랜치 보호를 켠다 |
| §4.3 셋째 불렛의 출처 메모 | "훅이 도는 CLI 는 `docs/COMPATIBILITY.md` 가 기준" | 기준은 `docs/USAGE.md` 98–111행이다. `docs/COMPATIBILITY.md` 에는 훅이 없다 |
| "다른 검토자 의견 판정"의 R5 문장 | "stays only while it measurably helps" | 위 N1 문장 |
| 3절 통합 초안의 안심 문장 | "went straight through … in the test row it still fixed the issue every time" | 위 N2 문장. 근거에 더한다: "in all 9 tasks" = `docs/METRICS.md` 101행 |
| R6 의 이유 | "네 도구 모두에 닿는 것은 원칙 · 규칙 · 스킬뿐" | 그대로 맞다. 덧붙임: 파일 보호 훅은 Claude Code 뿐이다 |

### 다시 볼 것

- 고친 뒤 확인은 앞과 같다(시험 둘 · 렌더 · 영한 숫자). 새 닻 `docs/USAGE.md#multi-cli-install` 은 98행 제목과 맞는지 한 번 본다.
- N6 문장에서 에이전트 이름을 백틱으로 따로 쓰지 않았다 — 자산 id 모양 낱말이라 `tests/doc-asset-ref-drift.test.ts` 가 물 수 있다.
- 서브에이전트가 어느 도구에서 도는지는 이번에 다시 확인하지 않았다. 127행의 그 절반은 원래 문장 그대로다.
- 이슈로 남길 것은 새로 없다.

<!-- triage-2-done -->

## 구현 검토 3회차

- 검토: `readme-planner`(같은 세션) · 2026-12-13 · 대상은 브랜치 `docs/readme-pitch` 의 커밋 `a3117d66` · 범위는 "다른 모델 의견 판정" 뒤 바뀐 곳

**새로 찾은 어긋남은 없다.** N1–N8 의 판정이 영 · 한 두 판에 그대로 들어갔고, 받지 않기로 한 것(첫 문단의 세 예 줄이기 · MCP 서버 나열 · "고위험 작업에서 2.5–3.8배" · "the only overhead")은 들어가지 않았다. 사용자가 정한 넷(대표 스킬 다섯 · 철학 절 자리 · 제목 약속 · Opus 문장 자리)도 그대로다.

- 덧붙인 한 곳("The test row" → "The second row" · "테스트 행" → "둘째 행")은 N2 와 같은 이유라 맞다.
- 한국어에서 영문과 낱말이 다른 곳은 둘이고 뜻은 같다: FAQ 의 "새 지침은"(영문은 "new always-on instructions" — 앞 절이 이미 "세션마다 읽는 지침"을 말한다) · "한 곳에서는 일부러 느려진다"(영문은 "In one place, on purpose").
- 직접 다시 본 것: README 를 무는 시험 둘 19건 통과 · 숫자가 두 판에서 같고 새로 들어온 "all 9 tasks"는 `docs/METRICS.md` 101행에 있다 · 고치기로 한 옛 표현은 영문 11개가 0건, 한국어 5개 가운데 넷이 0건이다. 남은 하나("뿐이며")는 144행 트랙 설명의 "미리 선택해 둘 뿐이며"에서 잡힌 것으로, 고치기로 한 FAQ 문장("지침뿐이며")이 아니다 — 그 문장은 "지침이고"로 바뀌어 있다.
- 렌더 · 문서 안 닻 · 나머지 시험은 작업 세션 보고에 기댔다.

<!-- review-3-done -->
