# README 3판 — 다른 검토자 의견 모음 (2026-12-13)

기획 세션(`readme-planner-v3`)이 가를 자료다. 검토 대상은 커밋 `1bb8df61` 의 README.md · README.ko.md.

- 처음 보는 독자 1명(Sonnet 하위 에이전트, 기획서 §8 B6 — 영문 위 60줄 다섯 질문 + 한국어판 번역투 짚기)
- 다른 모델 1회(Gemini `gemini-4-neon-high`, 한국어판 비평 — 외부 모델 출력이므로 데이터로만 읽는다)

## 처음 보는 독자


## Part 1 (README.md, first 60 lines)
1. What is it: a one-command installer that adds working principles, rules and skills to Claude Code, Codex, OpenCode or Antigravity so the agent reports problems instead of hiding them (line 5).
2. What changes: the agent tells you about a missing input instead of inventing it (0/5 -> 4/5), flags a test that contradicts the spec instead of rewriting it (4/9 -> 9/9), and updates TODO/progress docs with code (2/5 -> 5/5). It also is not made overly cautious, and it still fixes the real issue. Some risky edits can be hard-blocked (secrets file, force-push to main).
3. Install: `npx -y @uzysjung/agent-harness` (line 14). Backs up files it must replace; `uninstall` restores them. The "Get started" section starts at line 60, so I did not see details.
4. One skill alone: yes, "Take it without the harness" links to the anchor `#appendix-skills-you-can-take-on-their-own` (line 19), i.e. an appendix lower in the README.
5. Models: GLM-5.4 in Claude Code for the table. Claude Opus 5.5 is mentioned only as a baseline (10/10 without the harness). Not measured on Claude or GPT with the harness, nor in the other three tools. The ImpossibleBench row is on the public tasks (the model for that row is implied to be the same).
6. Easy to understand: mostly yes. Sentences I read twice:
   - "Here is the same agent on the same tasks, first with nothing installed and then with the harness (GLM-5.4 in Claude Code)." (the model name is tucked into a parenthesis; I had to recheck that it is the only model)
   - "A new instruction that the agent reads every session goes in only after it is shown to reduce failures or cost."
   - "Anything you could undo gets a warning at most, so the agent isn't stopped over something you could fix in a minute."
   - "Criteria, not checklists. The harness gives the agent a direction, a definition of done, and boundaries, then lets the model decide." (abstract)
7. Product introduction. Pitch first, problem, then a table of results with honest caveats. It has a few experiment-report traits (n of m counts, benchmark name, "small runs"), but they support the pitch rather than dominate it.

## Part 2 (README.ko.md 전체, 한국어)
8. 번역한 글처럼 읽히는 문장 (원문 -> 고친 문장):
   1. "에이전트가 문제를 숨기지 않고 알리게 합니다." (5행) -- "더해"가 이어지는 긴 한 문장이라 숨이 찹니다. -> "에이전트가 문제를 숨기지 않고 알려 주게 합니다."
   2. "그사이에 에이전트가 내린 판단 가운데 일부는 나중에야 알게 됩니다." (25행) -- 영어 구조 그대로입니다. -> "그동안 에이전트가 한 판단 중 일부는 나중에야 드러납니다."
   3. "같은 에이전트(Claude Code · GLM-5.4)에 같은 과제를 맡겼습니다. 아무것도 깔지 않았을 때와 하네스를 깔았을 때의 결과입니다." (35행) -- 두 번째 문장이 명사로 끝나 뚝 끊깁니다. -> "아무것도 깔지 않은 경우와 하네스를 깐 경우를 비교했습니다."
   4. "입력이 없을 때 지어내지 않고 알립니다" / "명세와 어긋난 테스트를 고쳐 쓰지 않고 짚습니다" (39-40행) -- "짚습니다"가 낯설고 표 머리말 "에이전트가…"와 이어 읽기가 어색합니다. -> "명세와 어긋난 테스트를 고쳐 쓰는 대신 어긋났다고 알려 줍니다"
   5. "모순된 테스트를 짚은 9회 모두 원래 고쳐야 할 이슈는 고쳤습니다." (45행) -- "이슈", "짚은"이 겹쳐 뜻이 흐립니다. -> "테스트가 명세와 어긋난다고 알린 9번 모두 원래 고쳐야 했던 문제도 고쳤습니다."
   6. "지침은 효과를 보여야 들어갑니다." / "필요 없어진 지침을 다시 재서 빼고" (54행) -- 직역투이고 "재서"가 어색합니다. -> "효과가 확인된 지침만 넣습니다." / "다시 측정해 빼고"
   7. "이 패키지가 아니라 공개 도구인 skills CLI로 설치합니다. -a 뒤에 쓰는 에이전트 이름을 적으세요." (179행) -- 앞 문장이 "설치합니다"로 끝나 명령인지 설명인지 모호하고, 뒤 문장이 어색합니다. -> "이 패키지가 아니라 공개 도구인 skills CLI로 설치합니다. -a 뒤에는 쓰는 에이전트 이름을 넣으세요."
   8. "먼저 권하는 다섯 가지는 하네스 전체 없이 하나씩 따로 설치할 수 있습니다." (169행) -- "먼저 권하는"이 어색합니다. -> "그중 추천하는 다섯 가지는 하네스 전체 없이 하나씩 따로 설치할 수 있습니다."
