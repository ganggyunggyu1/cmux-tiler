제목: cmux 탭을 4칸, 8칸, 16칸 균등 격자로 만들어주는 CLI를 만들었습니다 (cmux-tiler)

cmux로 에이전트를 여러 개 띄워두고 쓰는데, 칸을 나눌 때마다 pane이 반으로 줄어서 하나는 거대하고 나머지는 얇은 띠가 되는 게 계속 거슬렸습니다.
cmux에는 균등 분할 명령도 없고 pane 좌표도 알려주지 않아서, 창을 캡처해 각 pane 헤더 위치를 읽고 경계를 하나씩 옮기며 맞추는 방식으로 만들었습니다.

  cmux-tiler grid 3x2 --name agents --cmd "claude"
  cmux-tiler even workspace:12

macOS, Node 23.6 이상, swiftc가 필요합니다. MIT 라이선스입니다.
저장소: https://github.com/ganggyunggyu1/cmux-tiler
써보시고 테마나 해상도에서 안 맞는 부분이 있으면 이슈로 알려주세요.
