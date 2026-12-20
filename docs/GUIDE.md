---
title: cli-showcase-guide
description: 'cli-showcase 3-평면 제어 평면 시제품 아키텍처, 4대 설계 패턴, AUDIT-05 선행 연구(SyPet 등), 18종 시나리오 및 로컬 재현·검증 가이드'
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-19'
updated_date: '2026-12-20'
---

# cli-showcase 상세 아키텍처 · 선행 연구 · 재현 가이드

<!-- [왜] 루트 README.md의 가독성 분량 상한을 지키면서도 3-평면 제어 평면 시제품 설계 의도, 4대 아키텍처 패턴, AUDIT-05 학술·산업계 참고 문헌(SyPet 포함), Why·How·Verify·Limit 상세, 18종 시나리오 카탈로그와 G1~G5 검증 명령을 단 한 줄의 누락 없이 보존해야 한다. -->
<!-- [동작] cli-showcase의 오프라인 정적 타입 파이프 열거 시제품(pipe_dp.py)과 무빌드 정적 쇼케이스(build_site.py, tapes/, docs/)의 아키텍처·패턴·문헌 경계·로컬 재현 절차를 단일 가이드로 정리한다. -->
<!-- [확인] ~/githubs/bin/docsync check --strict . 및 ~/githubs/bin/source-header lint --strict 실행과 python3 -B scripts/build_site.py --check --strict --json으로 링크·표·유출 무결성을 확인한다. -->
<!-- [한계] 본 문서는 현행 오프라인 정적 시제품의 구조와 재현 절차를 기록하며, 런타임 대형 언어 모델 플래너와 토큰 절감 실측 벤치마크는 향후 실험 2 범위로 분리한다. -->

---

## 1. 설계 의도: 인공지능 에이전트를 위한 결정론적 제어 평면 시제품 (3-Plane Architecture Prototype)

이 프로젝트는 **단일 정본 카탈로그 + 전선 포맷 타입 시스템 + 비트마스크 동적 계획법(Bitmask Dynamic Programming)**을 확률적 대형 언어 모델(Large Language Model) 앞단에 두는 **3-평면 제어 평면(Control Plane)** 목표 아키텍처의 **오프라인 정적 타입 파이프 조합 열거 시제품 및 쇼케이스**입니다.

> **명확한 구현 경계**: 현재 [`scripts/pipe_dp.py`](../scripts/pipe_dp.py)는 런타임 대형 언어 모델 호출, 병렬 단방향 비순환 그래프(Directed Acyclic Graph) 디스패처, 동적 권한 오염 추적을 포함하지 않는 **오프라인 정적 선형 파이프 열거기**(현행 모델링 명령 59종 · 102개 단계 정점 · 36개 전선 타입 · 1,689개 유효 경로, 비파이프 미모델링 21종)이며, 토큰 절감 실측은 향후 실험 2 실행형 제어 평면 승격 단계의 측정 대상입니다.

1. **의도 계층 (Intent Layer — 향후 대형 언어 모델 연동 목표)**
   - 목표 상태와 필수 통과 게이트 조건만 선언하고, 셸 명령어 플래그와 파이프 연결을 즉흥 추측하지 않도록 분리합니다.
2. **제어 평면 (Control Plane — 현행 오프라인 타입 그래프 · 비트마스크 동적 계획법 시제품)**
   - 선행 안전 게이트(`dry-run · req-lint · source-header · 정책 검증`) 충족 여부와 전선 타입 호환성을 상태 전이 그래프로 검증·열거합니다.
   - 내부 탐색 엔진([`scripts/pipe_dp.py`](../scripts/pipe_dp.py))은 향후 실행형 질의 플래너(`cli-catalog plan`)로 승격하기 전 단계의 오프라인 조합 시제품입니다.
   - 다형성 필터(`grep`, `sort`, `head`)의 타입 밀수를 막기 위해 전선 직렬화 포맷(`:json`, `:ndjson`, `:lines` 등)과 도메인을 결합한 타입 보존 전이 규칙 위에서 상향식 비트마스크 동적 계획법을 수행합니다.