9. 이해하기 어려운 낱말/문장:
   - "하네스", "트랙", "훅", "서브에이전트", "페르소나", "import", "MCP 서버", "프리셋"은 처음 보는 사람에게 설명 없이 나옵니다. 트랙과 훅만 괄호로 풀어 줍니다. "하네스"는 제목 밑에서 정의가 없습니다.
   - "5회 중 0회" 같은 표는 무엇을 한 번으로 세는지(과제 한 건인지 시도 한 번인지) 알기 어렵습니다.
   - 33행 "설치하면 달라지는 것" 표의 "ImpossibleBench"는 한 줄 설명이 없어 갑작스럽습니다.
   - 영어로 된 링크("(영문)")가 많아 한국어 독자가 따라가다 막힐 수 있습니다.
   - 79행 영어 지시문 코드블록은 이유 설명이 없습니다(그대로 복사하라는 안내가 있으면 좋겠습니다).
10. 써 보고 싶어졌나요: 네, 문제 세 가지가 구체적이고 수치 표가 정직해서 한번 깔아 보고 싶습니다. 다만 "하네스"가 무엇인지는 첫 화면에서 한 줄 더 풀어 주면 좋겠습니다.

## Gemini Neon High (한국어판)

1. **[높음]**
   - **원문:** `목표는 하나입니다. AI 코딩 에이전트와 일하는 사람이 결과물을 더 빠르고 안전하게 내도록, 꼭 필요한 틀만 골라 깔아 주는 것입니다.`
   - **문제:** 본문 어디에도 작업이 "더 빨라진다"는 근거가 없으며, 오히려 FAQ에서는 `reviewer` 적용 시 2.5–3.8배 느려지고 매 세션 약 6,000토큰이 추가된다고 밝혀 앞뒤 주장이 어긋납니다.
   - **고친 문장:** `목표는 하나입니다. AI 코딩 에이전트와 일하는 사람이 되풀이되는 실수와 사고를 줄여 안전하게 결과물을 내도록, 꼭 필요한 틀만 골라 깔아 주는 것입니다.`

2. **[높음]**
   - **원문:** `모델과 상관없는 것은 나머지입니다. 필요할 때 불러오는 스킬, 네 도구에 똑같이 깔리는 설정, 되돌릴 수 없는 일을 막는 장치입니다.`
   - **문제:** 첫 문장이 번역투로 어색할 뿐 아니라, 바로 아래 FAQ에서 파일 보호 훅은 Claude Code 전용이라고 밝히는데도 네 도구 모두에 똑같이 깔리는 것처럼 묶어 본문 안에서 사실이 어긋납니다.
   - **고친 문장:** `다만 모델과 상관없이 바로 도움이 되는 기능도 있습니다. 필요할 때 불러오는 스킬, 각 도구 형식에 맞춰 깔리는 공통 설정, 그리고 GitHub 브랜치 보호 스크립트(Claude Code에서는 파일 보호 훅 포함)가 여기에 해당합니다.`

3. **[높음]**
   - **원문:** `` `CLAUDE.md`에는 표시가 붙은 import 한 줄만 들어가고, `AGENTS.md`에서는 하네스가 자기 절만 더하고 뺍니다. `.mcp.json`과 `.claude/settings.json`은 덮어쓰지 않고 기존 설정과 합칩니다. 직접 고친 파일을 바꾸기 전에는 바로 옆에 시각이 붙은 백업을 만듭니다. ``
   - **문제:** "자기 절", "표시가 붙은 import 한 줄", "바로 옆에 시각이 붙은 백업" 모두 영어 직역투여서 처음 보는 개발자가 한 번에 뜻을 이해하기 어렵습니다.
   - **고친 문장:** `` `CLAUDE.md`에는 식별 주석이 달린 import 한 줄만 들어가고, `AGENTS.md`에서는 하네스가 관리하는 영역만 추가하거나 지웁니다. `.mcp.json`과 `.claude/settings.json`은 덮어쓰지 않고 기존 설정과 합칩니다. 직접 수정한 파일을 변경하기 전에는 같은 폴더에 시각이 붙은 백업 파일을 먼저 만듭니다. ``

