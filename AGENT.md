# cmux-tiler

cmux 워크스페이스를 cols x rows 격자로 나누고 모든 pane 크기를 균등하게 맞추는 CLI. TypeScript(node 직접 실행) + 측정용 Swift 바이너리.

## 구조
- `bin/cmux-tiler.ts` 진입점, `src/cli.ts` 명령 분기
- `src/plan.ts` 균등 배치 계산 (순수 로직, 테스트 대상)
- `src/even.ts` 측정 → 한 경계 이동 → 재측정 루프
- `src/grid.ts` 분할 생성, `src/cmux.ts` cmux 명령 래퍼, `src/measure.ts` 측정기 호출
- `native/measure.swift` 창 캡처 후 pane 헤더 아이콘 위치 감지. `./install.sh` 또는 `npm run build:native`로 컴파일

## 규칙
- 한 파일 100줄 이내, 화살표 함수, 구조분해.
- 배치 계산을 바꾸면 `test/plan.test.ts`를 먼저 고친다. `npm test`.
- 실제 cmux가 필요한 검증은 `./test/smoke.sh <cols>x<rows> <돌아갈 workspace-ref>`.
- cmux 소켓은 cmux 안에서 시작한 프로세스만 열린다.
- resize 단위와 px 비율은 pane마다 다르다. 고정 배율로 계산하지 않고 이동 결과로 학습한다.
