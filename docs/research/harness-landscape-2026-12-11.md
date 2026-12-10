# 하네스 동향 · 방향성 · 객관성 리서치 (2026-12-11)

> 사용자 요청 2026-12-11: "/deep-research 통해서 최근 에이전트 하네스에 대한 리서치를 하고 uzys-agent-harness의 방향성 및 개선해야할 점 객관성을 어떻게 가져갈지 리서치하고 이를 기반으로 나랑 논의하 개선해야할 것들을 기획하고 이를기반으로 계획하자 깃헙이슈+마일스톤 생성"
>
> 방법: `deep-research` 워크플로(검색 5갈래 → 출처 24개 → 주장 119개 → 상위 25개를 3표 반박 검증, 22 확인 · 3 기각). 아래는 워크플로 산출을 손대지 않고 옮긴 것이다. F12 이후(합성)와 uzys 시사점은 추론이다. 논의 · 결정은 이 문서가 아니라 계획 문서와 이슈에 둔다.

## 요약
2025–2026년 동향은 “모델 세대가 바뀔 때마다 하네스를 다시 맞춘다”로 모입니다. Anthropic은 Opus 5와 Fable 5.2 지침에서 이전 모델용 검증·재확인·조심 지시와 강한 어조를 지우거나 다시 시험하라고 공식 권고합니다. OpenAI 내부 팀은 큰 AGENTS.md를 약 100줄짜리 목차와 기계적 검사로 바꿨습니다. superpowers·BMAD·ECC는 매 세션 읽히는 부분과 성과가 없는 자산을 덜어냈습니다. 효과 연구를 보면 컨텍스트 파일을 넣으면 에이전트가 지시를 충실히 따르지만 성공률은 유의하게 오르지 않고, 비용은 20% 넘게 오릅니다(ETH, 4개 모델). 무작위로 고른 규칙이 큐레이션한 규칙만큼 점수를 올렸다는 위약성 결과도 있습니다(Opus 4.6, 방향성만 유의). 그래서 “지시의 내용이 효과를 냈는가”를 가르려면 위약 팔이 필요합니다. uzys의 방향(관측된 효과가 있을 때만 상주, 모델이 발전하면 덜어냄, 비가역 손상만 강제)은 이 흐름과 일치하므로 유지할 것을 권합니다. 다만 편입 기준을 “행동이 바뀐다”에서 “설치자가 겪는 실패나 비용이 줄었다”로 좁히고, 위약 팔 추가 → Opus·Fable 급과 CLI별 재측정 → 상주 문안 점검 → 공시 형식 표준화 순으로 진행할 것을 제안합니다. 벤더가 말하는 “품질 손실 없음”은 수치가 공개되지 않은 주장입니다. 객관성 측정 방법 중 LLM 판정 신뢰도, 텔레메트리, 오염 통제는 이번 조사에서 검증된 출처가 없어 일반 방법론 수준에 그칩니다.

### F1 [high] vote=3-0 (Fable 5.2) · 2-1, 3-0, 2-1 (Opus 5 검증·재확인) · 3-0 (Opus 4.5/4.6 어조)
[동향·벤더] Anthropic은 모델 세대가 바뀔 때마다 이전 모델용 지시, 스킬, 에이전트 파일, 메모리, 하네스 문구를 다시 읽고 더 이상 도움이 안 되는 줄은 지우거나 다시 시험하라고 공식 권고한다. 방향은 일괄 축소가 아니라 다시 맞추기다. 모델이 이제 스스로 하는 일(자기 검증, 재확인, 적극적 도구 사용 독려)에 대한 지시는 빼고, 새로 생긴 경향(작업 범위 확장, 과도한 위임, 조기 중단)에는 새 지시를 더한다.
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
EV: 검증된 사실: (1) Fable 5.2 지침: “In Anthropic’s testing, some instructions and interventions designed for earlier models raised cost, caused side effects, or no longer had an effect.” 대상은 Fable 5.1·Opus 5.5용 시스템 프롬프트, 스킬, 에이전트 파일, 메모리, 노트이고, 처방은 읽어 보고 제거하거나 시험하는 것이다. 같은 페이지의 자체 시험 예: 모델에 보여 주던 큰 토큰 예산을 지우니 같은 성능에 비용이 줄었다. “treat that answer as done” 줄은 모델이 자기 오류를 덜 지적하게 만드는 부작용을 냈다. 상시 위임 지시는 과도한 위임을 불렀다. (2) Opus 5 지침: “include a final verification step”, “use a subagent to verify” 같은 지시와 별도 검증 단계를 더하는 옛 하네스 골격을 지우라고 한다(“cause over-verification… removing them reduces wasted tokens with no loss in quality”). “double-check your answer” 같은 재확인 지시도 “add cost without improving results”. 일반 지침 페이지: “On Claude Opus 5, remove these instructions rather than rewriting them.” (3) Opus 4.5/4.6: 시스템 프롬프트에 더 민감해서 “CRITICAL: You MUST use this tool” 같은 어조는 과발동을 부를 수 있으니 누그러뜨리고, 철저함이나 적극적 도구 사용을 부추기던 지시는 줄이라고 한다. ‘다시 맞추기’라는 근거: 같은 Opus 5 페이지가 작업 범위 확장 억제와 서브에이전트 상한을 새로 권하고, Opus 5.5 페이지는 조기 중단 방지 지시를 새로 권한다. 한계: “품질 손실 없음”은 벤더의 주장이고 수치나 평가 세부는 공개되지 않았다.

