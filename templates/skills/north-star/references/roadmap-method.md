# Roadmap — 절차 · 작업 분류 · 우선순위

> 북극성 문서에는 로드맵 · 게이트 · 완료 조건을 넣지 않는다. 사용자가 로드맵이나 우선순위를 원할 때 앞부분의 절차를 쓰고,
> 결과는 로드맵 · 계획 문서에 둔다. 뒷부분은 각 단계의 근거와 워크드 예제다.

## Roadmap Workflow — 방향에서 백로그로

방향이 정해진 뒤 "그래서 다음에 뭘 하나"를 답하는 6단계. 각 단계의 근거 방법론과 계산 예시는
이 문서 뒷부분(Why these steps · Worked example)에 있다. 지표 설계 자체는 `metrics.md`.

1. **READ** — 북극성 문서를 읽고 **NSM 1개 + 직접 움직일 수 있는 Inputs 3–5개**로 다시
   진술한다. 문서에 이미 있으면 그대로 들어 올리고, 산문 비전만 있으면 후보를 만들어
   확인받는다. 그 지표가 leading 인지, 가치 없이도 움직일 수 있는지를 먼저 점검한다.
2. **CLASSIFY** — 손에 든 항목마다 두 축을 먼저 정한다: **Work Type**(Product / Enabler /
   Operational)과 **lifecycle**(Finite → Finish Line / Persistent → NSM·Input·SLO·Guardrail).
   이 단계를 건너뛰면 뒤의 모든 단계가 잘못된 Pool 에서 돌아간다.
3. **ASSESS** — Input 별로 "지금 어디 / 목표 어디"를 실제 증거(기존 계획·감사 산출물·지표·
   코드 상태)로 적는다. 산출물은 **갭**이다. 측정되지 않은 Input 도 갭으로 센다.
4. **PROPOSE** — 가장 큰 갭을 닫는 **방향**을 한두 문장으로 먼저 명명한다. 각 제안마다
   ⓐ 한 줄 mini-PR(출시 후 누가 무슨 가치를 받는가) ⓑ 그것을 실현하는 구체 기능
   ⓒ **부모** — 어느 Input·Pillar·Guardrail·Exit Criterion 을 지지하는가. **부모가 없으면
   잘라낸다.** 부모가 NSM Input 하나로 제한되지 않는다는 것이 Enabler 를 살리는 지점이다.
5. **PRIORITIZE** — 먼저 **mandatory · incident · guardrail breach** 를 골라낸다(아래 "우선순위" 절의 규칙).
   남은 discretionary 후보끼리 RICE `(Reach × Impact × Confidence) / Effort` 로 점수를
   매긴다(데이터가 얇으면 ICE). 숫자를 적어 순위를 감사 가능하게 만든 뒤 판단을 얹는다 —
   의존성·전략적 table-stakes·북극성 적합도가 점수를 뒤집을 수 있고, 뒤집을 때는 **이유를
   남긴다.**
6. **PERSIST** — 결과를 **Now / Next / Later** 로 묶어 지속되는 산출물에 쓴다: 기존 로드맵
   SSOT 를 제자리에서 갱신하고(날짜 약속이 아니라 성과 테마로), 세션 시작 시 다시 읽히는
   앵커 한 줄을 메모리에 남기고, 진짜 아키텍처 결정이 있었으면 ADR 로 기록한다.
   로드맵이 둘이 되면 반드시 갈라진다 — 새 날짜 문서를 만들지 말고 살아 있는 문서를 고친다.

그리고 보고한다: 방향 · 순위 표 · 기록한 파일 경로. **living document** 로 표시한다 —
지표도 우선순위도 전략이 바뀌면 개정될 것을 전제한다.


# CHANGE — 유한한 작업

### Work Type — 실행 작업은 셋 중 하나다

