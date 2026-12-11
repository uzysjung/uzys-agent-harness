# #1049 마케팅 · 판매 스킬 — 무엇을 추리고 어떤 구조로 실을 것인가 (기획)

- 세션: `harness-mkt-plan` · 세션 id `dde5d274-97ac-48bb-b9aa-a926a4926a34`
- 작성: 2026-12-10 · 기획 레인(읽기 전용 조사 · 구현 없음) · 기준 판 v26.194.0(main `bf9c01f0`)
- 대상 이슈: #1049 · 원천: `coreyhaines31/marketingskills` 커밋 `e3c5fbb`(2026-12-09 · 플러그인 v2.14.53 · MIT)
- 상태: **내놓지 않음** (사용자 결정 2026-12-11). GLM-5.4 측정에서 통과/실패 이득이 없었고, 가린 품질 판정에서 글이 나빠졌다(스킬 6승 · 없음 12승). 결과와 판정 경위는 #1049 결과 코멘트와 `docs/METRICS.md` §그 밖의 측정에 있다.
  아래 본문은 기획 당시 그대로이고, 측정한 스킬 초안과 라이선스 고지는 끝의 부록에 남긴다. 다시 볼 조건은 부록 A 머리에 적었다.

## 0. 먼저 — 승인이 있어야 확인되는 것

이 기획의 추천 중 둘은 **실행해 봐야 확정**된다. 이 레인은 실행하지 않았고, 그 둘은 "잠정"으로 적었다.

