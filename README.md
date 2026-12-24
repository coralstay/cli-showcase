---
title: cli-showcase
description: 'coralstay 3계층 명령줄 도구 조립 쇼케이스 및 오프라인 정적 타입 파이프 열거 시제품 정적 웹사이트 저장소'
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-17'
updated_date: '2026-12-20'
---

# cli-showcase

- **소개**: 확률적 추측에 의존하는 인공지능 개발 과정을 결정론적(Deterministic)으로 전환하기 위해 `coralstay` 워크스페이스의 3계층 명령줄 도구(정본 카탈로그 자체 제작 21종 · 외부 고정 39종 · 운영체제 기본 20종, 총 80종)를 4대 아키텍처 패턴으로 조립한 오프라인 정적 타입 파이프 열거 시제품 및 실측 `GIF`·`SVG`·`JSON` 정적 웹사이트 저장소입니다.
- **실측 · 특징**: 현행 빌드 스냅샷 기준 모델링 명령 59종(102개 단계 정점 · 36개 전선 타입 · 1,689개 유효 파이프 경로: 경량 1,254 · 무거움 435 · 자체 도구 포함 1,287)과 18종 실측 터미널 `GIF`(`1200x680`)를 수록하며, 무빌드 정적 웹페이지는 엄격 `Content-Security-Policy` 화이트리스트 · `innerHTML` 0건 · 외부 자원 0건을 준수합니다. 단, `scripts/pipe_dp.py`는 런타임 대형 언어 모델 호출·병렬 디스패처·토큰 벤치마크가 없는 오프라인 정적 선형 파이프 열거 시제품입니다.
- **쇼케이스 · 실행**: 라이브 GitHub Pages (`https://coralstay.github.io/cli-showcase/`) · 데이터 검증 (`python3 -B scripts/build_site.py --check --strict --json`) · 로컬 미리보기 (`python3 -m http.server 8080 --directory docs`)
- **설계 · 시나리오 문서**: [아키텍처·패턴·선행 연구 가이드 (`docs/GUIDE.md`)](docs/GUIDE.md) · [18종 녹화 시나리오 (`tapes/`)](tapes/) · [검증 게이트·테스트 계획 (`specs/TEST_PLAN.md`)](specs/TEST_PLAN.md) · [공학 명세 정본 (`specs/`)](specs/) · [기술 스택 7종 추적 허브](docs/tech-stack/README.md)
- **실측 · 근거**: [표준 문서일치 리포트 (`VERIFICATION.md`)](docs/docsync/VERIFICATION.md) · [요구사항 명세 (`SRS.md`)](specs/SRS.md) · [양방향 추적성 매트릭스 (`RTM.md`)](specs/RTM.md)

---

## 1. 핵심 구조

본 저장소는 **단일 정본 카탈로그 + 전선 포맷 타입 시스템 + 비트마스크 동적 계획법(Bitmask Dynamic Programming)**을 확률적 대형 언어 모델(Large Language Model) 앞단에 두는 **3-평면 제어 평면(3-Plane Control Plane)** 목표 아키텍처의 **오프라인 정적 타입 파이프 조합 열거 시제품**입니다.

```mermaid
flowchart LR
    Catalog["bin-cli-catalog.json<br/>3계층 80종 단일 정본"] --> DP["scripts/pipe_dp.py<br/>4단계 전선 타입 비트마스크 DP<br/>(오프라인 선형 열거 시제품)"]
    Tapes["tapes/*.tape (18종)<br/>vhs 결정론적 GIF 녹화"] --> Builder["scripts/build_site.py<br/>경로 살균(~) · 원자적 빌드 · ASVS 검증"]
    DP --> Builder
    Builder --> Site["docs/ 무빌드 정적 웹<br/>data.json · data.js · SVG · GIF 18종"]
```

| 평면 · 패턴 | 현행 구현 상태 | 역할 및 계약 |
| :--- | :---: | :--- |
| **의도 계층 (`Intent Layer`)** | 향후 목표 | 목표 상태와 통과 게이트만 선언하고 셸 플래그·파이프 즉흥 추측을 분리(런타임 대형 언어 모델 연동 미구현) |
| **제어 평면 (`Control Plane`)** | 오프라인 시제품 | `scripts/pipe_dp.py`가 전선 포맷(`:json`·`:ndjson`·`:lines`)과 타입 보존 규칙 위에서 4단계 단방향 비순환 그래프 선형 파이프를 열거(향후 `cli-catalog plan` 승격 전 단계) |
| **데이터 평면 (`Data Plane`)** | 구현·실측 | 표준 입출력(`stdin`/`stdout`), 표준 6키 `JSON` 봉투(`CLI-01 ~ CLI-09` · `JSON Schema 2020-12`), `enclave-ssh-queue` 하드웨어 승인 게이트 |
| **4대 소프트웨어 설계 패턴** | 적용 완료 | 파이프 앤 필터 4단계 그래프 · 유닉스 철학(`12-Factor CLI` · `clig.dev`) · 봉투/계약 기반 실패 닫힘 · 코드 실행·도구 합성(`Tool Composition`) |