| Work Type | 의미 | 게이트 | 순위 결정 |
|---|---|---|---|
| **Product Initiative** | 사용자 가치·제품 경험을 바꾸는 유한한 작업 | 아래 4-gate | RICE/ICE + 판단 |
| **Enabler Initiative** | 기술·운영 capability 를 바꾸는 유한한 작업 | 아래 4-gate (Value 게이트는 간접 경로 허용) | RICE/ICE + 판단 |
| **Operational Work** | 현재 서비스를 유지하는 반복적·사건 기반 업무 | **게이트를 기계적으로 적용하지 않는다** | severity·위험·기한 |

**Operational Work 를 전부 Enabler Initiative 로 만들지 않는다.** 백업 검증, 인시던트 대응,
정기 점검은 그냥 운영이다. 그 운영에서 **구조적 문제**가 반복해 드러날 때에만 별도의
Enabler Initiative 로 승격하고, 그때 Finish Line 을 붙인다.

### 4-Gate Decision Heuristic — "할 것인가"

신규 Initiative 는 4개 게이트를 **모두** 통과해야 우선순위에 진입한다.

| Gate | 질문 | 통과 기준 |
|------|------|----------|
| **Trend** | 프로젝트의 핵심 트렌드/원칙 중 1개 이상에 매핑되는가? | YES |
| **Value** | 사용자 가치에 닿는 경로가 있는가? | 아래 두 형태 중 하나 |
| **Capability** | 현재 시스템이 이것을 동등하게 노출 가능한가? (UI 한정 기능은 -1) | YES |
| **Lean** | 북극성 범위 안이고 Non-Goals 밖인가? 외부면 Open Question 으로 적재 후 분기 1회 재평가 | YES |

**Value 게이트의 두 형태** — 이 갈래가 Enabler 를 억지로 사용자 지표에 묶지 않게 한다:

- **직접(Product)** — Primary persona 에게 직접 가치를 준다. Anti-persona 위주면 거절.
- **간접(Enabler)** — 자기가 **막아 주는 Guardrail/SLO** 또는 **가능하게 하는 Initiative·
  Pillar capability** 를 이름으로 지목한다. 지목된 그것이 사용자 가치를 나른다.
  Security · Reliability · Observability · Migration 이 여기 산다. **NSM 을 직접 움직이지
  않아도 정당한 Initiative 다** — 다만 "무엇을 위해서인지"를 이름으로 못 대면 탈락이다.

게이트 명칭은 프로젝트마다 customize 가능하나 **4개 ALL True** 원칙은 유지.

### Finish Line — 유한함을 증명하는 것

모든 Initiative 는 **Exit Criterion** 을 갖는다. 없으면 그건 Initiative 가 아니라 방향이거나
운영이다. 좋은 Finish Line 은 관측 가능하고, 통과 여부를 두고 논쟁이 안 생긴다.

**완료 시 전환 규칙** — 여기가 빠지면 완료된 목표가 영구 KPI 로 남아 계속 감시 비용을 문다:

1. **Finish Line 은 종료한다.** 이미 통과한 완료 조건을 지속 KPI 처럼 계속 추적하지 않는다.
2. **Initiative Metric 은 자동으로 Persistent Metric 이 되지 않는다.** 승격은 **결정**이지
   기본값이 아니다.
3. **계속 유지해야 하는 성질만** 명시적으로 넘긴다 — 사용자 가치의 지속 개선이면
   **NSM/Input** 으로, 운영 중 계속 지켜야 하는 조건이면 **SLO/Guardrail** 로. 넘길 때
   "무엇을 왜 넘기는가"를 한 줄 남긴다.
4. 넘길 것이 없으면 **아무것도 안 남기고 닫는다.** 그게 정상이다.

### Initiative Sequencing Heuristic — 유한한 작업의 순서

**적용 범위: 신규 서비스 구축 · 신규 Feature Initiative · 아직 Finish Line 을 통과하지 못한
기능.** 운영 중인 제품 backlog 전체의 절대 우선순위 규칙으로 쓰지 않는다.

