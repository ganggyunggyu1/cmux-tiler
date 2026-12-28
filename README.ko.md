# cmux-tiler

![cmux-tiler 데모: 쏠린 4x2 격자가 균등해지는 과정](docs/demo.gif)

[English](README.md)

macOS의 [cmux](https://cmux.com)에서 터미널 창을 일정한 크기의 격자로 나눕니다. 코딩 에이전트, 셸, 실시간 로그, 개발 서버를 한 워크스페이스에 띄울 때 쓸 수 있습니다.

```bash
cmux-tiler grid 2x2 --name dev
```

`dev` 워크스페이스를 새로 열고 터미널 창 4개의 크기를 고르게 맞춥니다.

## 설치

macOS, cmux, Node.js 23.6 이상, Xcode 명령줄 도구(`swiftc`)가 필요합니다. 명령줄 도구가 없다면 `xcode-select --install`을 실행하세요.

```bash
git clone https://github.com/ganggyunggyu1/cmux-tiler.git
cd cmux-tiler
./install.sh
```

설치 스크립트는 화면 측정 도구를 빌드하고 `~/.local/bin`에 실행 링크를 만듭니다. 셸에서 `cmux-tiler`를 찾지 못하면 셸 설정의 `PATH`에 `$HOME/.local/bin`을 추가하고 새 셸을 여세요. 실행 링크가 복제한 폴더를 가리키므로 설치 후에도 폴더를 그대로 두세요.

macOS **시스템 설정 → 개인정보 보호 및 보안 → 화면 및 시스템 오디오 녹음**에서 명령을 실행할 터미널 앱에 화면 기록을 허용하세요. cmux에서 어두운 테마를 쓰고, cmux 소켓에 접근할 수 있도록 cmux 내부의 터미널에서 명령을 실행하세요.

## 사용법

```bash
# 3열 2행을 만들고 각 창을 홈 디렉터리에서 시작합니다.
cmux-tiler grid 3x2 --name agents --cwd "$HOME"

# Claude Code가 설치되어 있다면 모든 창에서 실행할 수 있습니다.
cmux-tiler grid 3x2 --name claude --cmd 'claude'

# 새 워크스페이스의 모든 창에서 같은 명령을 실행합니다.
cmux-tiler grid 2x2 --name shells --cmd 'pwd'

# 기존 워크스페이스의 참조값을 찾습니다.
cmux list-workspaces

# workspace:34를 크기를 조정할 워크스페이스의 참조값으로 바꿉니다.
cmux-tiler even workspace:34
```

| 명령 | 동작 |
| --- | --- |
| `grid <열>x<행> [--name N] [--cwd DIR] [--cmd CMD]` | 새 워크스페이스를 만들고 창 크기를 고르게 조정합니다. 기본 시작 위치는 현재 디렉터리입니다. `--cmd`를 주면 모든 창에서 실행합니다. |
| `even <workspace-ref> [--panes a,b,c] [--left PX] [--tol PX]` | 기존 워크스페이스의 창 크기를 고르게 조정합니다. |
| `close <workspace-ref>` | 지정한 워크스페이스와 그 안의 창을 닫습니다. |

`even`은 기본으로 `cmux list-panes` 순서를 사용합니다. 실제 배치와 다르면 `--panes`에 왼쪽 열부터 각 열의 위쪽에서 아래쪽 순으로 창의 참조값을 쉼표로 구분해 넣으세요. 참조값은 `cmux list-panes --workspace workspace:34`로 확인할 수 있습니다.

## 동작 방식

Swift 도구가 대상 cmux 창을 로컬에서 캡처하고, 각 터미널 창의 헤더 아이콘을 기준으로 경계를 측정한 뒤 임시 캡처를 지웁니다. TypeScript CLI는 `cmux resize-pane`으로 경계를 하나씩 움직이고 매번 다시 측정합니다. 필요한 경우 대상 워크스페이스를 잠깐 선택하고, 측정이 끝나면 이전 선택으로 돌아갑니다.

## 문제 해결

- **화면 캡처 실패.** 터미널 앱에 macOS 화면 기록 권한이 있는지 확인하세요.
- **감지한 창 개수가 다름.** 헤더가 보이는 어두운 테마를 쓰세요. 커스텀 테마에서는 명령 앞에 `CMUX_TILER_THRESHOLD=<값>`을 붙여 밝기 기준값(기본 `140`)을 바꿔볼 수 있습니다.
- **창 크기가 고르게 맞지 않음.** 위아래로 이어진 열을 먼저 만들고 각 열 안에서 행을 나눈 배치를 기준으로 동작합니다. 불규칙한 배치에서는 크기 조정에 실패할 수 있습니다. `even`의 `--left`는 캡처 이미지에서 터미널 영역이 시작하는 왼쪽 픽셀(2배 Retina 배치 기준 기본 `360`), `--tol`은 허용 오차(기본 `14`픽셀)입니다.

## 사용 후기와 개발

어떤 용도로 써봤는지, 어디에서 막혔는지 [GitHub Issues](https://github.com/ganggyunggyu1/cmux-tiler/issues/new)에 남겨주세요. 배치 문제가 있다면 macOS·cmux 버전, 테마, 디스플레이 배율, 격자 크기와 오류 또는 화면 상태를 알려주세요. 써보고 도움이 됐다면 GitHub Star도 환영합니다.

```bash
npm test                       # 배치 계산을 테스트합니다.
./test/smoke.sh 2x2             # cmux 안에서 테스트 격자를 만들고 균등화한 뒤 닫습니다.
```

[MIT 라이선스](LICENSE)
