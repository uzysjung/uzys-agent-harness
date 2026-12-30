# uzys 스킬 안내

[English](en/SKILLS.md)

uzys-agent-harness에 들어 있는 직접 만든 스킬입니다. 이름을 외울 필요는 없습니다. 평소 말로 부탁하면 에이전트가 맞는 스킬을 부릅니다. Claude Code에서는 `/north-star`처럼 이름으로 직접 부를 수도 있습니다.

개발 트랙에는 15종이 미리 체크돼 있고(`ui-visual-review`는 React와 Next.js 트랙에만 더해집니다), 필요 없는 것은 설치 화면이나 `--without <이름>`으로 뺍니다. `executive` 트랙에는 `north-star`, `objective-brief`, `gh-issue-workflow`, `multi-persona-review`, `compaction-handoff`, `audit-harness-fit` 여섯 가지가 들어갑니다.

## 방향을 정하고 일을 맡길 때

| 스킬 | 해 주는 일 | 이렇게 말해 보세요 |
|---|---|---|
| `north-star` | 누구를 위해 무엇을 어디까지 이룰지, 하지 않을 일은 무엇인지 물어 `docs/NORTH_STAR.md` 한 장으로 정리합니다. 설계할 때와 만드는 중간, 끝낼 때 그 한 장에 맞는지 봅니다. | "북극성 정하자", "이 기능이 우리 방향에 맞아?" |
| `market-ready` | 서비스를 첫 출시까지 여덟 단계로 끌고 갑니다. 잘된 서비스들의 공통점을 찾고, 눌러 볼 수 있는 프로토타입과 출시 조건을 확인받은 뒤 만듭니다. 출시한 뒤 기능을 더할 때, 방향이 바뀌어 순서를 다시 짤 때, 화면과 글을 보여 주기 전 점검에도 씁니다. | "출시 준비하자", "이 기능 추가하자", "화면 점검해 줘" |
| `objective-brief` | 부탁을 목표와 맥락, 할 일과 하지 않을 일, 완료 기준이 담긴 작업 지시서로 바꾸고 에이전트가 스스로 정할 일과 물어볼 일을 나눕니다. 한 줄 질문이나 작은 수정에는 쓰지 않습니다. | "브리프로 정리해 줘" |
| `gh-issue-workflow` | 일을 GitHub 이슈로 나누고 묶어 순서를 정하며, 결정은 이유와 함께 이슈 본문에 남깁니다. 이슈를 만들거나 고치는 일은 부탁했을 때만 합니다. | "이슈로 등록해 줘", "우선순위 다시 잡자" |

## 결정하고 검토할 때

| 스킬 | 해 주는 일 | 이렇게 말해 보세요 |
|---|---|---|
| `user-centered-explanation` | 문제와 선택지를 코드가 아니라 사용자가 겪는 일로 설명합니다. 맥락과 문제, 해결 방안, 추천을 이유와 함께 보이고, 화면이 바뀌면 전과 후를 나란히 보입니다. | "쉽게 설명해 줘", "뭐가 달라져?" |
| `audit-service-gaps` | 지금 서비스가 북극성에서 얼마나 떨어져 있는지와 버그, 불편을 찾습니다. 비슷한 서비스가 같은 문제를 어떻게 풀었는지 확인한 뒤 고칠 방법을 제안합니다. | "갭 분석해 줘", "부족한 점 찾아 줘" |
| `multi-persona-review` | 서로 다른 사용자 3~5명의 눈으로 글이나 기획을 따로 검토합니다. 겹치는 의견을 합쳐 급한 순서로 알려 줍니다. | "여러 관점으로 봐 줘" |
| `multi-model-debate` | 서로 다른 AI 모델 2~3개가 따로 답하게 합니다. 결정을 바꿀 만한 차이만 자료와 계산, 테스트로 따져 추천합니다. | "모델끼리 토론시켜 줘" |
| `external-model-consult` | Gemini나 Codex에 한국어 문장과 다른 의견, 간결한 정리, 이미지를 맡깁니다. 해당 도구가 설치되고 로그인되어 있어야 합니다. | "Gemini 의견도 들어 봐" |

## 끝까지 이어 갈 때

| 스킬 | 해 주는 일 | 이렇게 말해 보세요 |
|---|---|---|
| `compaction-handoff` | 대화가 길어져 압축되거나 새 세션으로 넘어가기 전에, 어디까지 했고 다음에 무엇을 할지 `.handoff/CURRENT.md`에 적습니다. | "핸드오프 준비해 줘" |
| `recurrence-prevention` | 같은 실수가 정말 되풀이됐는지 기록으로 확인합니다. 막지 못한 방법을 고치거나 바꿉니다. | "같은 실수 또 했네" |
| `model-orchestration` | 어떤 모델에 어느 정도로 맡길지, 직접 할지 나눌지 정합니다. | "이 일은 어떤 모델이 맞아?" |
| `audit-harness-fit` | 에이전트가 읽는 지침에서 서로 어긋나거나 필요 없어진 것을 찾습니다. 코드를 읽고 `CLAUDE.md`와 `AGENTS.md`의 프로젝트 설명도 채웁니다. | "지침 점검해 줘" |
| `self-hosted-github-runner` | GitHub Actions가 결제나 사용량, 장애로 멈췄을 때 같은 워크플로를 내 컴퓨터의 Docker에서 돌립니다. | "CI가 멈췄어" |

## 글과 화면을 다듬을 때

| 스킬 | 해 주는 일 | 이렇게 말해 보세요 |
|---|---|---|
| `natural-korean` | 번역투와 상투구를 걷어내고 뜻은 그대로 둔 채 자연스러운 한국어로 씁니다. | "번역투 고쳐 줘" |
| `ui-visual-review` | 주요 화면을 캡처해 이전 화면과 비교하고 달라진 곳을 알려 줍니다. React와 Next.js 트랙에만 들어갑니다. | "화면 바뀐 곳 봐 줘" |

## 골라서 더하는 스킬

기본으로 설치되지 않으며, 설치 화면에서 고르거나 `--with <이름>`으로 더합니다.

| 스킬 | 해 주는 일 | 이렇게 말해 보세요 |
|---|---|---|
| `gemini-delegate` · `chatgpt-delegate` · `genspark-delegate` | 로그인해 둔 내 Chrome으로 Gemini, ChatGPT, Genspark에 일을 맡기고 답을 가져옵니다. 브라우저 도구가 있어야 합니다. | "ChatGPT에 물어봐" |
| `benchmark-checklist` | 속도를 말하기 전에 비교 기준과 오류, 같은 조건, 반복 여부를 실행 결과로 확인합니다. | "정말 빨라졌는지 재 줘" |

## 스킬 하나만 쓰기

하네스 없이 스킬만 따로 깔 수 있습니다. 공개 도구인 [skills CLI](https://github.com/vercel-labs/skills)를 쓰고, `-a` 뒤에는 쓰는 에이전트 이름을 넣습니다([자세히](USAGE.md#one-skill-without-the-harness)).

```bash
npx skills add uzysjung/uzys-agent-harness --skill north-star -a claude-code
```
