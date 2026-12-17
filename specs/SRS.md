---
title: cli-showcase-srs
description: ISO/IEC/IEEE 29148 및 EARS 6대 구문 기반 cli-showcase 정적 웹사이트 소프트웨어 요구사항 명세서
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-17'
updated_date: '2026-12-17'
---

# 소프트웨어 요구사항 명세서 (`cli-showcase` · `SRS` · `EARS`)

## 1. 시스템 목적 및 상위 목표 (`Goals`)

| Goal ID | 상위 목표 (`Why`) | 성공 판정 기준 (`Falsification / Acceptance`) | 비범위 경계 (`Out-of-Scope`) |
| :---: | :--- | :--- | :--- |
| `G-001` | 단일 정본 카탈로그에서 정적 쇼케이스 데이터를 결정론적으로 생성해 도구 목록 드리프트를 원천 차단한다 | 동일 입력 반복 실행 시 바이트 단위 `100%` 동일한 `docs/data.json`이 생성되고 누락·불일치 시 종료 코드 `1`을 반환한다 | 외부 데이터베이스나 실시간 백엔드 API 동기화는 구현하지 않는다 |
| `G-002` | 실제 터미널 실행 화면 `GIF` 16종과 복사 가능한 파이프 명령어·실측 JSON 출력을 정적 웹페이지로 제공한다 | `GIF` 16종이 모두 존재하고 깨진 상대 경로가 `0건`이며 76종 도구 검색·필터가 브라우저에서 동작한다 | 브라우저 내 원격 명령 실행기나 서버 측 터미널 프록시는 구현하지 않는다 |
| `G-003` | 정적 웹페이지와 생성 도구가 `OWASP ASVS v5.0` 보안 기준과 `AE-01~AE-09` 명령줄 계약을 준수한다 | 정적 보안 검사에서 `innerHTML` 사용 `0건`, 외부 네트워크 자원 `0건`, 로컬 홈 경로 노출 `0건`, `cli-audit --strict` 통과를 달성한다 | 동적 서버 인증·인가·세션 관리 기능은 구현하지 않는다 |

---

## 2. 도메인 지식 및 환경 가정 (`D` — `Domain Assumptions`)

| ID | 우선순위 | 환경 가정 진술 (`World / Environment Fact`) | 가정 붕괴 시 감지 · 완화 수단 (`Verify`) |
| :---: | :---: | :--- | :--- |
| `ASM-001` | `P0` | 입력 카탈로그 파일(`bin-cli-catalog.json`)은 `schema_version` 값이 `1`인 유효한 UTF-8 JSON 형식이다 | `TEST-001` (손상된 JSON 또는 스키마 버전 불일치 입력 시 종료 코드 `2` 반환 확인) |
| `ASM-002` | `P0` | 빌드 실행 호스트에는 Python `3.9` 이상 표준 라이브러리 인터프리터가 존재한다 | `TEST-002` (외부 서드파티 패키지 임포트 `0개` 정적 검사 및 표준 라이브러리 단독 실행) |

---

## 3. 기능 요구사항 (`S` — `Functional Requirements`, `EARS` 구문)

