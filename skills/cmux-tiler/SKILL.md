---
name: cmux-tiler
description: cmux 탭을 N칸 격자로 만들거나 pane 크기를 균등하게 맞출 때 사용. "pane 간격", "화면 균등 분할", "4칸 6칸 8칸 16칸 탭", "cmux 격자", "resize-pane이 한쪽으로 쏠림" 요청에 적용.
---

# cmux-tiler

`cmux-tiler`가 설치돼 있으면 resize-pane을 직접 반복하지 않고 이 명령을 쓴다.

- 새 격자: `cmux-tiler grid <cols>x<rows> --name <이름> [--cwd DIR] [--cmd CMD]`
- 기존 탭 균등화: `cmux-tiler even <workspace-ref>` (`cmux list-workspaces`로 ref 확인)
- 임시 탭 정리: `cmux-tiler close <workspace-ref>`

cmux 터미널 안에서 실행한다. 측정 중에는 대상 탭이 잠깐 선택되고 끝나면 원래 탭으로 돌아온다.
미설치면 `git clone https://github.com/ganggyunggyu1/cmux-tiler && ./install.sh`.
수렴하지 않으면 `--tol`을 키우거나 `CMUX_TILER_THRESHOLD`를 조정한다. README의 Troubleshooting을 확인한다.