> **적용 범위 고지 (`AUDIT-05`)**: 아래 문헌은 본 오프라인 정적 파이프 열거 시제품이 이미 구현·실증한 기법이 아니라, **개념적 영감 및 향후 실행형 제어 평면(실험 2)에서 참고할 선행 연구**입니다. 현재 `scripts/pipe_dp.py`는 선형 유닉스 파이프 조합의 오프라인 열거(`SyPet`류 타입 도달성 탐색의 경량 시제품)까지만 구현합니다.

| 갈래 | 논문 · 프로젝트 · 실무자 | 출처 · 연도 | 본 저장소와의 관계 (개념적 영감 vs 미구현 목표) |
| :--- | :--- | :--- | :--- |
| **타입 컴포넌트 합성 (직계 영감)** | **SyPet** (*Component-Based Synthesis for Complex APIs*, Yu Feng 외) | ACM POPL 2017 · `DOI:10.1145/3009837.3009851` | 입출력 타입 시그니처 기반 도구 연결 탐색(`pipe_dp.py` 오프라인 선형 파이프 열거의 직접 이론 영감) |
| **뉴로-심볼릭 제어 평면 (향후 목표)** | **LLM-Modulo** (*LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks*, Subbarao Kambhampati 외, ASU) | ICML 2024 · `arXiv:2402.01817` | 향후 실행형 플래너 승격 시 언어 모델 제안기와 외부 기호 검증기 분리 참고(현재 미구현) |
| **형식 플래너 분리 (향후 목표)** | **LLM+P** (*Empowering Large Language Models with Optimal Planning Proficiency*, Bo Liu 외) | 2023 · `arXiv:2304.11477` | 자연어 의도 번역과 기호 플래너 분리 목표 참고(현재 런타임 LLM 번역 미구현) |
| **코드 행동 공간 (개념적 영감)** | **CodeAct** (*Executable Code Actions Elicit Better LLM Agents*, Xingyao Wang 외) | ICML 2024 · `arXiv:2402.01030` | 단발 `JSON` 호출 대신 조합 가능한 실행 코드·유닉스 파이프 행동 공간의 이론적 배경 |
| **산업계 코드 실행 (외부 비교 참고)** | **Anthropic “Code Execution with MCP”** · **Cloudflare “Code Mode”** | 2025 | 외부 산업계 토큰 절감 사례 참고 *(본 저장소 자체 토큰 벤치마크는 아직 미수행)* |
| **유닉스 철학 CLI 하네스** | **Mario Zechner (`Pi`)** · **Simon Willison (`llm`)** · **Daniel Miessler (`Fabric`)** | 2023–2025 | 로컬 유닉스 파이프(`stdin \| stdout`) 기반 결정론적 명령줄 하네스 실무 계보 |

---

## 2. 저장소 구조

```text
cli-showcase/
├── specs/                     # PMBOK 8 헌장(PROJECT_CHARTER) · EARS SRS · RTM · TEST_PLAN · 실측 샘플 JSON
├── tapes/                     # vhs 선언형 터미널 파이프 녹화 스크립트 18종 (01~18 + _common.tape)
├── scripts/                   # pipe_dp.py (비트마스크 DP) · scenarios.py · site_data.py · build_site.py (표준 라이브러리 전용)
├── docs/                      # GitHub Pages 무빌드 정적 웹 (index.html, app.js, styles.css, data.json/js, assets/gifs/), GUIDE.md, docsync/
├── tests/                     # test_cli_showcase.py · test_pipe_dp_and_runtime.py (ASVS · WCAG · DP 동치 · JS 런타임)
├── .docsync.json              # docsync v2 선언적 매니페스트 (verification_lab)
├── .source-header.json        # 소스·명세 YAML 머리말 및 4절 주석 검사 설정
└── LICENSE                    # AGPL-3.0-only 라이선스 전문
```

---

## 3. 빠른 시작

```bash
# 1. 실측 출력 갱신 및 docs/data.json · docs/data.js 재생성
python3 -B scripts/build_site.py --capture-samples --json

# 2. 자산·카탈로그·OWASP ASVS 정적 보안 무결성 검증
python3 -B scripts/build_site.py --check --strict --json

# 3. 18개 실행 화면 GIF 재생성 (로컬 vhs 및 ~/githubs/bin 필요)
for tape in tapes/[01]*.tape; do vhs "$tape"; done

# 4. 로컬 정적 웹 미리보기 및 단위·문서일치 검증
python3 -m http.server 8080 --directory docs
python3 -B -m unittest discover -s tests -p "test_*.py" -v
docsync check --strict .
```

