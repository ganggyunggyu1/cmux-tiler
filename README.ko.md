# cmux-tiler

[English](README.md) | 한국어

[cmux](https://cmux.com)에서 명령 한 줄로 N칸 격자 탭을 만들고, 모든 pane 크기를 똑같이 맞춰주는 CLI.

cmux에는 "pane 균등 분할" 명령이 없다. 게다가 분할할 때마다 쪼개지는 pane이 반으로 줄어서, 몇 번 나누면 하나는 거대하고 나머지는 얇은 띠가 된다.
`cmux-tiler`는 탭을 `열 x 행` 격자로 나눈 뒤 모든 칸이 같아질 때까지 크기를 조정한다.

```
cmux-tiler grid 4x4 --name agents --cwd ~/work --cmd "claude"
cmux-tiler even workspace:34
```

## 빠른 시작

```
git clone https://github.com/ganggyunggyu/cmux-tiler
cd cmux-tiler && ./install.sh

# cmux 터미널 안에서
cmux-tiler grid 3x2 --name agents --cmd "claude"   # 같은 크기 6칸, 칸마다 claude 실행
cmux-tiler even workspace:12                       # 이미 쏠려 있는 탭 정리
```

workspace ref는 `cmux list-workspaces`로 확인한다.

## 동작 방식

cmux가 주는 레이아웃 제어는 `cmux resize-pane`뿐이고 pane 좌표는 알려주지 않는다. 그래서 `cmux-tiler`가 직접 피드백 루프를 돈다.

1. cmux 창만 캡처한다 (`screencapture -l`, 창을 앞으로 띄우지 않는다).
2. 픽셀에서 각 pane 헤더의 아이콘 4개를 찾아 pane의 오른쪽 끝과 헤더 줄 위치를 얻는다.
3. 균등 분할 위치와 비교해서 어긋난 경계 하나를 옮기고 다시 측정한다.

분할이 중첩 구조라 경계 하나를 옮기면 다른 경계도 같이 밀린다. 그래서 왼쪽에서 오른쪽, 위에서 아래 순서로 한 번에 하나씩 고치고, 이동 결과로 축별 배율을 학습한다.

## 요구사항

- macOS, cmux, Node 23.6 이상(TypeScript 직접 실행), Xcode 명령줄 도구(`swiftc`)
- cmux를 띄운 터미널에 화면 기록 권한
- 다크 테마. 헤더 아이콘을 밝기로 찾는다. `CMUX_TILER_THRESHOLD`(기본 140)로 조정
- cmux 터미널 안에서 실행. cmux는 자기가 띄운 프로세스의 소켓 명령만 받는다

## 명령

| 명령 | 하는 일 |
|---|---|
| `grid <열>x<행> [--name 이름] [--cwd 경로] [--cmd 명령]` | 새 탭을 만들고 격자로 나눈 뒤 균등화. `--cmd`는 모든 칸에 입력된다 |
| `even <workspace-ref> [--panes a,b,c] [--left PX] [--tol PX]` | 기존 탭 균등화 |
| `close <workspace-ref>` | 탭 닫기 |

- `--panes`는 열 우선 순서(왼쪽 열 위→아래, 다음 열)의 pane ref 목록. 기본값은 `cmux list-panes` 순서이고, `grid`로 만든 탭은 이 순서가 맞는다.
- `--left`는 pane 영역이 시작되는 x 픽셀(사이드바 끝). 2x 레티나 기준 기본 360.
- `--tol`은 허용 오차 픽셀(기본 14).

측정하는 동안 대상 탭이 잠깐 선택되고(창에 그 탭이 보여야 한다), 끝나면 원래 탭으로 돌아온다.

## 한계

- 격자형 레이아웃을 가정한다: 열 구분선은 전체 높이, 행은 열 안에서 분할. 불규칙한 배치는 수렴하지 않을 수 있다.
- 픽셀을 읽기 때문에 헤더 아이콘이 다른 테마에서는 임계값 조정이 필요할 수 있다.

## 테스트

```
npm test            # 배치 계산 (순수 로직)
./test/smoke.sh 4x4 # cmux 필요. 격자를 만들고 균등화한 뒤 닫는다
```

## 피드백

써보고 안 되거나 어색한 점이 있으면 [이슈](https://github.com/ganggyunggyu/cmux-tiler/issues)로 알려주세요. 테마, 해상도, 칸 수 같은 환경 정보가 있으면 큰 도움이 됩니다.

## 라이선스

MIT