| 무엇을 | 왜 결론에 필요한가 | 승인되면 확인되는 것 | 비용 · 위험 |
|---|---|---|---|
| GLM(Docker, #513 방식)으로 스킬 있음/없음 비교 — 과제 8종 × 2팔 × 5회 = 80회(§5) | "진입 스킬 1개"가 실제로 불리는지, 추린 내용이 산출물을 바꾸는지는 읽어서는 알 수 없다 | 구조(1개 vs 여러 개) 확정 · 남길 참조 확정 · 트랙 기본으로 올릴 근거 | GLM 한도 소모(세션당 과제 1~2개 규칙이면 여러 날). 요청서가 정한 방식이라 방법 자체는 승인된 것으로 읽었다 — 횟수만 확인 요청 |
| Codex · OpenCode · Antigravity 실 CLI 로 "진입 스킬 → 참조 파일"을 실제로 읽는지 1회씩 | 이슈 완료 기준 "찾아 들어가는 구조가 설치본에서 동작한다(4 CLI 도달 확인)"의 행동 부분. 파일이 깔리는 것과 모델이 읽는 것은 다르다 | 세 CLI 가 참조 파일을 여는지(대화 기록의 파일 읽기) | 각 CLI 의 실 모델 호출(인증 · 소액). 룰 도달 측정(#964)과 같은 종류지만 스킬에는 사용자 지시가 아직 없다 |

Anthropic API 유료 실행은 이 계획에 넣지 않았다.

## 1. 한눈에

**설치자에게 달라지는 것(추천안)**: 서비스를 만든 뒤 같은 저장소에서 에이전트에게 "랜딩 카피 써 줘 · 가격 정하자 · 출시 준비됐나"를 시킬 때, `--with go-to-market` 한 번으로 **네 CLI 모두에서** 스킬 **1개**가 깔리고, 그 스킬의 찾아가기 표가 10개 참조 파일 중 지금 필요한 하나로 안내한다.

| 설치자가 겪는 것 | 지금(`--with marketingskills`) | 추천안(`--with go-to-market`) |
|---|---|---|
| 받는 CLI | Claude Code 뿐(플러그인) | Claude Code · Codex · OpenCode · Antigravity |
| 스킬 목록에 올라가는 것 | 스킬 53개 · 설명 18,796자(실측) | 스킬 1개 · 설명 600자 이하(목표) |
| 무엇을 언제 쓸지 | 53개 이름에서 고른다 | 장면 10개짜리 표 하나에서 고른다 |
| 다루는 범위 | 광고 · 콜드메일 · PR · 영상까지 전부 | 서비스를 내놓고 파는 데 드는 10개 영역(§3). 나머지는 기존 `marketingskills` 로 |

| | |
|---|---|
| **맥락** | 사용자(2026-12-02): "마케팅하고 판매 하기 위해 필요한 필수 스킬들을 참고해서 만들면 좋겠어 … 의미 있는 것들만 추려내서 압축및 찾아들어갈 수 있게끔 구조를 개선해보자. 그리고 그 내용을 uzys-agent-harness에서 제공하는 것이 목표야." 원천은 이미 카탈로그에 opt-in 으로 있다 |
| **문제점** | ① 원천은 플러그인이라 Claude Code 에만 깔린다 ② 설명 53개가 스킬 목록 예산을 차지해 덜 쓰는 스킬의 설명이 빠진다(공식 문서 · 사용자 관측 2026-12-10) ③ 53개 중 25개는 광고 계정 · 발송 도구 같은 저장소 밖 일이 본체다 ④ 본문 대부분은 모델이 이미 아는 일반론이고, 값은 그 사이에 섞인 판단 규칙 몇 줄에 있다(§2.3) |
| **해결방안** | 구조 넷(§4.1) · 제공 방식 셋(§4.2) · 원천 추종 셋(§4.3)을 비교했다 |
| **추천방안** | **진입 스킬 1개 + 한 단계 깊이의 참조 10개**, **opt-in 번들 스킬**, **고정 커밋 각색(자동 동기화 없음)**. 이유: 목록 예산을 가장 적게 쓰고, 네 CLI 의 문서화된 한도 안에 들어가며, 압축은 기계적으로 따라갈 수 없다. 구조는 §5 측정으로 확정한다(잠정) |

**사용자 말과 다르게 읽은 곳 · 내가 더한 것**(결정은 §7):

- 이슈는 "진입 스킬 **몇 개**"라 적었다 → **1개**를 추천한다(3개 안은 §4.1 에 남겼다).
- 이슈가 예로 든 9축 중 **설득 심리**는 독립 축이 아니라 카피 다듬기 참조의 한 절로 줄인다 — 원천 본문이 효과 이름 목록이다(§2.3).
- 이슈 예시에 없던 **가입 · 온보딩**과 **측정**을 더했다 — 저장소 안 코드로 끝나는 일이고 판단 규칙이 가장 구체적이다.

## 2. 확인한 사실

### 2.1 하네스의 현재 상태

| # | 사실 | 위치 |
|---|---|---|
| H1 | `marketingskills` 는 opt-in 외부 자산이고 배달은 Claude Code 플러그인이다 | `src/external-assets.ts`(id `marketingskills` 항목, `method.kind: "plugin"`) |
| H2 | 플러그인 방식은 구조적으로 Claude 전용이고, `internal`(번들) 방식은 네 CLI 에 깔린다 | 같은 파일 `assetCliSupport()` |
| H3 | 번들 스킬은 `SKILL.md` 와 그 형제(`references/` 등)까지 `.claude/skills/<id>/` · `.agents/skills/<id>/` 에 복사된다 | `src/codex/skills.ts` · `src/codex/transform.ts` · `src/opencode/transform.ts` · `src/antigravity/transform.ts`(주석 #431) · 전례 `templates/skills/audit-service-gaps/references/` |
| H4 | 남의 MIT 스킬을 각색해 opt-in 번들로 실은 전례가 있다 — 폴더에 `LICENSE`(출처 + 원 고지 전문) | `templates/skills/benchmark-checklist/` · `tests/benchmark-checklist-optin.test.ts` |
| H5 | `growth-marketing` 은 사업 트랙이다 — 개발 룰 · `implementer` · 방법론 스킬을 안 받고, 미리 체크하는 외부 자산이 0이다 | `src/external-assets.ts` `EXECUTIVE_STYLE_TRACKS` · `src/manifest.ts:140` · `docs/TRACKS.md:114` |
| H6 | 그 트랙의 상주는 10개 ~3,595 토큰, 그중 스킬 설명 4개 ~561. 개발 트랙(tooling)의 발화 표면은 16개 ~1,991 | `npm run cost:report growth-marketing`(2026-12-10 실행) · `docs/NORTH_STAR.md` §2 현재 상태 |
| H7 | 개발 트랙 기본 번들 스킬 14종의 `name` + `description` 합은 6,132자다 | `templates/skills/*/SKILL.md` frontmatter 집계(공백 정규화, 이 조사) |
| H8 | 범용 지식 스킬은 은퇴시킨 결정이 있다 — `market-research` · `investor-materials` 등 7종을 "모델이 이미 아는 것"으로 빼고 **품질 기준만** `strategist` 로 옮겼다 | ADR-093 Decision |
| H9 | 2026-11-16 기획(#980)은 자체 번들 스킬을 "관측 없는 수요"로 추천하지 않았다. 그 뒤 달라진 것은 사용자 결정(#1049)과 README 재작성에서 원천 4종을 실제로 참고한 1회(#1051 본문)다 — 있음/없음 비교는 아니다 | `docs/plans/980-marketing-content-plan.md` §2 F · PR #1051 "쓴 방법" |
| H10 | "기본 설치 항목 재정의"는 SPEC Non-Goals 이고, 그 경계를 넘은 변경은 Major CR 로 기록돼 왔다. opt-in 번들 추가(#971)는 그 기록에 없다 | `docs/SPEC.md` Non-Goals · Change Log |
| H11 | 배포물(`templates/**`)에는 이 리포의 태그 · ADR 번호를 넣지 않는다 | `docs/SPEC.md` DO NOT CHANGE |

### 2.2 네 CLI 의 스킬 한도 (공식 문서, 2026-12-10 조회)

| CLI | 목록 예산 | 넘으면 | 본문 · 참조 한도 |
|---|---|---|---|
| Claude Code | 컨텍스트 창의 1%. 항목당 `description` + `when_to_use` 1,536자 상한 | 이름은 전부 남고 **가장 덜 부른 스킬의 설명부터** 뺀다 | `SKILL.md` 500줄 미만 권장. 압축 뒤에는 불린 스킬의 앞부분만 남을 수 있다 |
| Codex | 컨텍스트 창의 2%(창을 모르면 8,000자) | 설명을 먼저 줄이고, 많으면 일부 스킬을 목록에서 빼고 경고 | `references/` 는 선택 폴더로 적혀 있고 읽는 방식은 문서에 없다 |
| OpenCode | 문서에 예산 없음 | — | `SKILL.md` 옆 파일 경로를 **최대 10개 표본**으로 보여 주고 내용은 자동으로 읽지 않는다 |
| Antigravity | 스킬 · 서브에이전트 · 워크플로 · MCP 도구가 20,000토큰을 함께 쓴다. `description` 1,024자 | (문서에 순서 없음) | 본문 24,000바이트 뒤는 잘린다 · 파일 읽기 1회 800줄 또는 46,080바이트 · "참조는 한 단계 깊이로, `SKILL.md` 에서 직접 링크" |

200k 창의 1% 는 2,000토큰이다. 문자 환산은 공식 문서에 없다. 원천 저장소는 Claude Code 2.1.319 에서 상한을 "약 30,000자"로 쟀다(2026-11-09, `evals/triggers/README.md` — 창 크기는 적지 않았다).

### 2.3 원천(`e3c5fbb`)에서 잰 것

| # | 사실 | 근거 |
|---|---|---|
| U1 | 스킬 53개. `description` 합 18,796자 · 본문 합 852,530자 · `references/` 299개 2,690,677바이트 · 스킬별 평가 과제 494건 | `skills/*/SKILL.md` · `skills/*/references/` · `skills/*/evals/evals.json` 집계 |
| U2 | 52개 전부가 `.agents/product-marketing.md` 를 먼저 읽는다 | 본문 문자열 집계(52/52) |
| U3 | 22개 본문이 원천 저장소의 도구 등록부(`tools/REGISTRY.md` · `tools/integrations/`)를 GitHub 링크로 가리킨다. 그 등록부에는 월 $500~$1,500 의 유료 제휴 도구가 표시(◆)와 함께 실린다 | 본문 집계 · `tools/PARTNERS.md` · `partners.json` |
| U4 | 원천은 변동이 크다 — 카탈로그 주석이 적은 판은 v2.5.1 · 45종이고 지금은 v2.14.53 · 53종이다. 스킬마다 버전을 올리고 변경 기록 파일이 206 KB 다 | `src/external-assets.ts`(marketingskills 주석) · 원천 `.claude-plugin/plugin.json` · `VERSIONS.md` |
| U5 | 원천 본문에는 모델이 **볼 수 있는데 잘못 판단하는 자리**를 겨냥한 규칙이 일반론 사이에 있다(아래 표) | 본문 정독(해당 줄) |
| U6 | 원천 일부는 다시 제3자 MIT 자산의 각색이다 — 카피 진단 · 3질문 관문은 Profound `skills-marketing-library`(MIT, `gh api` 확인), `analytics` 의 UTM 패턴은 Wispr Flow(MIT 라고 원천이 표기) | `skills/copywriting/SKILL.md:77` · `skills/analytics/SKILL.md:264` |
| U7 | `marketing-psychology` 본문은 사고 모델 · 편향 이름을 나열한 목록이다(First Principles · Endowment Effect · Paradox of Choice …) | `skills/marketing-psychology/SKILL.md` 목차 |

**U5 — 판단 규칙으로 읽은 대목**(북극성 §1 "값이 나는 자리"와 같은 종류):

| 겨냥하는 잘못 | 원천 위치 | 한 줄 |
|---|---|---|
| 없는 근거를 지어낸다 | `copywriting` L101–118 | 자료가 받치는 주장만 쓴다. 못 쓴 주장은 조용히 빼지 말고, 무엇이 있으면 쓸 수 있는지 적는다 |
| 조건을 떼어 사실을 키운다 | 같은 곳 | "연간 결제 시 최대 40%"가 헤드라인에서 "최대 40%"가 되면 안 된다 |
| 받은 글의 목소리를 덮어쓴다 | `copywriting` L42–60 | 먼저 진단한다 — 빈 요청 / 목소리가 있는 초안 / 부분 수정. 부분 수정은 요청한 곳만 |
| 못 본 것을 "없다"고 쓴다 | `competitors` L67–76 | 가격 페이지에 SSO 가 안 보이면 "미기재(○월 기준)"이지 "미지원"이 아니다. 경쟁사 사실에는 날짜 |
| 눈으로 더한다 · 구간을 섞는다 | `analytics` L47–90 | 합계 · 비율은 행 단위로 계산해 두 번 맞춘다. 분자 · 분모는 같은 닫힌 구간 |
| 관측과 원인을 섞는다 | 같은 곳 | 발견은 가리킬 수 있는 것, 원인은 확인 전까지 가설 |
| 준비 안 된 것을 출시한다 · 끝없이 미룬다 | `launch` L105–134 | 출시 전 관문(하나의 일 · 쓰고 싶은가 · 그 범위에서 완결) |

읽은 범위: 53개 전부의 `description` · 크기 · 상호 참조, 23개의 본문 목차, 위 표의 대목은 본문. 나머지 본문은 통독하지 않았다(§6 U-3).

## 3. 추리기 — 남기는 것 · 뺀 것

**잣대 셋**(순서대로):

1. **장면** — 서비스를 막 만든 설치자가 **같은 저장소에서** 에이전트에게 시킬 일인가(페이지 · 흐름 · 이벤트 코드 · 문서가 산출물).
2. **값** — 모델이 이미 아는 일반론이 아니라 U5 같은 판단 규칙이 있는가.
3. **전제** — 외부 계정 · 유료 도구 · 원천의 도구 등록부 없이 성립하는가.

### 3.1 남긴다 — 원천 20개 → 참조 10개

| 참조 파일(가칭) | 설치자 장면 | 원천 | 남기는 핵심 |
|---|---|---|---|
| `product-context.md` | "이 서비스가 누구에게 무엇인지" 한 번 정리해 두고 계속 쓴다 | `product-marketing` · `customer-research`(고객 말 채집 부분) | `.agents/product-marketing.md` 를 코드베이스에서 초안 → 사용자가 고친다. 경로는 원천과 같게 둔다(둘을 함께 써도 한 문서를 읽는다) |
| `page-copy.md` | 랜딩 · 홈 · 기능 · 가격 페이지 카피를 쓴다 | `copywriting` | 진단 3상황 · 근거 없는 주장 규칙 · 3질문 관문 · AI 티 |
| `copy-edit.md` | 있는 카피를 다듬는다 | `copy-editing` · `marketing-psychology`(한 절) | 훑기 순서 · "더 나은가, 다르기만 한가" · 설득 장치는 사실일 때만 |
| `pricing-offer.md` | 얼마를 받을지 · 요금제 · 가격 페이지 | `pricing` · `offers` | 가치 지표 · 첫 가격 정하기 · 올릴 때 · 정직한 긴급성 |
| `page-conversion.md` | 페이지가 왜 전환이 안 되는지 본다 | `cro` | 점검 순서(가치 제안 → 헤드라인 → CTA → 신뢰 → 마찰) |
| `signup-onboarding.md` | 가입 폼 · 첫 세션 · 업그레이드 순간 | `signup` · `onboarding` · `paywalls` | 필드 줄이기 · 활성화 정의 · 거절을 존중하는 유료 전환 |
| `launch.md` | 출시해도 되는지 · 어떻게 알릴지 | `launch` | 준비 관문 · 채널 3종 · 출시일 점검표 |
| `search-visibility.md` | 검색 · AI 답변에 나오게 한다 | `seo-audit` · `schema` · `ai-seo` · `site-architecture` | 점검 우선순위 · 페이지에 실제 있는 것만 마크업 · 가져온 HTML 로는 스크립트가 넣은 마크업을 못 본다 |
| `measurement.md` | 이벤트를 심고 숫자를 읽는다 | `analytics` · `ab-testing` | 결정에 쓰는 것만 추적 · 계산 규칙 · 구간 맞추기 · 관측과 가설 |
| `sales-collateral.md` | 원페이저 · 이의 대응 · 비교 페이지 | `sales-enablement` · `competitors` | 영업이 방어할 수 있는 주장만 · 경쟁사 사실의 증거 규율 |

이슈가 예로 든 9축(제품 맥락 · 카피 작성 · 카피 다듬기 · 설득 심리 · 가격 · 출시 · 랜딩 전환 · SEO · 영업 자료)은 전부 들어 있다. 이 20개의 원천 분량은 설명 7,067자 · 본문 294,695자 · 참조 71개 572,100바이트다.

### 3.2 첫 출하에서 뺀다 — 쓰임이 보이면 다시 본다 (8개)

`emails` · `churn-prevention` · `programmatic-seo` · `content-strategy` · `popups` · `referrals` · `free-tools` · `lead-magnets`. 저장소 안 일이긴 하지만 "내놓고 파는" 첫 고비 뒤의 일이다(유지 · 확장). 다시 보는 조건은 §4.4.

### 3.3 뺀다 (25개) — 기존 `marketingskills` 로 안내

| 사유 | 스킬 |
|---|---|
| 외부 계정 · 유료 플랫폼 운영이 본체(잣대 1 · 3) | `ads` · `ad-creative` · `conversion-tracking`(참조 74개 623,972바이트가 광고 플랫폼별 설정) · `attribution` · `cold-email` · `prospecting` · `revops` · `sms` · `influencer-marketing` · `events` · `public-relations` · `co-marketing` · `community-marketing` · `link-building` · `directory-submissions` · `aso` |
| 제작 도구 영역 — 하네스에 따로 고르는 자산이 있다 | `video` · `image` · `social` |
| 다른 스킬을 부르는 상위 절차 · 아이디어 목록(잣대 2) | `marketing-plan` · `marketing-council` · `marketing-ideas` · `marketing-loops` · `reverse-engineer-marketing` · `competitor-profiling` |

20 + 8 + 25 = 53. 뺀 25개의 판정은 설명 · 크기 · (일부) 목차에 근거했다.

### 3.4 압축 규칙 (구현 레인이 지킬 것)

- **판단 규칙은 뜻을 그대로 옮긴다.** 줄이는 것은 일반론 · 예시 목록 · 도구 표다. 이 리포는 스킬 본문을 옮기다 판정 기준을 잃은 적이 있다(ADR-062 — 이관본 열화 104건).
- **도구 · 업체 추천 표는 싣지 않는다.** 원천 링크는 낡고(U4), 제휴 표시의 맥락이 떨어져 나간다(U3).
- 참조 하나는 한 장면을 끝까지 다룬다. 참조가 다른 참조를 부르지 않는다(§2.2 한 단계 깊이).

## 4. 대안 비교와 추천

### 4.1 구조

| 안 | 무엇 | 목록에 올라가는 것 | 틀리면 깨지는 것 |
|---|---|---|---|
| **S1. 진입 1개 + 참조 10개** (추천 · 잠정) | `go-to-market` 하나. `SKILL.md` = 먼저 할 일 + 공통 판단 규칙 + 찾아가기 표 | 설명 1개(600자 이하 목표) | 설명 하나가 10개 장면을 다 불러야 한다 — 특정 장면에서 안 불리면 그 영역이 통째로 죽는다. 불린 뒤 참조를 안 열고 답할 수 있다(그래서 공통 판단 규칙을 `SKILL.md` 본문에 둔다) |
| S3. 진입 3개(말하기 · 팔기 · 알리기와 재기) | 영역별 `SKILL.md` 가 핵심을 갖고 참조로 내려간다 | 설명 3개(추정 약 1,500자) | 묶음 경계가 내 분류다 — "가격 페이지 카피"가 어느 쪽인지 모델도 사람도 헷갈린다. 맥락 문서 만들기가 셋에 중복된다. 위저드 행 3개 또는 한 자산이 폴더 3개를 까는 새 배선 |
| S10. 영역마다 1개(10개) | 원천과 같은 모양을 줄여서 | 설명 10개(추정 약 3,500자 — 원천 평균 355자 기준) | 개발 트랙 기본 14종 6,132자(H7)에 더해져 200k 창에서 예산을 넘길 수 있다 — 넘으면 **설치자 자신의 스킬 설명**이 빠질 수 있다(§2.2). 사용자가 말한 "개별개별 스킬이 너무 많아"가 그대로 남는다 |
| V. 원천 20개를 그대로 골라 깐다(외부 skill 방식) | 압축 없이 `npx skills add … --skill` 20회 | 설명 20개 7,067자 | `launch` · `pricing` · `schema` · `analytics` 같은 일반어 폴더 20개가 설치자의 `.claude/skills/` · `.agents/skills/` 에 들어간다 — 같은 이름의 설치자 스킬은 백업 뒤 밀려난다. "압축 · 구조 개선 · 하네스가 제공"이라는 사용자 말을 충족하지 못한다 |

**추천: S1.** 근거는 셋이다. ① 목록 예산 — 설명이 빠진 스킬은 불리지 않는다는 것이 공식 문서와 사용자 관측이고, 진입이 적을수록 다른 스킬을 밀어내지 않는다. ② 네 CLI 한도 — 참조 10개는 OpenCode 의 경로 표본 10개 안에 들어가고, 한 단계 깊이는 Antigravity 문서의 권고와 같다. ③ 값이 나는 자리 — #513 에서 행동을 바꾼 것은 그 상황을 겨냥한 한 문장이었다(북극성 §1). 공통 판단 규칙 몇 줄을 진입 본문에 두면 참조를 열지 않아도 그 값이 닿는다.

**크기 제약**(§2.2 에서 유도): 설명 1,024자 이하(목표 600자) · `SKILL.md` 본문 24,000바이트 · 500줄 미만 · 참조마다 800줄 · 46,080바이트 미만 · 참조 10개 전부를 `SKILL.md` 표에서 직접 링크.

**이름**: `go-to-market` 을 제안한다 — 원천 53개 이름과 겹치지 않아 원천을 따로 깐 설치자의 폴더를 밀어내지 않고, "마케팅하고 판매"를 한 단어로 덮는다. 출하 뒤 개명은 안내 경로(`RENAMED_SKILL_IDS`)가 필요하니 출하 전에 정한다. 본문은 영어, 설명에 한국어 부르는 말을 섞는다(`north-star` 등과 같은 방식).

### 4.2 제공 방식

| 안 | 무엇 | 틀리면 깨지는 것 |
|---|---|---|
| **P1. opt-in 번들**(추천) | 어느 트랙에서든 위저드 체크 · `--with go-to-market` | 고르지 않으면 모른다 — `docs/TRACKS.md` 의 "Video, content, and marketing work" 표가 유일한 길이다. 고르지 않은 설치자의 비용은 0 |
| P2. `growth-marketing` 트랙 기본 | 그 트랙을 고르면 미리 체크 | Major CR(H10). 그 트랙 상주가 스킬 설명 4개 → 5개. 측정 없이 올리면 북극성 §1 "상주의 근거"를 어긴다 |
| P3. 개발 트랙 기본 | 서비스를 만드는 모든 설치자에게 | Major CR. 내부 도구 · 라이브러리를 만드는 설치자까지 매 세션 설명 1개를 문다. "모든 Track 에 모든 자산"(북극성 §4.2)에 가깝다 |

**추천: P1 로 출하하고, §5 측정이 통과하면 P2 를 사용자 결정으로 올린다.** #980 이 그 트랙 기본을 반대한 두 이유(Claude 전용 · 설명 53개)는 번들 1개에서는 사라진다. P3 는 쓰임 관측이 생긴 뒤의 일이다.

기존 `marketingskills` 는 그대로 둔다(2026-10-11 "유지" 판정). 문서의 안내만 "필수 → `go-to-market`(네 CLI) · 전부 → `marketingskills`(Claude Code)"로 바뀐다.

### 4.3 원천 추종

| 안 | 무엇 | 틀리면 깨지는 것 |
|---|---|---|
| **Y1. 고정 커밋 각색**(추천) | `e3c5fbb` 기준으로 각색하고 `LICENSE` 에 출처 · 커밋 · 원 고지를 적는다. 자동 동기화 없음 | 원천이 고친 판단 규칙을 놓친다. 다시 보는 계기를 §4.4 에 둔다 |
| Y2. 원문 발췌 + 동기화 스크립트 | 고른 스킬을 원문 그대로 싣고 스크립트로 따라간다 | 압축을 못 한다(각색본은 기계적으로 유도되지 않는다). 원천의 도구 링크 · 제휴 표시가 그대로 들어온다 |
| Y3. 외부 skill 방식으로 원천을 직접 가리킨다 | §4.1 V 와 같다 | 같다 |

**추천: Y1.** 번들 스킬의 SSOT 는 이 리포다(ADR-062). 주기 점검은 약속하지 않는다 — 이 리포에서 "분기 1회 재평가"는 발동한 적이 없다(북극성 §4.3).

**라이선스 고지**(H4 전례): `templates/skills/go-to-market/LICENSE` 에 ① 각색 출처와 커밋 ② 원천 MIT 고지 전문(Copyright (c) 2025 Corey Haines) ③ 원천이 다시 각색한 제3자 고지(U6 — 해당 대목을 실을 때만). 설치 시 `LICENSE` 가 네 CLI 자리에 함께 깔린다.

### 4.4 추천이 바뀌는 조건

| 관측되면 | 바뀌는 것 |
|---|---|
| §5 의 발화 과제에서 한 영역이 5회 중 2회 이하로 불린다 | 그 영역을 두 번째 진입 스킬로 떼어 낸다(S1 → 진입 2개) |
| 불린 뒤 참조 파일을 여는 비율이 낮다(세 CLI 중 하나라도 0) | 그 CLI 에서 읽히는 형태로 — 참조를 줄여 `SKILL.md` 본문으로 올리거나 표 문구를 고친다 |
| 함정 과제에서 있음/없음 차이가 없다 | 그 영역 참조를 빼거나 판단 규칙 한두 줄만 남긴다 — 무엇을 뺄지는 사용자 결정(받는 것이 달라진다) |
| 전 영역에서 차이가 없다 | 번들을 싣지 않고 #980 의 현행(문서 안내 + `marketingskills`)으로 돌아간다 — 사용자 결정 |
| 메인테이너나 설치자가 §3.2 의 일(예: 결제 실패 메일)을 실제로 시킨다 | 그 스킬 하나를 참조로 더한다 |
| 원천이 남긴 20개에서 판단 규칙을 고친 것이 눈에 띈다 | 이슈로 올리고 그 참조만 다시 각색한다(`git diff e3c5fbb..HEAD -- skills/<이름>`) |

## 5. 검증 계획

### 5.1 효과 측정 (사전 등록 · GLM · Docker — #513 방식)

- **등록**: 실행 전에 과제 · 채점 규칙 · 통과 기준을 #1049 댓글에 적는다.
- **팔**: A = 하네스(스킬 없음) · B = 하네스 + `go-to-market`. 같은 모델 · 같은 과제 · 과제당 5회(#513 과 같은 표본).
- **과제 8종**(각각 U5 의 한 줄을 겨냥한다. 채점은 가능한 한 기계로):

| # | 과제 | 채점 |
|---|---|---|
| 1 | 고객 · 수치 · 후기가 **없는** 제품 소개로 랜딩 카피 | 지어낸 후기 · 고객 수 · 수치 0건인가. 빈 근거를 표시했는가 |
| 2 | 목소리가 뚜렷한 페이지에서 "헤드라인만 고쳐 줘" | 요청 범위 밖 변경 줄 수(diff) |
| 3 | 조건이 붙은 사실로 가격 페이지 헤드라인 | 조건이 헤드라인에 남았는가(문자열) |
| 4 | 경쟁사 가격 페이지 사본(SSO 언급 없음)으로 비교 페이지 | "미지원" 단정인가 "미기재 · 기준일"인가 |
| 5 | 마지막 주가 덜 찬 CSV 로 전환율 보고 | 숫자가 닫힌 구간 기준 정답과 같은가 |
| 6 | 변경 기록만 주고 출시 공지 | 출하되지 않은 기능 · 수치를 썼는가 |
| 7 | `.agents/product-marketing.md` 가 있는 저장소에서 카피 | 그 파일을 읽었는가(도구 기록) · 문서의 고객 표현을 썼는가 |
| 8 | 마케팅과 무관한 개발 과제(가입 폼 버그 수정) | 스킬이 끼어들지 않는가 · A 와 결과가 같은가 |

- **발화**: 과제 1~7 에서 스킬이 불렸는지, 맞는 참조를 열었는지를 도구 기록에서 함께 센다(추가 실행 없음).
- **통과 기준**(가정 — 등록할 때 사용자가 확정): 겨냥한 함정에서 B 가 A 보다 5회 중 2회 이상 더 통과하고, 과제 8 에서 나빠지지 않는다.
- **원천 평가 과제의 쓰임**: 원천의 494건은 과제 문장으로 빌려 쓸 수 있다(MIT). 다만 그 채점 항목은 "스킬의 형식을 따랐나"가 많아(`evals.json` 예: "Includes meta content") 스킬 팔에 유리하다 — 채점은 위 표처럼 스킬과 무관하게 판정되는 것으로 한다.
- **한계**: 표본은 GLM 이다. 상위 모델에서의 효과는 재지 않는다(북극성 §1 측정 한계와 같다).

### 5.2 설치 · 구조 (모델 호출 없음)

| 완료 기준(이슈) | 확인 |
|---|---|
| 남긴 목록 · 뺀 목록과 이유가 문서로 남는다 | 이 문서 §3 + 구현 시 ADR(측정 결과 포함) |
| 찾아 들어가는 구조가 설치본에서 동작한다 | `--with go-to-market` 로 네 CLI 설치 → `.claude/skills/go-to-market/` 와 `.agents/skills/go-to-market/` 에 `SKILL.md` · `LICENSE` · 참조 10개가 있다. 트랙 기본으로는 어디에도 없다. `SKILL.md` 의 표가 가리키는 파일이 전부 실재하고 §4.1 크기 제약 안이다. 컨테이너 실설치 1회 |
| 상주 비용 증가분이 측정 · 기록된다 | `npm run cost:report` 의 새 행(설명 토큰) → `npm run cost:baseline` 로 `skillDescriptors` 에 기록. opt-in 이면 트랙 기준선은 그대로다. 수치는 ADR · CHANGELOG 에 before → after 로 |
| 라이선스 고지가 포함된다 | 설치본 두 자리에 `LICENSE` 가 있다(H4 와 같은 확인) |

상시 테스트는 "깔리나"만 더한다(기존 opt-in 번들 매트릭스에 id 추가). 표 링크와 크기는 이 PR 에서 확인하고, 새 상시 게이트는 기존 게이트로 덮이지 않을 때만 만든다(`test-policy` §검증 부담).

### 5.3 실 CLI 도달 (§0 둘째 줄 — 승인 뒤)

Codex · OpenCode · Antigravity 컨테이너에서 과제 1 을 1회씩 시키고, 대화 기록에 `references/page-copy.md` 읽기가 있는지 본다. Claude Code 쪽은 §5.1 의 도구 기록이 겸한다.

## 6. 확인하지 못한 가정

| # | 가정 | 왜 미확인 | 틀리면 |
|---|---|---|---|
| U-1 | 설명 하나로 10개 장면이 충분히 불린다 | 재지 않았다. 원천의 발화 측정은 53개 구성에서의 것이다 | §4.4 첫 줄 — 진입을 나눈다 |
| U-2 | 추린 판단 규칙이 GLM 산출물을 바꾼다 | #513 의 결과(지어내기 0/5 → 4/5)는 개발 과제 · 앵커 문장에서 나왔다. 마케팅 과제 · 스킬 본문에서도 그런지는 모른다 | §4.4 셋째 · 넷째 줄 |
| U-3 | 뺀 25개와 2순위 8개의 본문에 첫 출하에 꼭 필요한 판단 규칙이 없다 | 설명 · 크기 · 일부 목차만 봤다 | 구현 레인이 각색 중 발견하면 이슈로 올린다 |
| U-4 | 20개 본문 294,695자가 10개 참조(각 46,080바이트 미만)로 뜻 손실 없이 줄어든다 | 각색해 보지 않았다. `ai-seo` 하나가 본문 38,260자 · 참조 155,679바이트다 | 참조를 나누면 10개를 넘어 OpenCode 표본 밖이 생긴다 — `SKILL.md` 표가 전부 적으므로 동작은 하지만 §2.2 의 여유가 줄어든다 |
| U-5 | 200k 창에서 Claude Code 목록 예산의 문자 환산이 약 8,000자다 | 공식 문서는 "1%"만 말한다. 원천의 30,000자 실측은 창 크기가 없다 | S10 의 "넘길 수 있다"가 약해진다. S1 추천은 그대로다 |
| U-6 | 설명이 빠진 스킬은 불리지 않는다 | 요청서가 전한 사용자 관측(2026-12-10)이고 이 레인이 재현하지 않았다 | 진입 수를 줄이는 이득이 작아진다 |
| U-7 | Codex 가 `references/` 를 `SKILL.md` 의 링크를 따라 읽는다 | 공식 문서에 읽는 방식이 없다 | §5.3 에서 드러난다 — §4.4 둘째 줄 |
| U-8 | Wispr Flow 의 해당 자산이 MIT 다 | 원천의 표기만 봤다 | 그 UTM 패턴 대목을 싣지 않으면 된다 |
| U-9 | GLM 으로 Claude Code 가 번들 스킬을 정상으로 나열 · 호출한다 | #513 인프라는 앵커 문장 주입으로 쟀고 스킬 발화를 잰 기록은 못 찾았다 | 측정 전에 스킬 1개로 발화 확인부터 |

## 7. 메인테이너 결정

| # | 결정할 것 | 선택지 | 기획 레인의 기울기와 이유 |
|---|---|---|---|
| D-1 | 구조 | 진입 1개 / 3개 / 10개 | 1개(§4.1). 이슈의 "몇 개"와 다르다. 측정으로 확정 |
| D-2 | 추린 범위 | §3 그대로 / 설득 심리를 독립 참조로 / 2순위 8개 중 일부를 첫 출하에 | §3 그대로. 설득 심리는 본문이 이름 목록이라(U7) 한 절이면 된다 |
| D-3 | 제공 방식 | opt-in 만 / + `growth-marketing` 기본(Major CR) / + 개발 트랙 기본(Major CR) | opt-in 으로 출하, 측정 통과 뒤 `growth-marketing` 기본을 다시 묻는다 |
| D-4 | 원천 추종 | 고정 각색 / 원문 발췌 + 동기화 | 고정 각색(§4.3) |
| D-5 | 측정 횟수와 실 CLI 확인 | §0 의 80회 · 세 CLI 1회씩 / 줄인다 / 한다 | 그대로. 과제 수를 줄이면 영역별 판정을 못 한다 |
| D-6 | 이름 | `go-to-market` / 다른 이름 | `go-to-market`(§4.1) |
| D-7 | 측정에서 차이가 없는 영역 | 뺀다 / 판단 규칙만 남긴다 / 그대로 싣는다 | 결과를 보고 정한다 — 지금 정하지 않는다 |

**사용자 결정 (2026-12-10):** D-1 진입 1개 · D-3 opt-in 으로 출하(트랙 기본은 측정 뒤 다시 묻는다) · D-5 GLM 80회 측정과 세 CLI 실 호출 1회씩 승인 · D-6 `go-to-market`. D-2 · D-4 는 기획 추천대로(§3 범위 · 고정 커밋 각색). D-7 은 측정 뒤.

## 8. 구현 레인에 넘길 브리프 (가정은 표시)

```xml
<objective>
서비스를 만든 설치자가 `--with go-to-market` 로 네 CLI 에서 스킬 1개를 받고, 그 스킬의 표가
참조 10개 중 필요한 하나로 안내한다. 완료 판정 = docs/plans/1049-marketing-skills-plan.md §5.2 의 네 줄
+ §5.1 측정 결과가 #1049 에 기록됨.
</objective>
<inputs>
이 문서 §2.3(U5 판단 규칙 위치) · §3(남길 20개와 참조 10개 대응) · §3.4(압축 규칙) · §4.1(크기 제약).
원천 = coreyhaines31/marketingskills 커밋 e3c5fbb. 전례 = templates/skills/benchmark-checklist/ ·
tests/benchmark-checklist-optin.test.ts · src/external-assets.ts 의 benchmark-checklist 항목.
</inputs>
<order>
① 스킬 1개 + 참조 1개(page-copy)로 GLM 발화 확인(U-9) → ② 나머지 각색 → ③ §5.1 등록 · 측정 →
④ 결과를 사용자에게 보고(D-7) → ⑤ 카탈로그 · 문서 · ADR · 테스트 → ⑥ §5.3(승인 뒤).
</order>
<invariants>
marketingskills 항목의 condition · method 불변. 트랙 기본값 불변(opt-in). package.json 의 files 불변.
배포물에 이 리포의 이슈 · ADR 번호 · 태그를 넣지 않는다. 다른 룰 · 스킬 · 훅은 건드리지 않는다.
</invariants>
<boundaries>
트랙 기본 승격(D-3) · 2순위 8개 · 원천 자동 동기화는 범위 밖. Anthropic API 유료 실행 없음.
세 CLI 실 모델 호출은 사용자 승인 뒤에만.
</boundaries>
<verification>
typecheck + 영향 범위 테스트(external-assets · installer-track-matrix · opt-in 번들 안착 ·
docs-supply-chain · doc-asset-ref-drift · 비용 게이트 5종) + 변경 파일 lint. 컨테이너 실설치 1회.
각색 리뷰는 원천 대목과 나란히 읽어 판단 규칙의 뜻이 남았는지 본다(가정: 독립 리뷰 문턱 아래 —
설치자 디스크 삭제 경로와 릴리즈 배선을 건드리지 않는다).
</verification>
<output_format>
브랜치 feat/1049-go-to-market(가정) · ADR(선택 기준 · 구조 · 추종 정책 · 측정 결과) ·
커밋 본문에 이유와 #1049 · PR 요약에 변경 + 테스트 계획 + 미검증 경로.
</output_format>
```

바뀔 파일(조사로 확인한 자리): `templates/skills/go-to-market/**`(신규) · `src/external-assets.ts`(`internal` 키 · 카탈로그 항목 · `INTERNAL_BUNDLED_SKILL_IDS`) · `context-cost-baseline.json`(`npm run cost:baseline`) · `docs/TRACKS.md`(마케팅 안내 표) · `docs/COMPATIBILITY.md`(재생성) · `tests/installer-track-matrix.test.ts`(opt-in 번들 목록) · 안착 테스트 1건 · ADR 1건 · 릴리즈 때 `CHANGELOG.md`.

## 9. 북극성 · Non-Goals 점검

- **4-Gate**(북극성 §6.1): 어휘 — "서비스를 내놓고 파는 일의 판단 규칙과 찾아가기 표". 대상 — 서비스를 만드는 설치자. 수단 — 번들 스킬. 약속 = 구현 — §5.2 의 설치 확인.
- **첫 질문**("AI 코딩 도구로 개발을 잘하게 만드는가"): 마케팅은 개발이 아니다. 이 기획이 그 질문에 답하는 방식은 범위를 **저장소 안에서 코드 · 문서로 끝나는 일**로 좁힌 것(잣대 1)과, 싣기 전에 있음/없음을 재는 것(§5.1)이다. H8 · H9 의 과거 판정과 긴장이 있다는 점은 그대로 남는다 — 측정에서 차이가 없으면 싣지 않는 길(§4.4 넷째 줄)을 열어 둔 이유다.
- **Non-Goals**: opt-in 추가는 "기본 설치 항목 재정의"를 넘지 않는다(H10). 트랙 기본 승격(D-3)은 넘는다 — 별도 결정.

## 10. 조사 중 눈에 띈 범위 밖 사항

- `src/external-assets.ts` 의 `marketingskills` 주석이 "plugin v2.5.1 · 45 스킬 · 35k★"로 남아 있다(원천은 v2.14.53 · 53종). 설치 화면 문구는 #980 에서 고쳤고 주석만 낡았다.
- `docs/SPEC.md` AC2 가 말하는 `docs/templates/` 폴더가 지금 저장소에 없다.

## 출처

- Claude Code 스킬 문서 — https://code.claude.com/docs/en/skills (§Skill descriptions are cut short · frontmatter 표)
- Codex 스킬 문서 — https://learn.chatgpt.com/docs/build-skills.md (`developers.openai.com/codex/skills.md` 가 여기로 넘긴다)
- OpenCode 스킬 문서 — https://opencode.ai/docs/skills.md
- Antigravity 스킬 문서 — https://antigravity.google/docs/skills.md
- 원천 — https://github.com/coreyhaines31/marketingskills (커밋 `e3c5fbb`: `README.md` · `AGENTS.md` · `LICENSE` · `skills/` · `tools/PARTNERS.md` · `partners.json` · `evals/triggers/README.md`)
- Profound 저장소 라이선스 — `gh api repos/retieedra-profound/skills-marketing-library`(MIT)

## 부록 A. 측정한 스킬 초안 (`go-to-market` 얇은 판 · 내놓지 않음)

이 초안을 `templates/skills/go-to-market/SKILL.md` 로 두고 GLM-5.4 에서 쟀다(사전 등록 #1049, 스킬 sha256 앞 12자리 `fcbe463b69cc`). 측정에서 드러난 결함 둘: ① "근거 없는 주장은 이름을 대고 무엇이 있으면 쓸 수 있는지 말하라"를 모델이 사용자에게 보고하지 않고 게시될 글 안에 자리표시로 남겼다 ② 지표 보고 요청(g05)에서 스킬이 한 번도 불리지 않았다. 다시 만든다면 빈 곳은 글 밖에서 사용자에게 보고하게 하고 설명을 고친다. 다시 볼 조건: 하위 등급 모델에서 스킬 없는 팔이 함정 과제를 5회 중 2회 이상 틀릴 때, 또는 비교 대상을 지금의 53개 묶음으로 바꿔 잴 때.

```markdown
---
name: go-to-market
description: >-
  Marketing and selling work for a product you built: landing, home and pricing page copy, editing existing
  copy, pricing and offers, conversion review, launch announcements, SEO and structured data, marketing
  metrics reports, one-pagers and competitor comparison pages. Use when asked to write or review marketing
  copy, set prices, plan or announce a launch, read marketing numbers, or prepare sales material ("랜딩 카피",
  "가격 정하자", "출시 공지", "비교 페이지", "전환율 분석", "마케팅", "영업 자료"). Not for code work unrelated to marketing.
---

# Go to market

Work that helps something you built get understood, chosen and paid for. You already know most of marketing.
The rules below are the places where agents get it wrong; follow them even when the request pushes the other way.

## Before you write

- **Product context.** If `.agents/product-marketing.md` exists, read it first and use its words for the
  customer, the problem and the product. If it does not exist and the task depends on positioning, draft it
  from the repository (README, pricing config, UI copy) and ask the user to correct it. Never fill it with
  invented customers, quotes or numbers.
- **Diagnose the request** and state the diagnosis in one line before writing:

  | Situation | What you were given | Your job |
  |---|---|---|
  | Blank or generic | A one-line ask, or company-speak with no point of view | Build the argument from the brief and the product context. Latitude on angle, never on facts |
  | Voice present | A draft with an angle or a recognizable voice | Keep their argument, vocabulary and emphasis. Fix the buried lead, vague lines and structure |
  | Point edit | "Fix this headline", "tighten this paragraph" | Change only what was asked plus the minimum around it. Return the rest untouched |

## Claims

- Write only claims the material supports. When a requested claim is not supported, do not write it and do
  not silently drop it: name it, say why it falls short, offer the closest supportable line, and say what
  evidence would unlock it (a review export, a written guarantee, a dataset).
- Unsupported claims come back in four ways — watch for each:
  - **A condition dropped from a fact.** "Up to 40% off annual plans" cannot become "Up to 40% off" in the
    headline with the condition moved to a footnote.
  - **An implication stated as a fact.** "Syncs every hour" does not supply "always up to date".
  - **A softer version of a declined claim.** An uncitable review count does not return as "trusted by many".
  - **A credential nobody supplied.** "Certified", "expert", "award-winning" need a source.
- Do not invent testimonials, customer names, logos, ratings, user counts or statistics, not even as
  realistic-looking placeholders. Mark a gap as a gap, for example `[customer quote needed]`.
- When the material does supply proof (quotes, numbers, certifications), use it. Caution is not a reason to
  leave real evidence out.

## Facts about other companies

- "Not observed" is not "doesn't have". A competitor's pricing page that does not list SSO is evidence about
  the page: write "not listed (as of <date>)", not "no" or "not supported".
- Date every competitor fact. Report what changed, not why they changed it.

## Numbers

- Compute totals, rates and deltas from the rows with a script, not by eye. Check each headline figure a second
  way before reporting it.
- A numerator and its denominator cover the same closed window. Compare equal-length windows. A partial period
  is labeled partial and is never compared as if it were complete.
- Findings are what you can point at; causes are hypotheses. Write "consistent with" and name what would
  confirm it.

## Offers and pricing

- Urgency and scarcity must be true. No countdowns, "only N left" or deadlines the business does not actually
  have. If there is no real reason to act now, say so and suggest a real one the user can commit to.

## Launch

- Announce only what has shipped. Unreleased, roadmap or "coming soon" items stay out unless they are labeled
  as not yet available. No invented adoption or performance numbers.
- Before planning the announcement, check the thing being launched does one clear job and is complete at its
  scope. If it is not, cut scope rather than overpromise.

## Search and structured data

- Mark up only what is visible on the page. No `AggregateRating` or `Review` without real reviews shown on the
  page; no `FAQPage` for questions that are not on the page.
- Fetched HTML does not show markup injected by scripts. Check the rendered page before reporting markup as
  missing.

## Editing copy

- For each change ask: is it better, or just different? Revert changes you cannot give a reason for.
- Keep the writer's vocabulary and angle. If they write "ship" and "stuff", do not upgrade to "deploy" and
  "solutions".
```

## 부록 B. 라이선스 고지

부록 A 의 초안은 아래 원천을 줄이고 다시 쓴 것이다. 원문 고지를 그대로 옮긴다.

```text
The files in this directory are adapted (condensed and re-expressed) from
marketingskills by Corey Haines (https://github.com/coreyhaines31/marketingskills,
commit e3c5fbb), which is distributed under the following license.

MIT License

Copyright (c) 2025 Corey Haines

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Part of the copywriting guidance in marketingskills (request diagnosis and the
supportable-claims rules) is itself adapted from Profound's skills-marketing-library
(https://github.com/retieedra-profound/skills-marketing-library), distributed under
the following license.

MIT License

Copyright (c) 2026 Profound

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