---

## 4. 문서 지도

| 구분 | 문서 · 경로 | 내용 |
| :--- | :--- | :--- |
| **상세 아키텍처 · 가이드** | [`docs/GUIDE.md`](docs/GUIDE.md) | 3-평면 제어 평면 시제품, 4대 설계 패턴, `AUDIT-05` 선행 연구 전체 표(`SyPet` 포함), `Why · How · Verify · Limit`, 18종 시나리오 표, `G1~G5` 명령 |
| **프로젝트 헌장 · 범위** | [`specs/PROJECT_CHARTER.md`](specs/PROJECT_CHARTER.md) | `PMBOK 8판 Table 4-1` 프로젝트 목적, 성공 기준, 리스크 분류, 마일스톤, 명시적 제외 범위 |
| **요구사항 명세서 (`SRS`)** | [`specs/SRS.md`](specs/SRS.md) | `ISO/IEC/IEEE 29148` · `EARS` 6대 구문 기반 상위 목표(`G-001~G-003`), `ASM`·`FR`·`NFR` 명세 |
| **양방향 추적성 (`RTM`)** | [`specs/RTM.md`](specs/RTM.md) | 요구사항 ↔ 설계 결정(`ADR-001~ADR-008`) ↔ 구현 심볼 ↔ 검증 오라클(`TEST-001~TEST-012`) 매트릭스 |
| **테스트 계획 · 게이트** | [`specs/TEST_PLAN.md`](specs/TEST_PLAN.md) | `ISO 29119-3` · `ISTQB v4.0.1` · `OWASP ASVS v5.0` 리스크 기반 테스트 계획 및 `SWEBOK G1~G5` 자동화 게이트 |
| **실전 녹화 시나리오** | [`tapes/`](tapes/) | 18종 실제 명령줄 파이프 `vhs` 녹화 스크립트(`01-catalog-audit.tape` ~ `18-docsync-refactoring-gates.tape`) |
| **표준 문서일치 리포트** | [`docs/docsync/VERIFICATION.md`](docs/docsync/VERIFICATION.md) | `docsync v2` 단일 사실 원장(`facts.v1.json`) 기반 표준 검증 메타 리포트 |
| **전체 공학 명세 디렉터리** | [`specs/`](specs/) | 프로젝트 헌장·요구사항·추적성·테스트 계획·실측 샘플(`captured-samples.json`) 전체 |
| **정적 웹 · 가이드 디렉터리** | [`docs/`](docs/) | GitHub Pages 무빌드 정적 웹사이트, 실측 `GIF` 18종, `GUIDE.md`, `docsync/` 산출물 |
| **기술 스택 추적 허브** | [`docs/tech-stack/README.md`](docs/tech-stack/README.md) | 7종 기술 스택·공식 문서·표준/오픈소스 추적 지도 |

- 별도 참고 문헌 디렉터리(`references`)는 두지 않고, `AUDIT-05` 학술·산업계 선행 연구(`SyPet` 등)와 적용 공학·보안 표준 근거를 본 문서, [`docs/GUIDE.md`](docs/GUIDE.md), [`specs/`](specs/)에 직접 통합 관리합니다(`.docsync.json` `not_applicable` 명시).

---

## 5. 적용 경계 및 라이선스

- **오프라인 시제품 경계 (`AUDIT-05`)**: 현재 `scripts/pipe_dp.py`는 런타임 대형 언어 모델 호출, 병렬 단방향 비순환 그래프 디스패처, 동적 권한 오염 추적, 자체 토큰 절감 벤치마크를 구현하지 않으며, 오프라인 정적 선형 파이프 열거 시제품까지만 제공합니다.
- **정적 웹사이트 제외 범위**: 백엔드 API, 사용자 로그인·인증, 브라우저 내 원격 셸 실행기, 외부 분석 스크립트·외부 CDN 자원(`0건`)은 의도적으로 제외했습니다.
- **재생성 및 카탈로그 동기화 한계**: `GIF` 재생성은 로컬 `vhs`와 `~/githubs/bin/` 설치 환경이 필요하며, `bin-cli-catalog.json` 정본에 신규 자체 도구가 추가될 때마다 `pipe_dp.py`·`scenarios.py`·`docs/data.json` 스냅샷을 함께 동기화해야 합니다.
- **라이선스**: [`AGPL-3.0-only`](LICENSE)