3. **데이터 평면 (Data Plane — 표준 파이프 명령줄 도구 · 하드웨어 승인 게이트)**
   - 조합된 파이프라인을 표준 입출력(`stdin`/`stdout`)과 표준 6키 `JSON` 봉투(`CLI-01 ~ CLI-09`)로 결정론적 실행하고, 고위험 외부 푸시는 `enclave-ssh-queue` 하드웨어 승인 게이트로 최종 잠급니다.

---

## 2. 적용 아키텍처 및 4대 소프트웨어 설계 패턴

1. **파이프 앤 필터 아키텍처 (Pipes and Filters Architecture)**
   - 4단계 단방향 비순환 그래프(`Stage 0` 원천 생성 → `Stage 1` 필터·추출·변환 → `Stage 2` 검증·계획·빌드 → `Stage 3` 집계·요약·표시)로 각 도구를 독립 필터로 분리하고 파이프(`|`)로 연결합니다.
2. **유닉스 철학 (Unix Philosophy) 및 클라우드 네이티브 명령줄 인터페이스 패턴 (`12-Factor CLI` · `clig.dev`)**
   - 한 가지 일만 정확히 수행하는 도구가 표준 입출력으로 줄바꿈 구분 `JSON`(`NDJSON`)을 주고받고, 진단·오류 메시지는 표준 오류(`stderr`)로 분리합니다.
3. **봉투 패턴 (Envelope Pattern) 및 계약 기반 설계 (Design by Contract)**
   - 표준 6키 `JSON` 봉투(`schema_version`, `tool`, `command`, `verdict`, `summary`, `items`)와 `JSON Schema Draft 2020-12 (CLI-07)` 계약을 강제해 규격 위반 시 실패 닫힘(Fail-Closed)으로 즉시 차단합니다.
4. **인공지능 에이전트의 코드 실행·도구 합성 패턴 (Tool Composition / CodeAct)**
   - 반복 함수 호출(Function Calling) 대신 전선 포맷 타입 시스템과 비트마스크 동적 계획법(`Bitmask Dynamic Programming`)으로 사전 증명된 유효 파이프라인 조합식을 한 번에 합성 실행합니다.

---

## 3. 학술·산업계 개념적 영감 및 향후 목표 (`AUDIT-05`)

> **적용 범위 고지 (`AUDIT-05`)**: 아래 문헌은 본 오프라인 정적 파이프 열거 시제품이 이미 구현·실증한 기법이 아니라, **개념적 영감 및 향후 실행형 제어 평면(실험 2)에서 참고할 선행 연구**입니다. 현재 `scripts/pipe_dp.py`는 선형 유닉스 파이프 조합의 오프라인 열거(`SyPet`류 타입 도달성 탐색의 경량 시제품)까지만 구현합니다.

| 갈래 | 논문 · 프로젝트 · 실무자 | 출처 · 연도 | 본 저장소와의 관계 (개념적 영감 vs 미구현 목표) |
| :--- | :--- | :--- | :--- |
| **타입 컴포넌트 합성 (직계 영감)** | **SyPet** (*Component-Based Synthesis for Complex APIs*, Yu Feng 외) | ACM POPL 2017 · `DOI:10.1145/3009837.3009851` | 입출력 타입 시그니처 기반 도구 연결 탐색(`pipe_dp.py` 오프라인 선형 파이프 열거의 직접 이론 영감) |
| **뉴로-심볼릭 제어 평면 (향후 목표)** | **LLM-Modulo** (*LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks*, Subbarao Kambhampati 외, ASU) | ICML 2024 · `arXiv:2402.01817` | 향후 실행형 플래너 승격 시 언어 모델 제안기와 외부 기호 검증기 분리 참고(현재 미구현) |
| **형식 플래너 분리 (향후 목표)** | **LLM+P** (*Empowering Large Language Models with Optimal Planning Proficiency*, Bo Liu 외) | 2023 · `arXiv:2304.11477` | 자연어 의도 번역과 기호 플래너 분리 목표 참고(현재 런타임 LLM 번역 미구현) |
| **코드 행동 공간 (개념적 영감)** | **CodeAct** (*Executable Code Actions Elicit Better LLM Agents*, Xingyao Wang 외) | ICML 2024 · `arXiv:2402.01030` | 단발 JSON 호출 대신 조합 가능한 실행 코드·유닉스 파이프 행동 공간의 이론적 배경 |
| **산업계 코드 실행 (외부 비교 참고)** | **Anthropic “Code Execution with MCP”** · **Cloudflare “Code Mode”** | 2025 | 외부 산업계 토큰 절감 사례 참고 *(본 저장소 자체 토큰 벤치마크는 아직 미수행)* |
| **유닉스 철학 CLI 하네스** | **Mario Zechner (`Pi`)** · **Simon Willison (`llm`)** · **Daniel Miessler (`Fabric`)** | 2023–2025 | 로컬 유닉스 파이프(`stdin \| stdout`) 기반 결정론적 명령줄 하네스 실무 계보 |