### F2 [high] vote=3-0 (모델별 측정 원칙) · 2-1 (Opus 5 예외 조항)
[동향·효과] 같은 장치라도 모델, 등급, effort에 따라 처방이 정반대로 갈린다. 벤더는 특정 모델을 지목한 기법은 그 모델에서 잰 결과로 보고, 다른 모델에 쓰기 전에 자체 평가로 시험하라고 명시한다. 그러므로 하네스 효과는 모델별로 따로 재야 한다(이 마지막 문장은 추론이다).
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5
EV: 검증된 사실: 일반 원칙 절에 “Treat a technique that names a model as measured on that model. Before you apply it to another model, test it against your own evaluations.”라고 적혀 있다. 대표 사례는 검증 지시다. 일반 지침은 현행 모델 전반에 자기 점검 지시를 권하고, Opus 5만 예외로 삭제를 권한다. 반대로 Sonnet 5.5(낮은 effort에서 확인 없이 변경을 완료로 보고함)와 Haiku 5.5(낮은·중간 effort)에는 코딩 에이전트에 검증 지시를 넣으라고 권한다. 이는 검증 레인이 같은 문서군에서 확인했다. 도구 사용도 갈린다. Opus 4.5/4.6에는 과발동 경고가 붙고, Opus 4.8 지침은 도구 호출보다 추론을 선호하는 경향을 지적한다. OpenAI의 GPT-5 지침도 모델마다 평가로 프롬프트를 다시 맞추라고 권한다(검증 레인의 보조 확인). 함의(추정): uzys의 GLM-5.3·5.4 측정 결과를 Opus·Fable 급이나 각 CLI의 기본 모델에 그대로 옮겨 쓸 수 없다.

### F3 [medium] vote=3-0
[동향·역효과] 메모리, 노트, 지시 파일에 조심하라는 지시가 쌓이면 Fable 5.2는 이를 충실히 따르다가 불필요한 승인을 요청한다. Anthropic은 이 현상을 주로 여러 에이전트가 함께 일할 때 관측했다. 처방은 네 가지다: 이유가 사라진 조심 지시 삭제, 승인이 필요 없는 단계를 명시적으로 나열, 불필요한 중단 조건 제거, ‘never’가 든 절대 규칙을 범위와 이유를 붙여 다시 쓰기. 위험하거나 되돌릴 수 없는 행동의 확인 단계는 유지하라고 함께 권한다.
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2
EV: 검증된 사실: “Cautious instructions can build up from past sessions through memory, notes, and instruction files… asks for unnecessary approval. In early testing, Anthropic saw this mostly when several agents worked together… The model treats an instruction that contains never as absolute.” 예시는 ‘never delete files’ 대신 ‘ask for approval before deleting files’다. 같은 지침에 “Keep your own confirmation step for risky or irreversible actions”라는 단서가 있다. 한계: 벤더 문서 하나뿐이고 이 절에는 수치가 없다(‘early testing’). 대상은 Fable 5.2(와 Mythos 5.2)이지 모든 신모델이 아니다. 한 3자 요약은 ‘never retry’ 메모가 있으면 재시도가 10회 중 약 4회로 줄었다고 전하지만 검증되지 않았다.

### F4 [medium] vote=3-0 · 3-0
[동향·다중 에이전트] 서브에이전트와 별도 평가자는 항상 켜 두는 장치가 아니라 조건부 장치로 다뤄진다. Opus 5는 이전 모델보다 쉽게 일을 위임하므로, Anthropic은 위임할 시나리오를 명시하거나 결정적 상한을 걸라고 한다. 예시 지시는 ‘자기 작업을 검증하거나 재확인하는 데 서브에이전트를 쓰지 말라’다. Anthropic 하네스 글은 별도 평가자가 ‘현재 모델이 혼자서는 안정적으로 해내지 못하는 과제’에서만 비용값을 한다고 본다.
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 | https://www.anthropic.com/engineering/harness-design-long-running-apps
EV: 검증된 사실: “Delegation is worthwhile for genuinely independent, sizeable tracks of work, but it multiplies cost and time when applied to small tasks… give explicit guidance on which scenarios warrant delegation, or set deterministic caps.” Claude Code와 Agent SDK의 상한은 CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH, CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS, SDK의 max_budget_usd다. Agent SDK 문서에 따르면 기본값은 깊이 3, 동시 실행 20 이상, 예산 무제한이고 Claude Code v2.1.219 이상이 필요하다. 하네스 글(2026-03-24): 평가자는 “worth the cost when the task sits beyond what the current model does reliably solo”. Opus 4.6에서는 그 범위 안의 과제에 평가자가 불필요한 오버헤드가 됐다. 한계: 두 출처 모두 정성 서술이며 효과 크기나 표본이 없다. 같은 Opus 5 지침이 작성자-검증자 패턴의 효용도 언급하므로, 이를 ‘다중 에이전트를 쓰지 말라’로 읽으면 과잉 해석이다.

### F5 [medium] vote=3-0 · 3-0
[동향·제거 실례] Anthropic의 장기 실행 앱 하네스는 모델이 올라갈 때마다 부품을 걷어냈다. Sonnet 4.5의 ‘컨텍스트 불안’ 때문에 넣었던 컨텍스트 리셋은 Opus 4.5에서 통째로 뺐다. 스프린트 구조와 스프린트별 평가는 Opus 4.6에서 빼고 실행 끝의 단일 평가로 바꿨다. 저자는 ‘쓸 만한 하네스 조합의 범위는 모델이 좋아져도 줄지 않고 옮겨 간다’고 본다.
SRC: https://www.anthropic.com/engineering/harness-design-long-running-apps
EV: 검증된 사실(2026-03-24, Prithvi Rajasekaran): “Opus 4.5 largely removed that behavior on its own, so I was able to drop context resets from this harness entirely… I started by removing the sprint construct entirely.” 스프린트를 뺀 근거는 “There was good reason to expect 4.6 would need less scaffolding than 4.5 did.”이다. 글은 ‘하네스의 부품 하나하나가 모델이 혼자 못 하는 일에 대한 가정을 담고 있다’는 원칙도 적는다. 한계: 개발자 한 명이 앱 하나를 두고 쓴 서술이지 통제된 측정이 아니다. 이 글을 ‘부품을 하나씩 빼며 측정하라’는 방법론으로 요약한 주장은 검증에서 0-3으로 기각됐으므로 그렇게 인용하면 안 된다.

