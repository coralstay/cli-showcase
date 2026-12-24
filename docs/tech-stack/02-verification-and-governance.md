---
title: cli-showcase 기술 스택 — 02. 계약·보안 테스트 · 문서 일관성
description: 'Python unittest(DP·ASVS·JS 런타임 계약), OWASP ASVS 보안 기준, docsync v2·source-header 정합성 계층'
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-24'
updated_date: '2026-12-24'
---
<!--
[왜] 02. 계약·보안 테스트 · 문서 일관성 영역의 기술 근거·코드·공식 문서 참조를 고정한다.
[동작] docs/tech-stack/catalog.json에서 영역별 기술 카드를 렌더링한다.
[확인] python3 scripts/generate_tech_stack_docs.py --check 실행으로 1:1 일치를 검증한다.
[한계] 외부 문서 URL 도달 가능성은 오프라인 --check 범위 밖이다.
-->

# 02. 계약·보안 테스트 · 문서 일관성

> 상위 허브: [cli-showcase 기술 스택 추적 허브](README.md) · 단일 정본: [`catalog.json`](catalog.json)

Python unittest(DP·ASVS·JS 런타임 계약), OWASP ASVS 보안 기준, docsync v2·source-header 정합성 계층

---

## Python unittest (DP · Runtime · Showcase Contract) (`Python stdlib unittest`)

- **분류**: 단위 · 런타임 계약 검증
- **역할**: 비트마스크 DP 경로 정합성, 정적 HTML/JS DOM 계약, 쇼케이스 데이터 일관성을 오프라인 테스트
- **공식 문서 루트**: [https://docs.python.org/3/library/unittest.html](https://docs.python.org/3/library/unittest.html)
- **소스 공개 경계**: `standard` (공식 표준·규격 또는 플랫폼 내장 — 공식 문서 참조)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`tests/test_cli_showcase.py`](../../tests/test_cli_showcase.py) | 정적 웹 자산·보안 헤더·데이터 정합성 테스트 |
| [`tests/test_pipe_dp_and_runtime.py`](../../tests/test_pipe_dp_and_runtime.py) | 비트마스크 DP 경로 및 JS 런타임 계약 테스트 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| Python unittest | [링크](https://docs.python.org/3/library/unittest.html) | 오프라인 환경에서 빌더·DP·정적 자산 계약을 반복 검증 |

---

## OWASP ASVS (Static Web Security Baseline) (`OWASP ASVS 4.0.3`)

- **분류**: 웹 보안 기준선
- **역할**: 정적 웹 뷰어의 DOM XSS 차단, 안전한 innerHTML 배제, 외부 스크립트 미의존 기준 검증
- **공식 문서 루트**: [https://owasp.org/www-project-application-security-verification-standard/](https://owasp.org/www-project-application-security-verification-standard/)
- **소스 공개 경계**: `standard` (공식 표준·규격 또는 플랫폼 내장 — 공식 문서 참조)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`specs/TEST_PLAN.md`](../../specs/TEST_PLAN.md) | ASVS 기반 정적 웹 보안 테스트 계획 |
| [`tests/test_cli_showcase.py`](../../tests/test_cli_showcase.py) | ASVS 정적 보안 회귀 검증 테스트 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| OWASP ASVS Verification Standard | [링크](https://owasp.org/www-project-application-security-verification-standard/) | 클라이언트 측 인젝션 및 안전하지 않은 DOM 조작 정적 차단 |

---

## docsync v2 & source-header (`docsync v2 · source-header`)

- **분류**: 문서 일관성 · 헤더 린트
- **역할**: 원시 unittest/gitleaks 산출물 재파싱 및 전 소스·문서 4절 헤더 정합성 검증
- **공식 문서 루트**: [https://github.com/coralstay/docsync](https://github.com/coralstay/docsync)
- **오픈소스 · 표준 저장소**: [https://github.com/coralstay/docsync](https://github.com/coralstay/docsync) (`72af3e40225236dafcda09ea668db8650ca8585f`)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`.docsync.json`](../../.docsync.json) | verification_lab 매니페스트 및 원시 수집기 설정 |
| [`.source-header.json`](../../.source-header.json) | YAML 머리말 및 4절 주석 설정 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| docsync v2 Verification Engine | [링크](https://github.com/coralstay/docsync) | 원시 XML/JSON 사실 원장과 문서 간 불일치 차단 |
