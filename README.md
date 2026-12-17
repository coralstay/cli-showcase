# cli-showcase — 결정론적 개발을 위한 명령줄 도구 조립 쇼케이스

> **라이브 GitHub Pages**: `https://coralstay.github.io/cli-showcase/`  
> **라이선스**: `AGPL-3.0-only`

이 명령줄 인터페이스(CLI) 도구 모음의 목적은 확률적 추측에 의존하는 인공지능 개발 과정을 **결정론적(Deterministic)**으로 만드는 것입니다. `coralstay` 워크스페이스의 3계층 명령줄 도구(자체 제작 17종 · 외부 고정 39종 · 운영체제 기본 20종)를 4대 소프트웨어 아키텍처 패턴으로 조립해 탐색·계획·린트·감사·운영 점검을 매번 동일한 규격과 종료 코드로 수행하는 실측 `GIF`·`SVG` 다이어그램·`JSON` 정적 웹사이트 저장소입니다.

## 적용 아키텍처 및 4대 설계 패턴

1. **파이프 앤 필터 아키텍처 (Pipes and Filters Architecture)**: 4단계 단방향 비순환 그래프(원천 생성 → 필터·추출 → 검증·계획·빌드 → 집계·요약)로 각 도구를 독립 필터로 분리하고 파이프(`|`)로 연결합니다.
2. **유닉스 철학 (Unix Philosophy) 및 클라우드 네이티브 명령줄 인터페이스 패턴 (`12-Factor CLI` · `clig.dev`)**: 한 가지 일만 정확히 수행하는 도구가 표준 입출력으로 줄바꿈 구분 JSON(`NDJSON`)을 주고받고, 진단·오류 메시지는 표준 오류(`stderr`)로 분리합니다.
3. **봉투 패턴 (Envelope Pattern) 및 계약 기반 설계 (Design by Contract)**: 표준 6키 JSON 봉투(`schema_version`, `tool`, `command`, `verdict`, `summary`, `items`)와 `JSON Schema Draft 2020-12 (CLI-07)` 계약을 강제해 규격 위반 시 실패 닫힘(Fail-Closed)으로 즉시 차단합니다.
4. **인공지능 에이전트의 코드 실행·도구 합성 패턴 (Tool Composition / CodeAct)**: 반복 함수 호출(Function Calling) 대신 전선 포맷 타입 시스템과 비트마스크 동적 계획법(`Bitmask Dynamic Programming`)으로 사전 증명된 유효 파이프라인 조합식을 한 번에 합성 실행합니다.

## 설계 요약 (`Why · How · Verify · Limit`)

1. **왜 필요한가 (`Why`)**
   - 확률적 언어 모델이 추측으로 파일을 고치거나 반복 함수 호출로 문맥을 소모하는 문제를 줄이고, 76종 도구 카탈로그·9대 블랙박스 계약(`CLI-01 ~ CLI-09`)·4대 합성 아키텍처를 실제 실행 화면으로 검증·공유해야 합니다.
2. **어떻게 동작하는가 (`How`)**
   - `tapes/*.tape`: 터미널 녹화 도구 `vhs`로 실제 명령줄 파이프 16종(자체 제작 17종 전수 + 외부·운영체제 조합)을 결정론적 `GIF`(1200×680)로 녹화합니다.
   - `scripts/build_site.py`: `bin-cli-catalog.json` 단일 정본과 실측 명령 출력을 읽어 로컬 홈 경로를 살균(`~`)한 `docs/data.json`과 `docs/data.js`를 생성합니다.
   - `docs/`: 무빌드 정적 `HTML + CSS + JavaScript + 인라인 SVG 다이어그램`(GitHub Pages 직접 서빙, 엄격 `Content-Security-Policy` 화이트리스트, `innerHTML` 0건, 외부 자원 0건).
3. **무엇으로 확인하는가 (`Verify`)**
   - `G1`: `req-lint check specs/SRS.md --require-trace specs/RTM.md --strict`
   - `G3`: `source-header lint --strict scripts/ tests/ specs/`, `ruff check scripts/ tests/`, `python3 -B ../dev-tools/engineering-baselines/arch-fitness.py --strict .`
   - `G4`: `python3 -B -m unittest discover -s tests -p "test_*.py" -v`, `cli-audit scripts/build_site.py --pipe-probe "--dry-run --json" --help-contract --broken-pipe --strict`
   - `G5`: `python3 -B scripts/build_site.py --check --strict --json`
4. **적용 경계 및 한계 (`Limit`)**
   - 백엔드 API, 로그인, 브라우저 내 원격 셸 실행기, 외부 분석 스크립트는 의도적으로 제외했습니다.
   - `GIF` 재생성은 로컬에 `vhs`와 `~/githubs/bin/` 도구들이 설치된 환경에서 수행합니다.

## 로컬 실행 및 재생성

```bash
# 1. 실측 출력 갱신 및 docs/data.json · docs/data.js 재생성
python3 -B scripts/build_site.py --capture-samples --json

# 2. 자산·카탈로그·OWASP ASVS 정적 보안 무결성 검증
python3 -B scripts/build_site.py --check --strict --json

# 3. 16개 실행 화면 GIF 재생성
for tape in tapes/[01]*.tape; do vhs "$tape"; done

# 4. 로컬 정적 웹 미리보기
python3 -m http.server 8080 --directory docs
```