1. **Foundation (기본 필수 기능)** — 없으면 제품이 성립 안 되는 기본기 (예: 표준 로그인).
   "기본"이 빠진 채 화려함부터 쌓지 않는다.
2. **End-to-End Completeness (기능 완성도)** — 이미 shipped 된 기능이 사용자 관점
   end-to-end 로 진짜 완결인가. **단순 존재 ≠ 완결** (버튼이 동작하나, 링크가 목적지까지
   가나, 빈/에러 상태가 처리되나).
3. **Differentiation (차별화 깊이)** — 핵심 경쟁력의 advanced 구현. **research/ADR 선행
   필수** — advanced 부터 코드로 뛰어들지 않는다.

**한 Initiative 안에서 상위 단계에 미완이 있으면 하위로 건너뛰지 않는다** (긴급 hotfix·
사용자 명시 지시 예외).

### 우선순위 — RICE/ICE 를 쓰는 자리와 안 쓰는 자리

**RICE/ICE 는 모든 작업을 한 Pool 에서 비교하는 기준이 아니다.** 아래는 optional feature 와
점수로 경쟁시키지 않는다 — 경쟁시키는 순간 "점수가 낮아서 안 했다"가 사고 보고서에 남는다:

> Security violation · Data integrity risk · Critical incident · SLO/Guardrail breach ·
> Required migration · Release blocker · Regulatory / Mandatory requirement

이런 작업은 **severity · 위험 · 기한 · 의존성 · 저장소 정책**으로 먼저 판정한다.

RICE/ICE 는 **비교 가능한 discretionary Initiative 후보끼리** 순서를 정할 때 쓴다. 그때도
점수는 **의사결정의 입력이지 자동 결정 기준이 아니다** — 뒤집을 때는 이유를 남긴다.

---


# RUN — 운영하는 동안 지켜지는 것

이 스킬은 **RUN 의 존재와 경계만 정의한다.** SLO 체계·인시던트 절차·런북의 설계는 여기서
하지 않고, 저장소의 운영 SSOT 가 소유한다. 북극성 문서는 그것을 **가리킨다.**

- **SLO / Guardrail** — 운영하는 동안 계속 지켜야 하는 조건. 달성이 아니라 유지다.
  Finite 로 적혀 있으면 잘못 분류된 것이다.
- **Operational Health** — 그 조건이 지금 지켜지고 있는지의 현재 상태.
- **Operational Work** — 유지를 위한 반복적·사건 기반 업무. Initiative 가 아니다.

운영에서 **같은 문제가 반복**되면 그때가 Enabler Initiative 를 만들 시점이다 — 반복 업무를
없애는 구조 변경에 Finish Line 을 붙여 유한한 작업으로 만든다.

---


## 작업 분류 · 우선순위의 함정

- **Operation-as-Enabler-Initiative** — 반복 운영 업무를 전부 Initiative 로 만들어 끝나지 않는
  Finish Line 을 양산.
- **Permanent Finish Line** — 완료된 Initiative 의 완료 조건을 지속 KPI 로 유지.
- **SLO-vs-Feature RICE** — mandatory/guardrail/incident 를 optional feature 와 같은 점수
  Pool 에서 경쟁.
- **Feature Sequence Everywhere** — `Foundation → E2E Completeness → Differentiation` 을
  운영 중인 backlog 전체의 절대 규칙으로 사용.
- **게이트 검증 없이 "유용해 보이니까" 추가** — 의사결정 원칙 위반

---
# Roadmap method — 근거 · 워크드 예제 · 함정

SKILL.md 의 6단계 워크플로(READ → CLASSIFY → ASSESS → PROPOSE → PRIORITIZE → PERSIST)가 왜
그 순서인지, 실제 계산이 어떻게 생겼는지, 그리고 그 단계에서 반복되는 실패가 무엇인지.
로드맵을 실제로 만들 때 읽는다.

