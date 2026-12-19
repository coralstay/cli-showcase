# cli-showcase — 결정론적 개발을 위한 명령줄 도구 조립 쇼케이스

> **라이브 GitHub Pages**: `https://coralstay.github.io/cli-showcase/`  
> **라이선스**: `AGPL-3.0-only`

이 명령줄 인터페이스(CLI) 도구 모음의 목적은 확률적 추측에 의존하는 인공지능 개발 과정을 **결정론적(Deterministic)**으로 만드는 것입니다. `coralstay` 워크스페이스의 3계층 명령줄 도구(자체 제작 17종 · 외부 고정 39종 · 운영체제 기본 20종)를 4대 소프트웨어 아키텍처 패턴으로 조립해 탐색·계획·린트·감사·운영 점검을 매번 동일한 규격과 종료 코드로 수행하는 실측 `GIF`·`SVG` 다이어그램·`JSON` 정적 웹사이트 저장소입니다.

## 설계 의도: 인공지능 에이전트를 위한 결정론적 제어 평면 시제품 (3-Plane Architecture Prototype)

이 프로젝트는 **단일 정본 카탈로그 + 전선 포맷 타입 시스템 + 비트마스크 동적 계획법(Bitmask Dynamic Programming)**을 확률적 대형 언어 모델(Large Language Model) 앞단에 두는 **3-평면 제어 평면(Control Plane)** 목표 아키텍처의 **오프라인 정적 타입 파이프 조합 열거 시제품 및 쇼케이스**입니다. *(명확한 구현 경계: 현재 `scripts/pipe_dp.py`는 런타임 대형 언어 모델 호출·병렬 DAG 디스패처·동적 권한 오염 추적을 포함하지 않는 오프라인 정적 55정점 선형 파이프 열거기이며, 토큰 절감 실측은 향후 실험 2 실행형 제어 평면 승격 단계의 측정 대상입니다.)*

1. **의도 계층 (Intent Layer — 향후 대형 언어 모델 연동 목표)**: 목표 상태와 필수 통과 게이트 조건만 선언하고, 셸 명령어 플래그와 파이프 연결을 즉흥 추측하지 않도록 분리합니다.
2. **제어 평면 (Control Plane — 현행 오프라인 타입 그래프 · 비트마스크 동적 계획법 시제품)**: 선행 안전 게이트(`dry-run · req-lint · source-header · 정책 검증`) 충족 여부와 전선 타입 호환성을 상태 전이 그래프로 검증·열거합니다. 내부 탐색 엔진(`scripts/pipe_dp.py`)은 향후 실행형 질의 플래너(`cli-catalog plan`)로 승격하기 전 단계의 오프라인 조합 시제품입니다.
3. **데이터 평면 (Data Plane — 표준 파이프 명령줄 도구 · 하드웨어 승인 게이트)**: 조합된 파이프라인을 표준 입출력(`stdin`/`stdout`)과 표준 6키 `JSON` 봉투(`CLI-01 ~ CLI-09`)로 결정론적 실행하고, 고위험 외부 푸시는 `enclave-ssh-queue` 하드웨어 승인 게이트로 최종 잠급니다.

## 적용 아키텍처 및 4대 설계 패턴

1. **파이프 앤 필터 아키텍처 (Pipes and Filters Architecture)**: 4단계 단방향 비순환 그래프(원천 생성 → 필터·추출 → 검증·계획·빌드 → 집계·요약)로 각 도구를 독립 필터로 분리하고 파이프(`|`)로 연결합니다.
2. **유닉스 철학 (Unix Philosophy) 및 클라우드 네이티브 명령줄 인터페이스 패턴 (`12-Factor CLI` · `clig.dev`)**: 한 가지 일만 정확히 수행하는 도구가 표준 입출력으로 줄바꿈 구분 JSON(`NDJSON`)을 주고받고, 진단·오류 메시지는 표준 오류(`stderr`)로 분리합니다.
3. **봉투 패턴 (Envelope Pattern) 및 계약 기반 설계 (Design by Contract)**: 표준 6키 JSON 봉투(`schema_version`, `tool`, `command`, `verdict`, `summary`, `items`)와 `JSON Schema Draft 2020-12 (CLI-07)` 계약을 강제해 규격 위반 시 실패 닫힘(Fail-Closed)으로 즉시 차단합니다.
4. **인공지능 에이전트의 코드 실행·도구 합성 패턴 (Tool Composition / CodeAct)**: 반복 함수 호출(Function Calling) 대신 전선 포맷 타입 시스템과 비트마스크 동적 계획법(`Bitmask Dynamic Programming`)으로 사전 증명된 유효 파이프라인 조합식을 한 번에 합성 실행합니다.

## 학술·산업계 개념적 영감 및 향후 목표 (Conceptual Inspiration & Future Targets)

> **적용 범위 고지 (`AUDIT-05`)**: 아래 문헌은 본 오프라인 정적 파이프 열거 시제품이 이미 구현·실증한 기법이 아니라, **개념적 영감 및 향후 실행형 제어 평면(실험 2)에서 참고할 선행 연구**입니다. 현재 `pipe_dp.py`는 선형 유닉스 파이프 조합의 오프라인 열거(`SyPet`류 타입 도달성 탐색의 경량 시제품)까지만 구현합니다.

| 갈래 | 논문 · 프로젝트 · 실무자 | 출처 · 연도 | 본 저장소와의 관계 (개념적 영감 vs 미구현 목표) |
| :--- | :--- | :--- | :--- |
| **타입 컴포넌트 합성 (직계 영감)** | **SyPet** (*Component-Based Synthesis for Complex APIs*, Yu Feng 외) | ACM POPL 2017 · `DOI:10.1145/3009837.3009851` | 입출력 타입 시그니처 기반 도구 연결 탐색(`pipe_dp.py` 오프라인 선형 파이프 열거의 직접 이론 영감) |
| **뉴로-심볼릭 제어 평면 (향후 목표)** | **LLM-Modulo** (*LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks*, Subbarao Kambhampati 외, ASU) | ICML 2024 · `arXiv:2402.01817` | 향후 실행형 플래너 승격 시 언어 모델 제안기와 외부 기호 검증기 분리 참고(현재 미구현) |
| **형식 플래너 분리 (향후 목표)** | **LLM+P** (*Empowering Large Language Models with Optimal Planning Proficiency*, Bo Liu 외) | 2023 · `arXiv:2304.11477` | 자연어 의도 번역과 기호 플래너 분리 목표 참고(현재 런타임 LLM 번역 미구현) |
| **코드 행동 공간 (개념적 영감)** | **CodeAct** (*Executable Code Actions Elicit Better LLM Agents*, Xingyao Wang 외) | ICML 2024 · `arXiv:2402.01030` | 단발 JSON 호출 대신 조합 가능한 실행 코드·유닉스 파이프 행동 공간의 이론적 배경 |
| **산업계 코드 실행 (외부 비교 참고)** | **Anthropic “Code Execution with MCP”** · **Cloudflare “Code Mode”** | 2025 | 외부 산업계 토큰 절감 사례 참고 *(본 저장소 자체 토큰 벤치마크는 아직 미수행)* |
| **유닉스 철학 CLI 하네스** | **Mario Zechner (`Pi`)** · **Simon Willison (`llm`)** · **Daniel Miessler (`Fabric`)** | 2023–2025 | 로컬 유닉스 파이프(`stdin \| stdout`) 기반 결정론적 명령줄 하네스 실무 계보 |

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
