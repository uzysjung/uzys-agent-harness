# ADR-128: `chrome-devtools` 의 브라우저 프로필은 프로젝트마다 따로 둔다

- Status: Proposed
- Date: 2026-12-27
- PR: #PRN
- Supersedes: 없음(ADR-106 결정 4 의 `chrome-devtools` 인자를 더한다)
- Context: `chrome-devtools-mcp` 는 따로 정하지 않으면 모든 프로젝트가 홈의 프로필 폴더 하나를 함께 쓴다. 그 폴더는 한 번에 브라우저
  하나만 쓸 수 있어, 두 프로젝트에서 함께 열면 나중 것이 멈춘다(한 컴퓨터의 30일 기록에서 416번 가운데 7번). 멈춘 뒤 이 도구의
  프로세스를 모두 끈 에이전트도 있었다. 처음에는 공식 문서가 안내하는 `--isolated` 를 추천했으나, 닫을 때마다 로그인이 사라진다는
  사용자의 지적으로 바꿨다. `ui-visual-review` 는 이미 프로젝트 안의 프로필 하나를 계속 쓰게 하고 있었다.
- Decision:
  1. 서버 인자에 `--userDataDir=.browser-profile/devtools` 를 더한다. 상대 경로는 CLI 를 시작한 폴더에서 풀린다. Claude Code ·
     Codex · OpenCode 에서 확인했고, Antigravity 에는 이 서버를 깔지 않는다.
  2. 프로필에는 로그인 정보가 들어가므로 `.browser-profile/.gitignore` 를 함께 만든다. 폴더 전체를 git 에서 빼고 그 파일만 커밋되게
     한다. `.env.example` 처럼 없을 때만 쓰고, 쓴 뒤에는 설치자 것이다.
  3. 이미 설치한 사람도 `update` 로 옮긴다. 고친 설정은 그대로 둔다. 프로젝트마다 한 번 다시 로그인해야 한다고 화면에 말한다.
- Alternatives:
  - `--isolated` — 기각. 동시에 열리지만 로그인이 남지 않는다.
  - 그대로 두고 멈췄을 때 할 일만 스킬에 적는다 — 기각. 멈추는 것은 그대로다.
  - 루트 `.gitignore` 에 한 줄을 더한다 — 기각. 하네스는 없는 `.gitignore` 를 만들지 않고, 스캐폴더가 덮을 수 있고, `uninstall` 이
    그 줄을 걷는다. 그때마다 로그인 정보가 커밋될 수 있다.
- Consequences:
  - 같은 프로젝트에서 두 세션이 함께 열면 여전히 나중 것이 멈춘다. 다른 브라우저를 끄지 말라고 스킬에 적었다.
  - 하위 폴더에서 CLI 를 시작하면 프로필이 그 폴더 아래에 생긴다. 루트 `.gitignore` 의 한 줄(`/*/**/.browser-profile/`)이 가린다.
    `.gitignore` 가 없는 프로젝트에서는 이 경우만 가려지지 않는다.
  - 프로필은 오래 쓰면 수백 MB 가 된다. 하네스를 지워도 남는다.
  - 홈의 옛 프로필은 지우지 않는다.