### F6 [medium] vote=3-0 · 3-0
[동향·OpenAI] OpenAI의 한 내부 팀은 큰 AGENTS.md 하나에 모든 지시를 담는 방식을 시도했다가 실패했다. 그 뒤 약 100줄짜리 AGENTS.md를 목차(지도)로 두고 세부 내용은 docs/에서 필요할 때 꺼내 읽는 구조로 바꿨다. 문서만으로 부족한 규칙은 커스텀 린터, 구조 테스트, CI로 옮겨 기계적으로 강제하고, 린트 오류 메시지에 수정 방법을 적어 에이전트 컨텍스트에 주입한다.
SRC: https://openai.com/index/harness-engineering/
EV: 검증된 사실(Harness engineering, Ryan Lopopolo, 2026-02-11): 실패 이유는 넷이다 — “Context is a scarce resource”, “When everything is important, nothing is”, “It rots instantly”, “It's hard to verify”. “A short AGENTS.md (roughly 100 lines)… serves primarily as a map… we treat it as the table of contents.” “we write the error messages to inject remediation instructions into agent context”, “Dedicated linters and CI jobs validate that the knowledge base is up to date, cross-linked, and structured correctly”, “When documentation falls short, we promote the rule into code.” 한계: 한 팀이 그린필드 프로젝트 하나에서 한 자기 보고다. 수치는 처리량(병합 PR 약 1,500건, 엔지니어당 하루 약 3.5건)뿐이고, 린터나 짧은 AGENTS.md의 효과를 대조한 실험은 없다. 산문(docs/)이 사라진 것이 아니라 린터가 그 문서를 검사한다.

### F7 [high] vote=3-0 · 3-0 · 3-0
[동향·공개 하네스] superpowers(별 약 336k)는 v6.1.0(2026-06-30)에서 매 세션 주입되는 부트스트랩을 줄였다. 현대 에이전트가 이미 따르는 CLI별 도구 매핑 표를 지웠고, Codex에서만 SessionStart 훅을 걷어냈다(Codex가 스스로 스킬을 안정적으로 발동한다는 판단). 행동을 형성한다고 보는 부분(Red Flags 합리화 표, 사용자 지시 우선 규칙)은 남겼다. 다음 판인 v6.2.0부터는 압축할 때마다 서브에이전트 프로브로 작은 시험을 하고 수치를 공시하기 시작했다.
SRC: https://newreleases.io/project/github/obra/superpowers/release/v6.1.0 | https://github.com/obra/superpowers/releases/tag/v6.1.0
EV: 검증된 사실(GitHub 릴리스와 커밋): “The using-superpowers bootstrap is injected into every session, so its size is paid for constantly.” SKILL.md는 5,899 B(v6.0.3)에서 3,063 B(v6.1.0)로 약 48% 줄었고, v7.0.2에서도 3,192 B로 다시 불어나지 않았다. “The verbose action-to-tool tables restated guidance modern agents already follow”라는 이유로 claude-code-tools.md와 copilot-tools.md를 지웠다(커밋 e7ddc25e). “Codex reliably triggers skills on its own, and the bootstrap hook made the UX worse rather than better”라는 이유로 hooks-codex.json을 지웠고, v6.1.1에서 ‘hooks: {}’로 보강했다. Claude Code의 SessionStart 훅은 유지하며 고쳐 쓰고 있다(CLI별로 판정). v6.2.0에서는 TDD 절 변경을 대조군 8/10 → 처리군 5/10 A/B로 Claude와 Codex에서 확인했다고 공시했다. 한계: v6.1.0의 축소와 훅 제거에는 측정이 없다(유지보수자 주장). 프로젝트 전체로는 다른 자산을 계속 더하고 있어 전반적으로 줄어든다는 증거는 아니다. v6.4.1에서 같은 이름의 claude-code-tools.md가 다른 내용(중첩 서브에이전트 안내)으로 돌아왔다.

### F8 [medium] vote=3-0
[동향·측정 후 제거] BMAD-METHOD(별 약 56k)는 v6.10.0(2026-07-03)에서 bmad-investigate 스킬을 은퇴시켰다. 틀 없이 그냥 조사한 것과 같은 결론을 더 비싸게 냈기 때문이다. 근거는 n=4 쌍대 비교라는 비공식 측정이고, 예상치 못한 발동과 사용자에게 보이는 내부 용어 누출도 이유였다. 같은 판에서, 콜드스타트 비용에 비해 얻는 것이 거의 없던 deletion-contract auditor 층도 은퇴시켰다.
SRC: https://newreleases.io/project/github/bmad-code-org/BMAD-METHOD/release/v6.10.0 | https://github.com/bmad-code-org/BMAD-METHOD/pull/2509
EV: 검증된 사실: 릴리스 노트 “It reached the same conclusions as plain investigation at higher cost; the case-file artifact didn't justify the overhead.” PR #2509에 따르면, C++ 코드베이스에 대한 실제 ‘왜’ 질문 4개를 같은 에이전트 둘이 각각 풀었더니 모든 쌍이 같은 답에 도달했다. 한 질문에서는 스킬 없이 푼 에이전트가 더 많이 찾았다. 스킬 쪽은 매번 비용이 약 1.5배, 시간이 약 2배 들었다. 다른 이유로는 “invoked unexpectedly in response to random questions”와 이슈 #2452의 용어 누출이 있다. 스킬은 추가(PR #2364, 2026-05-09)된 지 약 7주 만에 제거됐다. 한계: 저자 한 명, 코드베이스 하나이고 모델이 표기되지 않았으며 맹검이나 통계 검정이 없다. 같은 릴리스의 Edge Case Hunter ‘50%→100%’ 수치 주장은 검증에서 0-3으로 기각됐다.

### F9 [high] vote=3-0 · 3-0
[동향·대조군] ECC(구 everything-claude-code, 별 320.8k)는 2026년에도 카탈로그를 계속 키우는 최대주의 번들이다(스킬 142 → 249 → 328, 에이전트 72, 레거시 명령 shim 99). 그러나 매 세션 실리는 부분에 대한 정책은 줄이는 쪽이다. 명령은 호환용 shim으로 내리고 스킬을 우선한다. 2026-06 감사에서 기본 MCP 6개를 chrome-devtools 하나로 줄였다. 룰은 ‘항상 로드되는 컨텍스트’이므로 common과 실제로 쓰는 스택 팩 하나로 시작하라고 권한다.
SRC: https://github.com/affaan-m/ECC
EV: 검증된 사실(2026-12-10 기준 README와 GitHub API, 저장소 트리 개수와 일치): “Access to 72 agents, 328 skills, and 99 legacy command shims”(v2.0.0에서는 281/67/94). “ECC ships exactly one default connector (chrome-devtools)… the June 2026 audit that retired the previous six defaults”. MCP 정책 문서: “Tool schemas load into every session; each default connector taxes every user's context window whether they use it or not”. “Rules are always-loaded context, so begin with common and one pack for the stack you actually use.” 대부분의 대상에서 기본 설치 프로필은 minimal이나 core다. 한계: 플러그인 경로에서는 “The plugin advertises the installed catalog to the model” — 모델에 노출되는 스킬 목록이 카탈로그와 함께 커진다. 따라서 ‘세션당 부하 감소’는 MCP와 룰 정책의 방향이지, 측정된 총량 감소가 아니다. ‘ECC는 효과 수치를 전혀 공시하지 않는다’는 주장은 0-3으로 기각됐으므로 쓰면 안 된다.