### 적용 공학·보안 표준 참고

| 표준 · 규격 | 적용 범위 | 근거 문서 |
| :--- | :--- | :--- |
| `PMBOK Guide 8th Edition (Table 4-1)` | 프로젝트 헌장, 범위 기술서, 리스크 분류, 마일스톤 | [`specs/PROJECT_CHARTER.md`](../specs/PROJECT_CHARTER.md) |
| `ISO/IEC/IEEE 29148` · `EARS` 6대 구문 | 상위 목표(`G-001~G-003`), 환경 가정(`ASM`), 기능·비기능 요구사항(`FR`/`NFR`) | [`specs/SRS.md`](../specs/SRS.md) |
| `SWEBOK V4.0a` · `ISO/IEC/IEEE 29119-3` · `ISTQB CTFL v4.0.1` | 양방향 추적성(`ADR-001~ADR-008`), 리스크 기반 테스트 계획, `G1~G5` 게이트 | [`specs/RTM.md`](../specs/RTM.md) · [`specs/TEST_PLAN.md`](../specs/TEST_PLAN.md) |
| `OWASP ASVS v5.0.0` · `WCAG 2.1 AA` | 엄격 `Content-Security-Policy`, `innerHTML` 0건, 외부 자원 0건, 색상 대비 `>= 4.5:1` | [`scripts/site_data.py`](../scripts/site_data.py) · [`tests/test_cli_showcase.py`](../tests/test_cli_showcase.py) |
| `POSIX.1-2024` · `12-Factor CLI` · `clig.dev` · `CLI-01 ~ CLI-09` | 표준 도움말, `--dry-run`, `SIGPIPE(141)`, 표준 6키 `JSON`·`NDJSON` 봉투 | [`scripts/build_site.py`](../scripts/build_site.py) |

---

## 4. 설계 요약 (`Why · How · Verify · Limit`)

1. **왜 필요한가 (`Why`)**
   - 확률적 언어 모델이 추측으로 파일을 고치거나 반복 함수 호출로 문맥을 소모하는 문제를 줄이고, 3계층 명령줄 도구 카탈로그(현행 정본 80종: 자체 제작 21종 · 외부 고정 39종 · 운영체제 기본 20종), 9대 블랙박스 계약(`CLI-01 ~ CLI-09`), 4대 합성 아키텍처를 실제 실행 화면으로 검증·공유해야 합니다.
2. **어떻게 동작하는가 (`How`)**
   - [`tapes/`](../tapes/): 터미널 녹화 도구 `vhs`로 실제 명령줄 파이프 18종(자체 제작 도구 + 외부·운영체제 조합)을 결정론적 `GIF`(`1200x680`)로 녹화합니다.
   - [`scripts/pipe_dp.py`](../scripts/pipe_dp.py): 4단계 전선 타입 단방향 비순환 그래프에서 상향식 비트마스크 동적 계획법으로 유효 파이프라인 1,689개(경량 1,254 · 무거움 435 · 자체 도구 포함 1,287)를 중복 0건으로 산출합니다.
   - [`scripts/build_site.py`](../scripts/build_site.py) 및 [`scripts/site_data.py`](../scripts/site_data.py): `bin-cli-catalog.json` 단일 정본과 실측 명령 출력([`specs/captured-samples.json`](../specs/captured-samples.json))을 읽어 로컬 홈 경로를 `~`로 살균한 `docs/data.json`과 `docs/data.js`를 원자적으로 생성·검증합니다.
   - [`docs/`](.): 무빌드 정적 `HTML + CSS + JavaScript + 인라인 SVG 다이어그램`(GitHub Pages 직접 서빙, 엄격 `Content-Security-Policy` 화이트리스트, `innerHTML` 0건, 외부 자원 0건).