| ID | 우선순위 | EARS 유형 | 요구사항 명세 (`RFC 2119` 규범 동사 필수) | 상위 목표 | 검증 식별자 (`Verify`) |
| :---: | :---: | :---: | :--- | :---: | :--- |
| `FR-001` | `P0` | `Ubiquitous` | `build_site.py`는 항상 단일 정본 카탈로그의 3계층 명령(`self`, `oss`, `builtin`)과 파이프 레시피를 읽어 결정론적으로 정렬된 `docs/data.json`을 반드시 생성해야 한다. | `G-001` | `TEST-003` |
| `FR-002` | `P0` | `Event-Driven` | 사용자가 `--dry-run` 옵션을 지정해 `build_site.py`를 실행할 때, `build_site.py`는 디스크 파일을 변경하지 않고 예정 변경 목록과 표준 6키 JSON 봉투를 반드시 출력해야 한다. | `G-001` | `TEST-004` |
| `FR-003` | `P0` | `Event-Driven` | 사용자가 `--check` 옵션을 지정해 `build_site.py`를 실행할 때, `build_site.py`는 `docs/index.html`, `docs/data.json`, 16종 `GIF` 파일 존재 여부, 카탈로그 도구 수 일치 여부를 반드시 검증해야 한다. | `G-002` | `TEST-005` |
| `FR-004` | `P0` | `Unwanted-Behavior` | 만약 필수 `GIF` 파일이 누락되거나 `docs/data.json`에 로컬 사용자 절대 경로가 포함되면, `build_site.py --check`는 실패 항목을 보고하고 종료 코드 `1`로 반드시 종료해야 한다. | `G-003` | `TEST-006` |
| `FR-005` | `P0` | `Ubiquitous` | `build_site.py`는 항상 수집된 실측 명령 출력과 경로 문자열에서 로컬 홈 디렉터리 경로(`/Users/<user>`)를 `~` 표기로 반드시 치환해야 한다. | `G-003` | `TEST-007` |
| `FR-006` | `P1` | `Ubiquitous` | 정적 웹페이지(`docs/index.html`, `docs/app.js`)는 항상 결정론적 도구 목적 선언, 4대 아키텍처 패턴 및 인라인 SVG 다이어그램, 16개 실전 시나리오 `GIF` 카드, 파이프 명령어 복사 기능, 3계층 76종 도구 검색·필터, 파이프 호환성 매트릭스를 반드시 렌더링해야 한다. | `G-002` | `TEST-008`, `TEST-012` |
| `FR-007` | `P0` | `Unwanted-Behavior` | 만약 하류 표준 출력 파이프가 닫히면, `build_site.py`는 표준 오류에 트레이스백을 남기지 않고 종료 코드 `141`로 반드시 종료해야 한다. | `G-003` | `TEST-009` |
| `FR-008` | `P1` | `Ubiquitous` | `pipe_dp.py`는 항상 전선 포맷·타입 보존 4단계 단방향 비순환 그래프에서 상향식 비트마스크 동적 계획법으로 3비트 계층 조합(`self`, `self+oss`, `self+builtin`, `self+oss+builtin`)별·경량/무거움별 중복 `0건`의 유효 파이프 경로 수를 반드시 산출해야 한다. | `G-002` | `TEST-011`, `TEST-012` |

---

## 4. 정량 품질 요구사항 (`S` — `Quality / Non-Functional Requirements`)

| ID | 우선순위 | 품질 속성 (`ISO 25010`) | 정량 요구사항 명세 (수치 · 단위 필수) | 상위 목표 | 검증 식별자 (`Verify`) |
| :---: | :---: | :---: | :--- | :---: | :--- |
| `NFR-001` | `P0` | 이식성 · 의존성 | `build_site.py`, `site_data.py`, `pipe_dp.py`, `scenarios.py`는 항상 외부 서드파티 Python 패키지 `0개`, 표준 라이브러리만으로 반드시 동작해야 한다. | `G-001` | `TEST-002` |
| `NFR-002` | `P0` | 보안성 (`OWASP ASVS`) | 정적 웹페이지(`docs/index.html`, `docs/app.js`, `docs/styles.css`)는 항상 유효한 `<meta http-equiv="Content-Security-Policy">` 태그 `1개`를 포함하고 `innerHTML`·동적 코드 실행 호출 `0건`, 외부 자원 요청 `0건`을 반드시 유지해야 한다. | `G-003` | `TEST-010` |
| `NFR-003` | `P1` | 신뢰성 · 결정론 | 동일한 카탈로그와 샘플 입력에 대해 `build_site.py`를 `2회` 연속 실행할 때, 생성된 `docs/data.json`은 바이트 단위로 `100%` 동일해야 한다. | `G-001` | `TEST-003` |
| `NFR-004` | `P1` | 성능 · 용량 | 16개 시나리오 `GIF` 자산은 항상 각각 `4 MiB` 이하의 파일 크기를 반드시 유지해야 한다. | `G-002` | `TEST-005` |
| `NFR-005` | `P1` | 성능 · 응답 | `build_site.py --check` 명령을 실행할 때, `build_site.py`는 `2000ms` 이내에 검증을 반드시 완료해야 한다. | `G-002` | `TEST-005` |