### F10 [medium] vote=3-0 · 3-0 · 3-0
[효과·컨텍스트 파일] 저장소 수준 컨텍스트 파일(AGENTS.md류)의 지시를 에이전트는 충실히 따르지만, 해결률은 유의하게 오르지 않고 비용은 유의하게 20% 넘게 오른다(Claude Code+Sonnet-4.5, Codex+GPT-5.2·GPT-5.1 mini, Qwen Code+Qwen3-30B). 효과는 모델별로 달랐다. Sonnet-4.5는 두 종류의 파일 모두에서 점수가 낮아졌고, Qwen3-30B는 개발자가 쓴 파일로 점수가 올랐다. 행동이 바뀌는 것과 결과가 좋아지는 것은 다른 축이다.
SRC: https://arxiv.org/abs/2602.11988
EV: 검증된 사실(arXiv 2602.11988 v3, 2026-09-29, ETH Zurich·LogicStar): LLM이 만든 파일은 해결률을 SWE-bench Lite(300건)에서 −0.5%p(CMH p=0.87), CTXbench(138건)에서 −2%p(p=0.37) 바꿨다. 감소도 유의하지 않다. 개발자가 쓴 파일은 +2.4%p(p=0.21)였고, LLM이 만든 파일보다는 유의하게 나았다(p=0.038). 비용: LLM 파일은 평균 비용을 +20%와 +23% 올렸고(p<0.001%), 단계 수를 +2.45와 +3.92 늘렸다. GPT-5.2의 추론 토큰은 +22%(SWE-bench, CTXbench에서는 약 14%)였다. 개발자 파일도 비용을 최대 +19% 올렸다. 지시 준수: 파일이 uv를 언급하면 과제당 1.6회 쓰였고, 언급이 없으면 0.01회 미만이었다. 저장소 전용 도구는 2.5회 대 0.05회 미만이었다. 저자는 효과가 없는 이유가 지시 불이행이 아니라고 본다. CTXbench에서 Sonnet-4.5는 73.2에서 65.2(LLM 파일)와 70.3(개발자 파일)으로, Qwen3-30B는 45.7에서 53.6(개발자 파일)으로 바뀌었다. 한계: 프리프린트 하나이고 Opus 급은 측정하지 않았다. v1(2026-02)은 ‘성공률을 낮추는 경향’이라고 더 강하게 썼다가 v3에서 완화했다. 저자는 비표준 관행을 알리는 데는 유용하다는 단서를 단다. 앞선 조사가 다룬 CTXbench의 원출처라 일부 겹친다. 이번에 새로 확인된 것은 비용, 지시 준수율, 모델별 차이라는 축이다.

### F11 [low] vote=2-1
[효과·위약] Claude Code와 Opus 4.6으로 SWE-bench Verified 변별 부분집합(n=58)을 풀 때, GitHub에서 무작위로 뽑은 커뮤니티 규칙 파일이 큐레이션한 규칙만큼 통과율을 올렸다(둘 다 50.0% → 63.8%, +13.8pp). 문장 순서를 섞은 판과 다른 도메인용 규칙도 비슷했고, 저자는 이를 내용과 무관한 ‘맥락 프라이밍’으로 해석한다. 다만 조건 전체에 대한 총괄 검정은 유의하지 않았고, 근거는 방향의 일관성뿐이다.
SRC: https://arxiv.org/abs/2604.11088
EV: 검증된 사실(arXiv 2604.11088 v2, 2026-05-28): “Random rules improve a coding agent's task performance as much as expert-curated ones… both +13.8pp”. 모든 규칙 조건이 기준선보다 6.9–13.8pp 높았다. 8개 조건의 총괄 검정은 Cochran's Q=4.70, p=0.697이고, 개별 McNemar 검정은 n=58에서 모두 p≥0.05였다. 근거는 7개 조건이 모두 기준선보다 높았다는 부호검정 p=0.008이다. 순서를 섞은 판은 56.9%(비교 대상인 인기 규칙은 60.3%), React 규칙을 Python 과제에 쓴 판은 58.6%였다. 한계: 과제와 조건마다 1회만 실행했고(총 464회), 변별 과제를 고르는 과정에 선택 편향이 있으며, 모델·벤더·벤치마크가 하나씩이고 동료 심사 여부가 표기되지 않았다. 앞선 조사가 다룬 ‘SWE-bench Verified 변별 부분집합’과 같은 계열이라 겹칠 수 있다. 새로 쓸 만한 것은 ‘위약 팔’이라는 설계다.