3. **무엇으로 확인하는가 (`Verify` · `SWEBOK G1 ~ G5`)**
   - `G1`: `req-lint check specs/SRS.md --require-trace specs/RTM.md --strict`
   - `G3`: `source-header lint --strict scripts/ tests/ specs/`, `ruff check scripts/ tests/`, `python3 -B ../dev-tools/engineering-baselines/arch-fitness.py --strict .`
   - `G4`: `python3 -B -m unittest discover -s tests -p "test_*.py" -v`, `cli-audit scripts/build_site.py --pipe-probe "--dry-run --json" --help-contract --broken-pipe --strict`
   - `G5`: `python3 -B scripts/build_site.py --check --strict --json`, `docsync check --strict .`
4. **적용 경계 및 한계 (`Limit`)**
   - 백엔드 API, 로그인, 브라우저 내 원격 셸 실행기, 외부 분석 스크립트는 의도적으로 제외했습니다.
   - `GIF` 재생성은 로컬에 `vhs`와 `~/githubs/bin/` 도구들이 설치된 환경에서 수행합니다.
   - `bin-cli-catalog.json` 정본에 신규 도구가 추가될 때는 `pipe_dp.py`·`scenarios.py`·`docs/data.json` 스냅샷을 함께 동기화해야 `build_site.py --check --strict`가 통과합니다.

---

## 5. 18종 실전 터미널 파이프 시나리오 목록 (`tapes/`)

