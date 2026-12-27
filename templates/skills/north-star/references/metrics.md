# Metrics — 지표가 필요할 때

> 북극성 문서에는 지표를 넣지 않는다. 사용자가 지표를 원할 때 이 절차로 설계하고, 결과는 별도 지표 문서에 써서
> 북극성의 "관련 문서"가 가리키게 한다.

## 세 가지 lifecycle — 섞이면 전부 망가진다

이 스킬이 다루는 것들은 **수명이 다르다.** 하나의 지표 체계에 몰아넣으면 일회성 완료
목표가 영구 지표 자리를 차지하고, 반대로 계속 지켜야 할 조건이 "완료"로 닫힌다.

| | 무엇 | 수명 | 소유 개념 |
|---|---|---|---|
| **DIRECTION** | 계속 향하는 사용자 가치와 전략 방향 | 서비스가 존재하는 동안 | North Star · NSM · Inputs · Pillars · Boundaries |
| **CHANGE** | 현재 상태를 바꾸는 **유한한** 작업 | Finish Line 을 통과하면 끝 | Product Initiative · Enabler Initiative · Finish Line |
| **RUN** | 완성된 서비스를 유지하는 영역 | 운영하는 동안 계속 | SLO · Guardrail · Operational Health · Operational Work |

네 단어를 혼동하지 않는다:

> **North Star** = 계속 향하는 방향. 한 번 닿았다고 끝나지 않는다.
> **도달 기준** = 대상 사용자에게 그 목적이 이뤄지고 있는지 알아보는 눈금. 북극성 문서에 한두 줄로 적는다. 작업을 끝내는 조건(Finish Line)도, 지표(NSM)도 아니다.
> **Finish Line** = 이 Initiative 를 언제 종료할지 정하는 완료 조건. 통과하면 종료된다.
> **Guardrail** = 운영하는 동안 계속 지켜야 하는 조건. 달성이 아니라 유지다.

```
      DIRECTION                 CHANGE                    RUN
    North Star            Product Initiative        SLO / Guardrail
        │                        │                        │
   NSM ─┴─ Inputs          Enabler Initiative      Operational Health
        │                        │                        │
     Pillars                Finish Line            Operational Work
                                 │                        │
                               Done         구조적 문제 발견 ─┘
                                                ↓
                                        Enabler Initiative
```

### Lifecycle 판정 규칙 — 목표·지표를 정의할 때 **가장 먼저**

> **이 목표를 달성하면 더 이상 추적할 필요가 없는가?**

| 답 | 분류 | 어디에 적는가 |
|---|---|---|
| **YES** — 달성하면 끝 | **Finite** | Initiative Target · Finish Line · Exit Criterion |
| **NO** — 달성 후에도 계속 재고 유지해야 한다 | **Persistent** | NSM · Input · SLO · Guardrail |

**Finite 와 Persistent 를 한 지표 체계에 섞지 않는다.** "테스트 커버리지 80% 달성"은
Finite 이고 "커버리지 80% 이상 유지"는 Persistent 다 — 문장은 비슷한데 사는 곳이 다르다.


### 2. North Star Metric (NSM) — metric-as-proxy

NSM 은 **하나**이고, 그것은 북극성이 실현되고 있는지를 대표하는 **지속 지표**다.
일회성 완료 목표는 NSM 이 될 수 없다(위 lifecycle 판정을 먼저 통과시킨다).

**Definition 과 Current Target 을 분리해서 적는다.**

| | 무엇 | 언제 바뀌는가 |
|---|---|---|
| **NSM Definition** | 무엇을 어떻게 재는가 | 전략이 바뀔 때만. **Major CR** |
| **Current Target** | 지금 겨냥하는 수치와 시점 | 도달하거나 근거가 바뀌면. 정기 리뷰 사안 |

**Target 에 도달했다는 이유로 NSM 자체를 바꾸지 않는다.** 그때 하는 일은 다음 Target 을
정하는 것이다. Definition 이 바뀐다는 것은 "이제 다른 것을 재기로 했다"는 뜻이고, 그건
방향 변경이라 별도 결정을 받는다.

**진짜 목표가 직접 측정 불가하면 프록시를 선언한다.** 많은 프로젝트의 실제 목표(사용자의
투자 수익, 팀의 생산성, 학습 성과 등)는 외부적이거나 지연되어 직접 측정할 수 없다. 그때
"측정 불가"로 방치하지 말고:

1. **프록시 지표를 명시적으로 선언** — "진짜 목표 X 는 직접 측정 불가하므로 Y 를 프록시로
   최적화한다"를 문서에 그대로 적는다. 왜 이 프록시인지 1줄 근거 필수.