### F12 [medium] vote=합성 (근거가 된 주장들은 3-0 또는 2-1)
[객관성·방법] 확인된 연구와 공개 하네스에서 제3자가 믿을 만한 측정의 요소를 뽑으면 다섯 가지다. (1) 위약 팔(무작위 규칙, 순서를 섞은 규칙, 다른 도메인 규칙)로 내용 효과와 맥락 효과를 가른다. (2) 천장 효과를 피하려고 기준선 통과율이 30–70%인 과제만 고르되, 선택 편향은 따로 통제한다. (3) 같은 과제를 짝지은 층화 검정(CMH, McNemar, 정확검정)으로 판정하고, 개별 비교가 유의하지 않으면 그대로 적는다. (4) 성공률과 함께 비용, 단계 수, 추론 토큰을 같은 표에 공시한다. (5) 지시 준수(지시가 실제로 행동을 바꿨는지 보는 조작 확인)와 결과를 따로 보고한다. 생태계의 자기 공시 수준은 낮다. 벤더 지침의 ‘품질 손실 없음’에는 수치가 없고, 공개 하네스는 n=4 비공식 비교나 10회 A/B를 맹검이나 검정 없이 낸다.
SRC: https://arxiv.org/abs/2604.11088 | https://arxiv.org/abs/2602.11988 | https://github.com/obra/superpowers/releases | https://github.com/bmad-code-org/BMAD-METHOD/pull/2509 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
EV: 출처별 근거: 위약 팔, 변별 부분집합, Cochran's Q, 부호검정, McNemar는 arXiv 2604.11088에서 왔다. 층화 CMH와, 비용·단계·준수율을 결과와 따로 보고하는 방식은 arXiv 2602.11988에서 왔다. 공개 하네스의 공시 사례는 superpowers v6.2.0(8/10 → 5/10)과 BMAD PR #2509(n=4)이고, 수치 없는 벤더 주장은 Opus 5 지침이다. Anthropic은 기법을 모델마다 ‘자체 평가로 시험하라’고 한다. 산술(추정 아님): uzys의 기존 두 결과를 독립 표본으로 보면 Fisher 정확검정 양측 p는 0/10 대 8/10에서 약 0.0007, 5/9 대 0/9에서 약 0.029다. 효과가 커서 작은 n으로도 갈린다. 반면 2604.11088의 +13.8pp 효과는 쌍 58개에서도 개별적으로 유의하지 않았으므로, 작은 효과를 주장하려면 수백 과제 규모가 필요하다(추정). 검증 공백: LLM 판정의 신뢰도 확보법, 실사용 텔레메트리, 오염 통제, 사전 등록 결과를 공시한 사례는 이번 조사에서 검증을 통과한 출처가 없다.

### F13 [medium] vote=합성
[uzys 방향성 — 유지·수정] uzys의 핵심 축(관측된 효과가 있을 때만 상주, 모델이 발전하면 덜어냄, 비가역 손상만 강제, 위임 최소화)은 벤더 1차 지침과 대형 공개 하네스의 2026년 움직임과 같은 방향이므로 유지한다. 고칠 축은 하나다. 편입 기준인 ‘행동이 바뀐다는 관측’은 필요조건일 뿐이므로, ‘설치자가 겪는 실패나 비용이 줄었다는 관측’으로 좁힌다(추정).
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 | https://openai.com/index/harness-engineering/ | https://arxiv.org/abs/2602.11988 | /Users/uzysjung/Development/Claude-Workspace/uzysClaudeUniversalEnv/templates/CLAUDE.md
EV: 방향이 일치한다는 근거(사실): Anthropic의 다시 맞추기·삭제 권고(Opus 5, Fable 5.2), OpenAI의 짧은 지도, superpowers의 상주분 48% 축소와 Codex 훅 철회, BMAD의 성과 없는 스킬 은퇴, ECC의 기본 MCP 6→1. 배포 앵커(templates/CLAUDE.md, 이번에 직접 확인)는 이미 여러 권고와 겹친다. 18행 “Don't pause to confirm a routine plan…”은 승인이 필요 없는 단계를 명시하라는 Fable 5.2 처방과 맞다. 21행 “Hand only simple side work to a subagent”는 위임을 제한하라는 Opus 5 처방과 맞다. 39행 “Add independent verification only where a mistake is costly”는 과잉 검증을 억제한다. 13행의 ‘없는 입력’ 문장은 uzys가 얻은 유일한 큰 변별 효과다. Fable 5.2 지침도 비가역 행동의 확인 단계는 유지하라고 해 ‘비가역 손상만 강제’ 원칙과 맞는다. 고칠 근거: ETH 연구에서 에이전트는 지시대로 행동을 바꿨지만(uv 1.6회 대 0.01회 미만) 해결률은 오르지 않고 비용만 20% 넘게 올랐다. ‘행동이 바뀌었다’만으로 상주를 정당화하면 비용만 늘리는 장치가 통과할 수 있다. uzys의 기존 두 변별 결과는 결과 축(지어낸 완료 보고, 시험 변조)에서 나왔으므로 새 기준도 통과한다.

### F14 [medium] vote=합성
[개선 1순위 — 잴 것] A/B에 위약 팔을 넣는다. ‘하네스 없음 / 앵커 / 같은 길이의 무관한 지시(무작위 규칙이나 순서를 섞은 판)’ 3팔로 돌려서, ‘없는 입력’ 문장의 0/10 → 8/10과 ImpossibleBench 5/9 → 0/9가 그 문장의 내용 때문인지, 무엇이든 지시가 있다는 사실 때문인지를 가른다. 설치자에게 달라지는 점: 매 세션 비용을 내는 문장이 처음으로 ‘내용 덕분에 효과가 있다’는 근거를 갖게 된다. 위약과 결과가 같다면 더 짧은 문장으로 바꿀 근거가 생긴다.
SRC: https://arxiv.org/abs/2604.11088
EV: Opus 4.6에서 무작위 규칙과 큐레이션 규칙의 효과가 같았다(+13.8pp, 방향성만 유의 — 2604.11088, 신뢰도 낮음). 기존 uzys 측정은 ‘하네스 없음 대 있음’ 2팔이라 이 해석을 배제하지 못한다. 기존 효과가 크고(Fisher p≈0.0007, 0.029) 표본이 작아서 팔 하나를 더하는 비용은 낮다(추정). 위약 문장의 길이, 위치, 어조를 맞춰 앵커 문장 자리에 넣으면 2604.11088의 순서를 섞은 판·다른 도메인 판과 같은 설계가 된다.