## Why these steps (the frameworks underneath)

The workflow chains four established product-strategy methods so the output is defensible rather
than vibes — and puts a classification step in front of them, because each method only works inside
one lifecycle. Reason with each — don't just cite it:

- **North Star Framework** (Amplitude) — a single North Star Metric is the destination; 3–5
  directly-influenceable *Inputs* are the levers. You assess "current vs goal" against the inputs
  (leading indicators teams can move), not lagging vanity numbers.
  https://amplitude.com/books/north-star/about-north-star-framework
- **Working Backwards / PR-FAQ** (Amazon) — for a major proposal, sketch the future end-state first
  (a one-line "press release" of the value the user gets), then derive the features. This forces
  clarity and stops "we can build X because we know how" reasoning.
  https://workingbackwards.com/concepts/working-backwards-pr-faq-process/
- **OKR lineage, not cascade** (Gothelf) — every roadmap item must have a *parent* it supports in
  the north star. Items invented bottom-up that don't ladder up get cut. This is the core alignment test.
  https://jeffgothelf.com/blog/aligning-not-cascading-okrs-with-an-okr-lineage/
- **RICE / ICE scoring** (Intercom) — rank proposals by `(Reach × Impact × Confidence) / Effort`
  (RICE), or `Impact × Confidence × Ease` (ICE) when data is thin. Confidence is where you honestly
  discount exciting-but-unproven ideas. Scores are *inputs to a decision, not the verdict* — log
  every strategic override.
  https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/ ·
  https://agileseekers.com/blog/feature-prioritization-using-rice-and-ice-models-in-product-roadmaps
- **Theme-based Now / Next / Later** — organize the roadmap by outcome themes and horizons, not
  dated feature promises, so it ages gracefully and the why/what stays above the how/when.

## CLASSIFY — 왜 이 단계가 맨 앞에 붙었나

분류 없이 시작하면 뒤의 네 방법론이 전부 **엉뚱한 Pool 에서** 돌아간다. RICE 는 서로 비교
가능한 후보끼리에서만 뜻이 있고, OKR lineage 는 부모가 존재할 때만 성립하며, Now/Next/Later
는 끝나는 일과 계속되는 일을 같은 칸에 넣으면 곧바로 썩는다.

항목마다 두 축을 먼저 정한다.

**① Work Type**

```
사용자 workflow 개선          → Product Initiative
Schema migration              → Enabler Initiative
SLO 모니터링·정기 백업 검증    → Operational Work
```

**② Lifecycle** — "달성하면 추적을 그만두는가?"

```
YES → Finite       → Finish Line / Exit Criterion
NO  → Persistent   → NSM · Input · SLO · Guardrail
```

두 축은 독립이다. Enabler 이면서 Finite 인 것(마이그레이션)도, Operational 이면서
Persistent 인 것(백업 성공률 Guardrail)도 정상이다.

### Parent lineage — 부모는 NSM Input 하나가 아니다

OKR lineage 의 요구는 "부모가 있어야 한다"이지 "부모가 사용자 지표여야 한다"가 아니다.
부모 자리에 올 수 있는 것:

```
Critical user flow 개선     → Parent: NSM Input
Observability 구축          → Parent: Reliability Guardrail
Schema migration            → Parent: Strategic capability / 의존성
Release 완성 작업            → Parent: Initiative Exit Criterion
정기 백업 검증               → Operational basis: Run policy / Guardrail (Initiative 아님)
```

부모 종류를 하나로 좁히면 Enabler 가 억지로 사용자 지표에 매달리거나 조용히 탈락한다 —
그 둘 다 정렬이 아니라 정렬의 실패다.

## Worked example

**Input (user):** `NORTH_STAR 보고 나아갈 방향 + 기능 제안 → 계획 세워서 메모리에 기록`

**Output (abridged):**