2. **양(1차) + 사후 품질(짝)** — 프록시는 행동의 양(추적되는 의사결정 수 등)과 그 행동의
   사후 품질(성과 추적이 양(+)인 비율 등)을 짝으로 잡는다. 양만 재면 굿하트 법칙으로 프록시
   자체가 게임된다.

NSM 결정 기준:

- **Lagging (결과) vs Leading (원인) — Leading 권장.** 이미 끝난 결과로는 조타할 수 없다.
- **단일 행동만 측정 (composite 금지).**
- **Current Target 명시** ("≥ 40% by 2026").
- **게임 가능성 점검** — 가치를 전달하지 않고도 직접 올릴 수 있으면 북극성이 아니다.
  그런 지표를 발견하면 조용히 그것을 향해 계획하지 말고 먼저 그 사실을 알린다.

### 3. Inputs — 직접 움직일 수 있는 레버 3–5개

NSM 은 **결과**이고 Inputs 는 그것을 움직이는 **원인**이다. 둘의 역할이 다르므로 목록을
따로 유지한다 — Input 은 "NSM 을 보조하는 작은 지표"가 아니라, 팀이 실제로 손댈 수 있는
지속 지표이고 계획은 여기에 붙는다.

각 Input 마다: **정의 · 현재 값 · 목표 방향 · NSM 을 움직인다고 믿는 이유 1줄.**
측정되지 않는 Input 은 "미측정"이라고 적는다 — 빈칸으로 두면 없는 것과 구분되지 않는다.

### 4. Pillars (전략 축) + 모듈 ↔ 축 매핑

North Star 로 가는 길을 3-5개 **전략 축**으로 분해한다. 각 축은 4요소로 정의:

- **정의** — 이 축이 사용자에게 주는 것 1문장.
- **현재 위치** — 이 축에 속한 기존 모듈/기능.
- **전방 목표** — 다음에 쌓을 것.
- **가설** — 이 축이 NSM 을 올린다고 믿는 이유 1줄.

그리고 **모듈 ↔ 축 매핑 표**를 유지한다: 모든 모듈은 최소 1개 축에 속한다 (플랫폼 공통
인프라는 "공통"으로 명시). **어떤 신규 모듈이 어느 축에도 매핑되지 않으면 착수 전에 북극성
정렬을 재검토한다** — 매핑 실패 = scope creep 의 조기 신호.


## 지표 설계의 함정

- **Initiative-as-NSM** — 일회성 완료 목표를 NSM 으로 정의. 달성하는 순간 북극성이 사라진다.
- **Temporary North Star** — Current Target 에 도달했다는 이유로 NSM Definition 을 교체.
  할 일은 다음 Target 을 정하는 것이지 재는 대상을 바꾸는 것이 아니다.
- **Enabler-forced-into-NSM** — Security/Reliability/Observability/Migration 을 억지로 사용자
  지표에 연결. 연결이 안 되면 그 Enabler 가 조용히 탈락한다.
- **NSM이 vanity metric** ("downloads", "stars") — 사용자 행동 측정 X
- **측정 불가 목표를 프록시 선언 없이 방치** — "좋은 제품"류 목표만 있고 최적화 대상이 없음
- **프록시가 양(量)만 측정** — 사후 품질 짝 없이는 굿하트 법칙으로 지표 자체가 게임됨
- **축에 매핑되지 않는 모듈 방치** — 매핑 실패는 scope creep 의 조기 신호인데 무시

## Examples

참고 사례 (도메인 종속 — 실운영 프로젝트 2종):

- 프로젝트 A (목표 추적 SaaS): NSM = WAGI (Weekly AI-Initiated Goal Items), Current Target
  ≥ 40% · Won't: 팀 협업 도구 / 모바일 우선 / 게이미피케이션 / 외부 통합 폭발 / CRDT ·
  4-gate: Trend × Value × MCP × Lean · sequencing heuristic 을 신규 기능 Initiative 에 한정 적용.
- 프로젝트 B (투자 분석 서비스): 진짜 목표(사용자 투자 수익)가 외부·지연이라 직접 측정 불가 →
  **프록시 선언** "추적되는 근거 기반 의사결정 수(양) + 사후 성과 양(+) 비율(품질)" ·
  5 Pillars(각 정의/현재 위치/전방 목표/가설) + 전 모듈 ↔ 축 매핑 표 · 스키마 마이그레이션은
  Enabler Initiative 로, 부모는 Pillar capability 로 기록(사용자 지표에 억지로 붙이지 않음).

이 절차는 그 패턴들을 도메인 비종속으로 일반화한 것이다.