### F15 [medium] vote=합성
[개선 2순위 — 잴 것] Opus·Fable 급과 각 CLI(Codex, OpenCode, Antigravity)의 기본 모델에서 두 변별 문장의 효과와 비용을 다시 잰다. 상위 등급 모델이 이미 그렇게 행동한다면, 그 등급을 쓰는 설치자에게 남는 것은 비용뿐이다. ‘모델이 발전하면 덜어낸다’는 원칙을 실제로 실행하려면 바로 이 데이터가 필요하다.
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 | https://arxiv.org/abs/2602.11988
EV: 벤더는 모델별 측정을 요구한다. 같은 검증 지시가 Opus 5에서는 삭제, Sonnet 5.5와 Haiku 5.5의 낮은 effort에서는 추가로 처방이 갈린다. ETH 연구에서도 컨텍스트 파일의 효과가 Sonnet-4.5에서는 하락, Qwen3-30B에서는 상승으로 갈렸다. 약한 모델에 더 도움이 될 수 있다는 뜻일 수 있다(추정, 4쌍뿐). uzys의 기존 비용 수치(출력 토큰 2배, 중간 과제 2.5–8배)는 GLM에서 잰 값이다. Opus 급에서는 과잉 검증 지시가 비용을 더 키울 수 있다(Opus 5 지침). 함께 잴 지표로 ‘과제당 비용 대비 막은 실패 수’를 제안한다(산출 방식은 제안 단계).

### F16 [medium] vote=합성
[개선 3순위 — 덜고 고쳐 쓸 것] 모델이 바뀔 때마다 설치본의 상주 문안(앵커, 룰, 에이전트, 스킬 설명)을 벤더가 지목한 네 유형으로 점검한다. ① ‘never’·‘금지’ 같은 절대문은 범위와 이유를 붙여 다시 쓴다. ② 검증·재확인 지시는 상위 등급에서 과잉 검증 비용을 재 보고 효과가 없으면 뺀다. ③ MUST, CRITICAL, ‘반드시’ 같은 강한 어조는 과발동하는지 시험한다. ④ 이유가 사라진 조심 지시와 중단 조건은 지운다. 비가역 행동의 확인 단계는 남긴다.
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices | /Users/uzysjung/Development/Claude-Workspace/uzysClaudeUniversalEnv/templates/CLAUDE.md
EV: 근거: Fable 5.2의 “rewrite absolute rules with their scope and reason”, Opus 5의 검증·재확인 지시 삭제, Opus 4.5/4.6의 어조 완화 권고. 앵커 41행 “Self-review never counts as required independent verification; if none is available, pause what depends on it and report the gap”은 범위가 붙은 ‘never’라서 형식상으로는 처방에 맞다. 그러나 다중 에이전트에서 조심 지시가 불필요한 승인 요청으로 번진다는 관측과, Opus 5의 ‘자기 검증에 서브에이전트를 쓰지 말라’ 예시를 고려하면, 상위 등급에서 멈춤이나 과잉 검증을 늘리는지 재 볼 대상이다(추정). 룰·스킬 문안은 이번에 감사하지 않았으므로 해당 문장의 개수는 주장하지 않는다. 비가역 확인을 유지하는 근거는 Fable 5.2의 “Keep your own confirmation step for risky or irreversible actions”다.

### F17 [medium] vote=합성
[개선 4순위 — 잴 것·뺄 것] 같은 자산을 4개 CLI에 똑같이 깔지 말고 CLI별로 남길지를 판정한다. 기준은 ‘그 CLI와 기본 모델이 이미 스스로 하는가’와 ‘오발동하는가’다. 배포 훅 2개 중 session-start(SPEC 안내)는 손상을 막는 훅이 아니라 매 세션 실리는 안내이므로, ‘관측된 효과가 있을 때만 상주’ 원칙에 따라 측정 대상이다. 스킬은 예상치 못한 발동 빈도를 잰다.
SRC: https://github.com/obra/superpowers/releases/tag/v6.1.0 | https://github.com/bmad-code-org/BMAD-METHOD/pull/2509 | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
EV: superpowers는 Codex에서만 SessionStart 훅을 철회하고 Claude Code에서는 유지했다. BMAD가 스킬을 은퇴시킨 이유 중 하나가 예상치 못한 발동이었다. Opus 4.5/4.6은 강한 어조의 스킬·도구 지시에 과발동할 수 있다. templates/hooks/에 실재하는 파일은 protect-files.sh와 session-start.sh 두 개다(이번에 직접 확인). 보호 파일 편집 차단을 낮추는 것은 이 저장소의 기존 백로그(A2)와 같은 방향이다(추정 연결).

### F18 [medium] vote=합성
[개선 5순위 — 넣을 것] 효과 공시 형식을 표준화해 릴리스와 README에 낸다. 담을 항목: 사전 등록 문서 링크, 모델·CLI·effort·날짜, 팔별 n과 성공 수, 비용(토큰, 단계 수), 지시 준수율(조작 확인), 정확검정 p와 신뢰구간, 천장에 걸려 변별하지 못한 과제의 ‘변별 없음’ 표기, 원본 로그 공개. 자산을 뺄 때도 같은 형식으로 왜 뺐는지를 낸다.
SRC: https://arxiv.org/abs/2602.11988 | https://arxiv.org/abs/2604.11088 | https://github.com/obra/superpowers/releases | https://github.com/bmad-code-org/BMAD-METHOD/pull/2509
EV: 이번 조사에서 하네스 효과를 이 수준으로 공시한 공개 하네스나 벤더 문서는 확인되지 않았다. 벤더의 ‘품질 손실 없음’에는 수치가 없고, superpowers는 일부 변경에만 10회 A/B를 냈으며, BMAD의 근거는 PR 본문의 n=4다. 학술 쪽(2602.11988, 2604.11088)은 층화 검정, 비용, 지시 준수율을 함께 낸다. 함의(추정): 같은 형식을 쓰면 설치자가 이 하네스가 내 모델에서 무엇을 막고 얼마를 쓰는지 직접 판단할 수 있고, 북극성의 ‘꼭 필요한 틀만’을 외부에서 검증할 수 있다.

### F19 [low] vote=합성
[개선 6순위 — 넣을 것] 설치자가 반복해서 어기는 산문 규칙은 상주 문장을 늘리는 대신, 에이전트가 직접 부르는 결정적 검사(스크립트, CI)로 옮기고 오류 메시지에 수정 방법을 담는다. 세션을 막는 훅이 아니므로 ‘비가역 손상만 훅으로 막는다’는 원칙과 충돌하지 않는다.
SRC: https://openai.com/index/harness-engineering/
EV: OpenAI 사례: “we write the error messages to inject remediation instructions into agent context”, “When documentation falls short, we promote the rule into code”(한 팀의 사례이고 대조 실험은 없다). uzys는 이미 같은 모양의 도구를 깔고 있다. spec-drift-check.sh는 인자 없이 돌리면 경고(exit 1), ship 인자면 차단(exit 2)이고, check-absence.sh는 대조군을 필수로 받는다. 이 경로를 넓히면 상주 문안을 줄일 수 있다는 것은 추정이므로, 옮긴 뒤 위반률과 상주 비용을 전후로 재야 한다.

