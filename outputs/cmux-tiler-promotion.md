# cmux-tiler 소개글 초안

## 네이버 블로그·벨로그·개인 블로그

### cmux 창 크기를 매번 손으로 맞추기 귀찮아서 cmux-tiler를 만들었습니다

코딩 에이전트와 개발 서버, 로그를 한 화면에 띄우다 보면 cmux에서 창을 여러 번 나누게 됩니다. 창을 차례로 쪼개면 한쪽 창만 크고 나머지는 좁아져서, 작업을 시작하기 전에 경계부터 옮기곤 했습니다.

그 과정을 줄이려고 macOS용 CLI인 `cmux-tiler`를 만들었습니다. 아래 명령을 cmux 안에서 실행하면 `dev`라는 워크스페이스에 창 네 개를 만들고 크기를 맞춥니다.

```bash
cmux-tiler grid 2x2 --name dev
```

기존 워크스페이스는 `cmux list-workspaces`에서 참조값을 찾아 `cmux-tiler even workspace:34`처럼 정리할 수 있습니다. 설치와 화면 기록 권한 설정은 [한국어 README](https://github.com/ganggyunggyu1/cmux-tiler/blob/main/README.ko.md)에 적었습니다.

cmux를 쓰고 있다면 평소 쓰던 테마에서 2×2나 3×2를 한 번 만들어봐 주세요. 어떤 용도로 써봤는지, 어디서 막혔는지 [GitHub 이슈](https://github.com/ganggyunggyu1/cmux-tiler/issues/new)에 남겨주시면 다음 수정에 참고하겠습니다. 다음에도 쓰고 싶다면 [GitHub Star](https://github.com/ganggyunggyu1/cmux-tiler)도 환영합니다.

## 해외 개발자 커뮤니티

### cmux-tiler creates evenly sized pane grids in cmux on macOS

I built cmux-tiler because I kept dragging pane borders after setting up the same workspace for coding agents, a dev server, and logs.

Run `cmux-tiler grid 2x2 --name dev` from inside cmux to create and balance a four-pane workspace. There's also an `even` command for existing workspaces. It uses a local window capture to measure pane header positions and resize them one boundary at a time. That means it needs macOS screen recording permission, and theme or display scaling can affect detection.

If you use cmux, I'd love to hear how you arrange your panes and whether a 2×2 or 3×2 grid works with your theme. I'm especially interested in anything that makes setup confusing or produces unexpected sizes.

[Source and setup](https://github.com/ganggyunggyu1/cmux-tiler) · [Report what happened](https://github.com/ganggyunggyu1/cmux-tiler/issues/new)