| 번호 | 시나리오 ID | 계층 조합 | 녹화 스크립트 | 핵심 검증 파이프 주제 |
| :-: | :--- | :---: | :--- | :--- |
| `01` | `01-catalog-audit` | `self+oss` | [`01-catalog-audit.tape`](../tapes/01-catalog-audit.tape) | 단일 정본 도구 자가 탐색 및 7규칙 빠른 샘플·9대 계약 전수 감사 |
| `02` | `02-work-order-plan` | `self+oss` | [`02-work-order-plan.tape`](../tapes/02-work-order-plan.tape) | 백로그 의존 그래프 위상 정렬 → 에이전트 실행 계획 자동 조립 |
| `03` | `03-header-req-lint` | `self+oss` | [`03-header-req-lint.tape`](../tapes/03-header-req-lint.tape) | 소스 헤더 상태 스트리밍 → 요구사항 명세 및 추적성 린트 |
| `04` | `04-standards-lint` | `self+oss` | [`04-standards-lint.tape`](../tapes/04-standards-lint.tape) | 공학 표준 문서 탐색 → 머리말 파일 수 집계 및 4절 규격 검증 |
| `05` | `05-ops-rca-upkeep` | `self+oss` | [`05-ops-rca-upkeep.tape`](../tapes/05-ops-rca-upkeep.tape) | 근본 원인 분석 기록 검색 및 운영 런북·규칙 동기화 점검 |
| `06` | `06-checkpoint-kray` | `self+oss` | [`06-checkpoint-kray.tape`](../tapes/06-checkpoint-kray.tape) | 세션 체크포인트 조회 및 eBPF 22종 프로토콜 프레임 검사 |
| `07` | `07-toolchain-matrix-catalog` | `self+oss+builtin` | [`07-toolchain-matrix-catalog.tape`](../tapes/07-toolchain-matrix-catalog.tape) | 33개 저장소 런타임 매트릭스 및 `~/githubs/bin` 심볼릭 링크 교차 검증 |
| `08` | `08-diagram-dryrun-build` | `self+oss+builtin` | [`08-diagram-dryrun-build.tape`](../tapes/08-diagram-dryrun-build.tape) | Graphviz 다이어그램 원본 탐색·정렬 → 렌더링 계획 미리보기(`--dry-run`) |
| `09` | `09-hooks-provenance-doctor` | `self+oss` | [`09-hooks-provenance-doctor.tape`](../tapes/09-hooks-provenance-doctor.tape) | Git 커밋 프로비넌스·애자일 테스트 주도 개발 훅 진단 → YAML 보고 |
| `10` | `10-raw-stdin-ears-lint` | `self+builtin` | [`10-raw-stdin-ears-lint.tape`](../tapes/10-raw-stdin-ears-lint.tape) | 요구사항 원문 표준 입력(`-`) 직접 린트 → 파이썬 릴리스 자동 게이트 |
| `11` | `11-ripgrep-header-streaming` | `self+oss+builtin` | [`11-ripgrep-header-streaming.tape`](../tapes/11-ripgrep-header-streaming.tape) | 초고속 코드 검색(`rg`) → 경로 정규화(`sed`) → 소스 헤더 연쇄 감사 |
| `12` | `12-polyglot-static-lint` | `oss+builtin` | [`12-polyglot-static-lint.tape`](../tapes/12-polyglot-static-lint.tape) | Python(`ruff`)·POSIX 셸(`shellcheck`) 표준 입력 린트 및 코드 규모 집계 |
| `13` | `13-sigpipe-streaming-hygiene` | `self+oss+builtin` | [`13-sigpipe-streaming-hygiene.tape`](../tapes/13-sigpipe-streaming-hygiene.tape) | 줄바꿈 구분 `JSON` 스트리밍·상위 슬라이싱(`head`)·명시 대상 병렬 감사 |
| `14` | `14-ops-scripts-archive-dryrun` | `self+oss` | [`14-ops-scripts-archive-dryrun.tape`](../tapes/14-ops-scripts-archive-dryrun.tape) | 운영 스크립트 스트리밍·중앙 문서 데몬·런타임 제거 드라이런 미리보기 |
| `15` | `15-backlog-git-deadcode` | `oss+builtin` | [`15-backlog-git-deadcode.tape`](../tapes/15-backlog-git-deadcode.tape) | 백로그 태스크 조회·Git 커밋 해시 열 추출(`awk`)·데드코드 정적 탐지 |
| `16` | `16-domain-freq-bat-view` | `self+oss+builtin` | [`16-domain-freq-bat-view.tape`](../tapes/16-domain-freq-bat-view.tape) | 명령 도메인 빈도 집계(`sort \| uniq -c`) 및 비대화형 구문 뷰어(`bat`) |
| `17` | `17-turn-matrix-rubric` | `self+oss` | [`17-turn-matrix-rubric.tape`](../tapes/17-turn-matrix-rubric.tape) | 매 턴 명령어 실행 스냅샷(`NDJSON`) 캡처 → 실험 2 루브릭 자동 채점 파이프 |
| `18` | `18-docsync-refactoring-gates` | `self+oss` | [`18-docsync-refactoring-gates.tape`](../tapes/18-docsync-refactoring-gates.tape) | 문서 정합성(`docsync`) · 기계적·도메인 리팩토링 검증 게이트 파이프 |

---

## 6. 로컬 실행·재생성 및 검증 명령 상세

```bash
# 1. 실측 출력 갱신 및 docs/data.json · docs/data.js 재생성
python3 -B scripts/build_site.py --capture-samples --json

# 2. 자산·카탈로그·OWASP ASVS 정적 보안 무결성 검증
python3 -B scripts/build_site.py --check --strict --json

# 3. 18개 실행 화면 GIF 재생성 (로컬 vhs 및 ~/githubs/bin 필요)
for tape in tapes/[01]*.tape; do vhs "$tape"; done

# 4. 로컬 정적 웹 미리보기
python3 -m http.server 8080 --directory docs

# 5. 전체 게이트 검증 (G1 · G3 · G4 · 문서일치)
req-lint check specs/SRS.md --require-trace specs/RTM.md --strict
source-header lint --strict scripts/ tests/ specs/
ruff check scripts/ tests/
python3 -B -m unittest discover -s tests -p "test_*.py" -v
cli-audit scripts/build_site.py --pipe-probe "--dry-run --json" --help-contract --broken-pipe --strict
docsync check --strict .
```