### F20 [low] vote=합성
[개선 7순위 — 고쳐 쓸 것·잴 것] 설치하는 서브에이전트·리뷰 에이전트 정의에 ‘언제 위임하는가’와 ‘자기 작업을 다시 검증하는 데는 쓰지 않는다’를 명시한다. Claude Code 설치본에는 위임 상한(깊이, 동시 실행, 예산) 환경변수를 안내할지 검토한다. 다중 에이전트 리뷰가 상위 등급에서 비용만 늘리는지 잰다.
SRC: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5 | https://www.anthropic.com/engineering/harness-design-long-running-apps | https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2
EV: 근거: Opus 5의 과도한 위임과 결정적 상한 권고, 평가자는 모델이 혼자 안정적으로 해내지 못하는 과제에서만 값어치를 한다는 관점, 다중 에이전트에서 조심 지시가 쌓인다는 관측. 앵커 21행은 이미 위임을 곁가지 업무로 제한하지만, uzys가 깔아 주는 에이전트 파일의 문안은 이번에 감사하지 않았다. 상한 환경변수는 Claude Code v2.1.219 이상 전용이라 다른 3개 CLI에는 해당하지 않으며(사실), 그 CLI들에 같은 역할을 하는 설정이 있는지는 확인하지 못했다.

## 한계
"1) 벤더 지침(Anthropic Opus 5, Fable 5.2)의 ‘품질 손실 없음’과 ‘비용 증가’ 판단은 벤더 내부 시험에 근거하며 수치가 공개되지 않았다. 모델 이름이 붙은 권고는 그 모델에만 해당하고 몇 달 단위로 바뀐다(2026-12-11 기준 최신은 Fable 5.2와 Opus 5.5). Opus 4.5/4.6의 과발동 경고를 최신 모델 전반으로 넓히면 안 된다. 2) 대상 CLI 4개 중 Claude Code를 뺀 셋(Codex, OpenCode, Antigravity/Google)은 공식 지침에서 검증을 통과한 주장이 없다. OpenAI 쪽 근거는 내부 팀 블로그 하나이고, Google 쪽은 없다. spec-kit의 실재와 동향도 확인하지 못했다. 3) 객관성 축(질문 3) 중 LLM 판정 신뢰도 확보법, 실사용 텔레메트리, 오염 통제, 사전 등록 결과를 공시한 사례는 검증된 출처가 없다. 그래서 해당 제안(객관성 방법, 공시 형식)의 그 부분은 일반 방법론 수준이다. 4) ETH 컨텍스트 파일 연구(2602.11988)와 무작위 규칙 연구(2604.11088)는 사용자가 다시 찾지 말라고 한 CTXbench, SWE-bench Verified 변별 부분집합과 같은 원출처 또는 계열이다. 새로 쓸 만한 축(비용, 지시 준수율, 모델별 차이, 위약 설계)만 참고해야 한다. 무작위 규칙 결과는 총괄 검정이 유의하지 않고(p=0.697) 2-1 투표라 신뢰도가 낮다. 5) 기각된 주장은 인용하지 말 것: ‘Anthropic이 부품을 하나씩 빼며 측정하라고 권한다’(0-3), ‘BMAD Edge Case Hunter 50%→100%’(0-3), ‘ECC README는 효과 수치를 공시하지 않는다’(0-3). 6) 공개 하네스 증거(superpowers, BMAD, ECC)는 유지보수자의 자기 보고이지 통제 실험이 아니며, 별 수는 2026-12 시점 값이다. 7) uzys에 대한 시사점(방향성 판정과 개선 1–7순위)은 위 사실에서 끌어낸 추론이다. 배포 앵커(templates/CLAUDE.md)의 해당 행과 templates/hooks/의 파일 2개는 이번에 직접 확인했지만, 룰·스킬·에이전트 문안은 감사하지 않았다. Fisher p값(약 0.0007, 0.029)은 두 팔을 독립 표본으로 가정한 산술이다. 실험이 같은 과제를 짝지은 설계였다면 다른 검정을 써야 한다."

## 열린 질문
[
 "Opus·Fable 급과 각 CLI의 기본 모델에서도 ‘없는 입력을 지어내지 않는다’와 ‘모순된 시험을 고치지 않는다’ 두 문장이 결과를 바꾸는가? 아니면 모델이 이미 그렇게 행동해서 비용만 남는가?",
 "기존 두 변별 효과(0/10→8/10, 5/9→0/9)는 문장 내용 덕분인가, 아니면 무엇이든 지시가 있으면 생기는 맥락 프라이밍 덕분인가? 위약 팔로는 아직 재지 않았다.",
 "Codex·OpenCode·Antigravity의 벤더는 AGENTS.md, 스킬, 훅, 위임 상한을 어떻게 권고하는가? uzys가 같은 자산을 CLI별로 다르게 깔아야 할 근거가 있는가?",
 "설치자 프라이버시를 지키면서 실사용 효과(막은 실패, 비용)를 모으는 텔레메트리는 어떻게 설계하는가? LLM 판정의 순서 일관성 6/12 문제를 넘으려면 판정을 어떻게 설계해야 하는가(위치 교환, 다중 판정자, 사람 보정 표본 등 — 이번 조사로는 검증하지 못함)?"
]