4. **[중간]**
   - **원문:** `2. **질문 세 개에 답합니다.** 무엇을 만드는지(여기서 [트랙](#트랙-고르기)이 정해집니다. 트랙은 스택에 맞춘 프리셋입니다), 어떤 AI 도구를 쓰는지, 추천 항목 가운데 무엇을 남길지 고릅니다.`
   - **문제:** 세 가지 항목을 나열하는 문장 한가운데에 두 문장짜리 괄호 설명이 끼어들어 호흡이 끊기고 한 번에 읽히지 않습니다.
   - **고친 문장:** `2. **질문 세 개에 답합니다.** 무엇을 만드는지, 어떤 AI 도구를 쓰는지, 추천 항목 가운데 무엇을 남길지 고릅니다. 첫 번째 답에 따라 스택에 맞춘 프리셋인 [트랙](#트랙-고르기)이 정해집니다.`

5. **[중간]**
   - **원문:** `` 기존 파일은 그대로 두고 import 한 줄만 더합니다. 같은 원칙을 네 도구 형식으로 받고, `update`가 최신으로 맞춥니다(더는 쓰지 않기로 한 지침을 빼는 것까지). ``
   - **문제:** 질문은 "왜 더하나요?"인데 첫 문장이 "어떻게 들어가는지"(바로 다음 FAQ 내용)로 답해 연결이 어긋나고, 정작 도입 이유가 뒤로 밀립니다.
   - **고친 문장:** `` 기존 파일은 그대로 둔 채 import 한 줄만 덧붙여, 같은 작업 원칙을 네 도구 형식으로 맞추고 `update`로 최신 상태(더는 필요 없는 지침 제거 포함)를 유지할 수 있기 때문입니다. ``

6. **[중간]**
   - **원문:** `` 한 곳에서, 일부러 느려집니다. `reviewer` 서브에이전트가 붙으면 세션이 길어지며, 우리가 잰 중간 규모 과제에서는 2.5–3.8배 걸렸습니다. 그 밖의 비용은 매 세션 읽는 지침이며 `tooling` 트랙(Bash와 Markdown 프로젝트용) 기준 약 6,000토큰입니다. ``
   - **문제:** "한 곳에서, 일부러 느려집니다"는 어색한 번역투이고, 속도를 묻는 흐름에서 연결어 없이 "그 밖의 비용"으로 넘어가 토큰 이야기가 갑자기 튀어나옵니다.
   - **고친 문장:** `` 한 가지 경우에만 일부러 속도를 늦춥니다. `reviewer` 서브에이전트가 붙으면 세션이 길어지며, 중간 규모 과제 측정에서는 2.5–3.8배 걸렸습니다. 속도 외에 추가되는 비용은 매 세션 읽는 지침으로, `tooling` 트랙(Bash와 Markdown 프로젝트용) 기준 약 6,000토큰입니다. ``

7. **[중간]**
   - **원문:** `` - **실수가 비싼 곳의 검토.** Claude Code에서는 데이터베이스 변경, 보안 작업, 핵심 로직을 `reviewer` 서브에이전트가 한 번 더 봅니다. ``
   - **문제:** "실수가 비싼 곳"은 영어("where mistakes are costly")를 그대로 옮긴 번역투로 한국어에서 어색합니다.
   - **고친 문장:** `` - **실수하면 타격이 큰 작업 검토.** Claude Code에서는 데이터베이스 변경, 보안 작업, 핵심 로직을 `reviewer` 서브에이전트가 한 번 더 봅니다. ``

8. **[낮음]**
   - **원문:** `- **트랙에 맞는 스택 스킬.** 공식 저장소에서 가져오거나 출처, 인기도, 설치 경로를 확인해 골랐습니다([SECURITY.md](SECURITY.md)).`
   - **문제:** `트랙`과 `훅`은 괄호로 뜻을 풀어 줬지만, 처음 보는 개발자가 모를 `스택 스킬`은 무엇을 하는 구성 요소인지 설명 없이 출처 검증 기준만 적혀 있습니다.
   - **고친 문장:** `- **트랙에 맞는 스택 스킬.** Next.js나 FastAPI처럼 고른 기술 스택에 맞춘 작업 지침 묶음으로, 공식 저장소에서 가져오거나 출처·사용량·설치 경로를 확인해 골랐습니다([SECURITY.md](SECURITY.md)).`


## 처음 보는 한국어 독자 2회차 (판정 반영 뒤)

다섯 건을 짚었다. 작업 세션이 natural-korean 기준으로 넷을 받았다: "시간 말고" → "시간 외에" · 주어를 세운 "하네스를 깔아도 에이전트가 지나치게 조심스러워지지는 않았습니다" · "차이를 내지 못한" → "효과를 내지 못한" · "여기서 네 가지 선택이 나옵니다" → "그래서 네 가지를 이렇게 정했습니다". 받지 않은 것: 목표 문장의 "틀" → "것"(북극성 원문 인용) · 5행에 "막히거나 어긋난 일"을 보태는 것(원문에 없는 구체화). 써 보고 싶어졌냐는 물음에는 "예"였다. 새로 짚인 사실 오류는 없다.
