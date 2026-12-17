# cli-showcase — 결정론적 개발을 위한 명령줄 도구 조립 쇼케이스

> **라이브 GitHub Pages**: `https://coralstay.github.io/cli-showcase/`  
> **라이선스**: `AGPL-3.0-only`

이 명령줄 인터페이스(CLI) 도구 모음의 목적은 확률적 추측에 의존하는 인공지능 개발 과정을 **결정론적(Deterministic)**으로 만드는 것입니다. `coralstay` 워크스페이스의 3계층 명령줄 도구(자체 제작 17종 · 외부 고정 39종 · 운영체제 기본 20종)를 4대 소프트웨어 아키텍처 패턴으로 조립해 탐색·계획·린트·감사·운영 점검을 매번 동일한 규격과 종료 코드로 수행하는 실측 `GIF`·`SVG` 다이어그램·`JSON` 정적 웹사이트 저장소입니다.

## 설계 의도: 인공지능 에이전트를 위한 결정론적 제어 평면 (3-Plane Architecture)

이 프로젝트는 단순한 웹 전시가 아니라, **단일 정본 카탈로그 + 전선 포맷 타입 시스템 + 비트마스크 동적 계획법(Bitmask Dynamic Programming)**을 확률적 대형 언어 모델(Large Language Model) 앞단에 두는 **제어 평면(Control Plane)**으로 설계·실증하기 위해 만들었습니다.

1. **의도 계층 (Intent Layer — 대형 언어 모델)**: 목표 상태와 필수 통과 게이트 조건만 선언하고, 셸 명령어 플래그와 파이프 연결을 즉흥 추측하지 않습니다.
2. **제어 평면 (Control Plane — 카탈로그 · 타입 그래프 · 비트마스크 동적 계획법)**: 선행 안전 게이트(`dry-run · req-lint · source-header · 정책 검증`) 충족 여부와 전선 타입 호환성을 상태 전이 그래프 구조 자체로 강제합니다. 이 쇼케이스는 그 제어 평면 설계가 실제 로컬 도구에서 동작함을 증명하는 스냅샷이며, 내부 탐색 엔진(`scripts/pipe_dp.py`)은 목표 기반 질의형 플래너의 기반입니다.
3. **데이터 평면 (Data Plane — 표준 파이프 명령줄 도구 · 하드웨어 승인 게이트)**: 제어 평면이 증명한 파이프라인을 표준 입출력(`stdin`/`stdout`)과 표준 6키 `JSON` 봉투(`CLI-01 ~ CLI-09`)로 1회 결정론적 실행하고, 고위험 외부 푸시는 `enclave-ssh-queue` 하드웨어 승인 게이트로 최종 잠급니다.

## 적용 아키텍처 및 4대 설계 패턴

1. **파이프 앤 필터 아키텍처 (Pipes and Filters Architecture)**: 4단계 단방향 비순환 그래프(원천 생성 → 필터·추출 → 검증·계획·빌드 → 집계·요약)로 각 도구를 독립 필터로 분리하고 파이프(`|`)로 연결합니다.
2. **유닉스 철학 (Unix Philosophy) 및 클라우드 네이티브 명령줄 인터페이스 패턴 (`12-Factor CLI` · `clig.dev`)**: 한 가지 일만 정확히 수행하는 도구가 표준 입출력으로 줄바꿈 구분 JSON(`NDJSON`)을 주고받고, 진단·오류 메시지는 표준 오류(`stderr`)로 분리합니다.
3. **봉투 패턴 (Envelope Pattern) 및 계약 기반 설계 (Design by Contract)**: 표준 6키 JSON 봉투(`schema_version`, `tool`, `command`, `verdict`, `summary`, `items`)와 `JSON Schema Draft 2020-12 (CLI-07)` 계약을 강제해 규격 위반 시 실패 닫힘(Fail-Closed)으로 즉시 차단합니다.
4. **인공지능 에이전트의 코드 실행·도구 합성 패턴 (Tool Composition / CodeAct)**: 반복 함수 호출(Function Calling) 대신 전선 포맷 타입 시스템과 비트마스크 동적 계획법(`Bitmask Dynamic Programming`)으로 사전 증명된 유효 파이프라인 조합식을 한 번에 합성 실행합니다.

## 학술·산업계 선행 근거 (Prior Art & Grounding)

| 갈래 | 논문 · 프로젝트 · 실무자 | 출처 · 연도 | 이 아키텍처와의 연결 지점 |
| :--- | :--- | :--- | :--- |
| **뉴로-심볼릭 제어 평면** | **LLM-Modulo** (*LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks*, Subbarao Kambhampati 외, ASU) | ICML 2024 · `arXiv:2402.01817` | 대형 언어 모델은 제안기로 두고 외부 결정론적 기호 검증기·플래너가 계획 타당성을 통제 |
| **형식 플래너 분리** | **LLM+P** (*Empowering Large Language Models with Optimal Planning Proficiency*, Bo Liu 외, UT Austin · Sony AI) | 2023 · `arXiv:2304.11477` | 자연어 의도 번역(언어 모델)과 최적 실행 계획 탐색(고전 기호 플래너) 분리 |
| **타입 도구 그래프 탐색** | **ControlLLM** (*Augment Language Models with Tools by Searching on Graphs*, Zhaoyang Liu 외, Shanghai AI Lab) | 2023 · `arXiv:2310.17796` | 도구와 타입 호환 자원 간선(`Tool-Resource Edge`) 위에서 그래프 탐색(`Thoughts-on-Graph`)으로 유효 파이프라인 합성 |
| **코드 행동 공간** | **CodeAct** (*Executable Code Actions Elicit Better LLM Agents*, Xingyao Wang 외, UIUC · Apple) | ICML 2024 · `arXiv:2402.01030` | 단발 `JSON` 함수 호출 대신 실행 가능한 코드·파이프 조합을 단일 행동 공간으로 사용 |
| **컴파일러 DAG 스케줄링** | **LLMCompiler** (*An LLM Compiler for Parallel Function Calling*, Sehoon Kim 외, UC Berkeley) | ICML 2024 · `arXiv:2312.04511` | 도구 호출을 단방향 비순환 그래프(`DAG`) 계획·의존성 추적·병렬 실행으로 분리 |
| **제어/데이터 흐름 분리** | **CaMeL** (*Defeating Prompt Injections by Design*, Edoardo Debenedetti 외, Google DeepMind · ETH Zurich) | 2025 · `arXiv:2503.18813` | 제어 흐름과 데이터 흐름을 구조적으로 분리하고 권한(`Capability`) 정책 게이트로 비인가 전이 차단 |
| **산업계 코드 실행** | **Anthropic “Code Execution with MCP”** · **Cloudflare “Code Mode”** (`@cloudflare/codemode`) | 2025 | 도구 카탈로그를 온디맨드 탐색하고 대량 중간 데이터를 문맥 창 바깥에서 처리해 토큰 75~99% 절감 |
| **유닉스 철학 CLI 하네스** | **Mario Zechner (`Pi`)** · **Simon Willison (`llm`)** · **Daniel Miessler (`Fabric`)** | 2023–2025 | 확률적 언어 모델을 엄격한 스키마와 로컬 유닉스 파이프(`stdin \| stdout`)라는 결정론적 하네스로 감싸 예측 가능성 확보 |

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