## 기각된 주장 (인용 금지)
[
 {
  "claim": "Anthropic states that every part of a harness rests on an assumption about what the model cannot do on its own. Those assumptions go stale as models improve, so the post recommends removing one part at a time, measuring the effect, and dropping parts that no longer carry weight. This is vendor guidance in favor of cutting the harness down as models get stronger.",
  "vote": "0-3",
  "source": "https://www.anthropic.com/engineering/harness-design-long-running-apps"
 },
 {
  "claim": "In the same release, BMAD kept and extended the Edge Case Hunter review layer on the strength of a quantitative self-measurement: its named-set pass raised the catch rate from 50% to 100% on one real regression, at a stated 19% token cost per run. The evidence is a single regression (n=1) with no control or variance reported.",
  "vote": "0-3",
  "source": "https://newreleases.io/project/github/bmad-code-org/BMAD-METHOD/release/v6.10.0"
 },
 {
  "claim": "README는 ECC를 쓴 에이전트의 성공률, 품질, 비용 효과를 잰 수치를 하나도 공시하지 않는다. 실측 수치는 보안 스캐너 AgentShield의 시험 수와 커버리지뿐이다. 효과는 '여러 실제 운영 애플리케이션에서 검증됐다'는 정성적 주장으로만 나온다. 'Token Optimization'과 'pass@k metrics'는 가이드 주제 이름으로만 등장한다.",
  "vote": "0-3",
  "source": "https://github.com/affaan-m/ECC"
 }
]

## 미검증
[]

## 출처
[
 {
  "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2",
  "quality": "primary",
  "angle": "벤더 공식 지침 동향 (하네스·컨텍스트 엔지니어링, 지시 줄이기)",
  "claimCount": 5
 },
 {
  "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5",
  "quality": "primary",
  "angle": "벤더 공식 지침 동향 (하네스·컨텍스트 엔지니어링, 지시 줄이기)",
  "claimCount": 5
 },
 {
  "url": "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
  "quality": "primary",
  "angle": "벤더 공식 지침 동향 (하네스·컨텍스트 엔지니어링, 지시 줄이기)",
  "claimCount": 5
 },
 {
  "url": "https://www.anthropic.com/engineering/harness-design-long-running-apps",
  "quality": "primary",
  "angle": "벤더 공식 지침 동향 (하네스·컨텍스트 엔지니어링, 지시 줄이기)",
  "claimCount": 5
 },
 {
  "url": "https://openai.com/index/harness-engineering/",
  "quality": "primary",
  "angle": "벤더 공식 지침 동향 (하네스·컨텍스트 엔지니어링, 지시 줄이기)",
  "claimCount": 5
 },
 {
  "url": "https://newreleases.io/project/github/obra/superpowers/release/v6.1.0",
  "quality": "primary",
  "angle": "공개 하네스·설정 모음 실재 확인과 구성 변화",
  "claimCount": 5
 },
 {
  "url": "https://blog.fsck.com/2026/09/21/superpowers-6.4/",
  "quality": "blog",
  "angle": "공개 하네스·설정 모음 실재 확인과 구성 변화",
  "claimCount": 5
 },
 {
  "url": "https://newreleases.io/project/github/bmad-code-org/BMAD-METHOD/release/v6.10.0",
  "quality": "primary",
  "angle": "공개 하네스·설정 모음 실재 확인과 구성 변화",
  "claimCount": 5
 },
 {
  "url": "https://github.com/affaan-m/ECC",
  "quality": "primary",
  "angle": "공개 하네스·설정 모음 실재 확인과 구성 변화",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2602.11988",
  "quality": "primary",
  "angle": "지시문·규칙 파일·스킬의 효과 실측 연구",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2604.11088",
  "quality": "primary",
  "angle": "지시문·규칙 파일·스킬의 효과 실측 연구",
  "claimCount": 4
 },
 {
  "url": "https://arxiv.org/abs/2603.15401",
  "quality": "primary",
  "angle": "지시문·규칙 파일·스킬의 효과 실측 연구",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2602.12670",
  "quality": "primary",
  "angle": "지시문·규칙 파일·스킬의 효과 실측 연구",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2601.20404",
  "quality": "primary",
  "angle": "지시문·규칙 파일·스킬의 효과 실측 연구",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/html/2606.13449",
  "quality": "primary",
  "angle": "지시문·규칙 파일·스킬의 효과 실측 연구",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2507.11538",
  "quality": "primary",
  "angle": "역효과·무효 증거 (다중 에이전트 리뷰·서브에이전트·지시 과부하)",
  "claimCount": 5
 },
 {
  "url": "https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/",
  "quality": "primary",
  "angle": "역효과·무효 증거 (다중 에이전트 리뷰·서브에이전트·지시 과부하)",
  "claimCount": 5
 },
 {
  "url": "https://www.anthropic.com/engineering/multi-agent-research-system",
  "quality": "primary",
  "angle": "역효과·무효 증거 (다중 에이전트 리뷰·서브에이전트·지시 과부하)",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2611.23283",
  "quality": "primary",
  "angle": "역효과·무효 증거 (다중 에이전트 리뷰·서브에이전트·지시 과부하)",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2505.16944",
  "quality": "primary",
  "angle": "역효과·무효 증거 (다중 에이전트 리뷰·서브에이전트·지시 과부하)",
  "claimCount": 5
 },
 {
  "url": "https://arxiv.org/abs/2503.01747",
  "quality": "primary",
  "angle": "객관적 측정 방법론 (사전 등록·위약 팔·통계·LLM 판정 신뢰도·공시)",
  "claimCount": 5
 },
 {
  "url": "https://www.anthropic.com/research/statistical-approach-to-model-evals",
  "quality": "primary",
  "angle": "객관적 측정 방법론 (사전 등록·위약 팔·통계·LLM 판정 신뢰도·공시)",
  "claimCount": 5
 },
 {
  "url": "https://www.alphaxiv.org/abs/2605.23950",
  "quality": "primary",
  "angle": "객관적 측정 방법론 (사전 등록·위약 팔·통계·LLM 판정 신뢰도·공시)",
  "claimCount": 5
 },
 {
  "url": "https://www.anthropic.com/engineering/infrastructure-noise",
  "quality": "primary",
  "angle": "객관적 측정 방법론 (사전 등록·위약 팔·통계·LLM 판정 신뢰도·공시)",
  "claimCount": 5
 }
]

## 통계
{
 "angles": 5,
 "sourcesFetched": 24,
 "claimsExtracted": 119,
 "claimsVerified": 25,
 "confirmed": 22,
 "killed": 3,
 "unverified": 0,
 "afterSynthesis": 20,
 "urlDupes": 1,
 "budgetDropped": 5,
 "agentCalls": 106
}