> **1. READ — Metric + Inputs** (from the north-star doc)
> North Star Metric: GitHub stars as the adoption signal that the tool delivers real value.
> Inputs: (a) context cost per install (resident + fired tokens), (b) Promise = Implementation
> (advertised assets 100% work), (c) first-run install success, (d) justified-asset ratio,
> (e) multi-CLI parity.
> *Leading-indicator check:* stars alone are gameable, so we plan against inputs (a)–(e), the value
> the stars reward — not the raw count.
>
> **2. CLASSIFY** — P1·P3 은 Enabler Initiative(Finite), P2 는 Product Initiative(Finite).
> 어느 것도 NSM 후보가 아니다 — 셋 다 끝나는 일이다.
>
> **3. ASSESS — Gap** — (a) fired-body tokens unmeasured · (b) closed after the false-ship work · (c)
> install matrix green but no post-publish telemetry · (e) plugins don't yet reach non-default CLIs.
>
> **4. PROPOSE — Direction** — "Make the *first 60 seconds* prove the value before asking for a star."
> Proposals: P1 first-run telemetry (parent: Input c); P2 plugin→other-CLI equivalence
> (parent: Input e); P3 public, continuously-tested compat+security matrix artifact (parent: Input d).
> Each carries a one-line mini-PR.
>
> **5. PRIORITIZE — RICE** (mandatory·incident 없음을 먼저 확인) — P1 (R 5·I 2·C .8·E 2 = 4.0) · P3 (R 4·I 3·C .7·E 3 = 2.8) · P2 (R 2·I 3·C .6·E 5 = 0.7).
> *Override:* P3 promoted above its score — it's the repo's defensibility wedge (table-stakes for
> a 0-star cold start). Logged here and in the ADR.
>
> **6. PERSIST** — updated the roadmap SSOT under `docs/plans/` in place (Now: P1 · Next: P3 ·
> Later: P2), added the anchor line to the memory file, opened the next free ADR
> (`docs/decisions/ADR-0NN-p3-override.md`) for the strategic override.

읽는 법: PRIORITIZE 의 override 한 줄이 이 예제의 핵심이다. P3 는 점수가 2위인데 1위로 올라갔고,
**그 사실과 이유가 산출물에 남아 있다.** 점수만 남기고 판단을 감추면 다음 사람이 순위를
근거로 착각한다.

## Pitfalls to design against

- **Vanity / lagging / gameable north star** — the two failure modes to refuse: picking a metric
  you can't influence (revenue, raw users) or one you can move without delivering value.
- **False precision in RICE/ICE** — subjective Reach/Impact/Effort treated as exact truth. Confidence
  exists to discount shaky estimates; skipping it yields authoritative-looking wrong rankings.
- **Score on autopilot** — shipping the top-RICE item while ignoring dependencies or strategic fit.
- **Dated feature-list roadmap** — timeline promises rot; outcome themes in Now/Next/Later age better.
- **Bottom-up idea dump** — proposals that don't ladder up to *any* parent (Input · Pillar
  capability · Guardrail · Exit Criterion). The alignment gate in PROPOSE is the cure — but it
  checks for a named parent, not specifically an NSM Input.
- **Plan that doesn't persist** — a great assessment that lives only in the chat and is lost at
  `/compact`. The artifact in the final step is the whole point.
- **Finite 와 Persistent 를 한 표에** — 끝나는 목표와 계속 지킬 조건이 같은 지표 목록에 있으면,
  완료된 것이 영구 감시 비용을 물거나 계속 지킬 것이 "완료"로 닫힌다. CLASSIFY 가 그 방어선이다.

## Cross-references (siblings — do not duplicate)

- **audit-service-gaps** — *detects* north-star gaps end-to-end. This workflow consumes those gaps
  as the evidence in step 2.
- The project's ADR + plan-SSOT conventions — the persistence mechanism (step 5) reuses them
  rather than reinventing.

> Audit and gap skills answer "what's wrong now?". This skill answers "where do we go, and in what
> order?" — and makes the answer durable.
