---
title: cli-showcase 기술 스택 · 공식 문서 · 표준·오픈소스 추적 허브
description: 'cli-showcase의 타입 파이프 경로 탐색기(비트마스크 DP), 무빌드 정적 웹 쇼케이스, Charm VHS 녹화, OWASP ASVS·CLI 표준 및 검증 전 기술 스택 추적 지도'
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-24'
updated_date: '2026-12-24'
---
<!--
[왜] cli-showcase 기술 스택을 코드·공식 문서·표준/오픈소스로 1:1 추적한다.
[동작] catalog.json에서 영역별 문서와 전체 기술 표를 결정론적으로 렌더링한다.
[확인] python3 scripts/generate_tech_stack_docs.py --check 및 python3 -m unittest scripts/test_tech_stack_docs.py -v 실행으로 검증한다.
[한계] 오프라인 정합성만 검증하며 외부 URL 응답 코드는 별도 점검 대상이다.
-->

# cli-showcase 기술 스택 · 공식 문서 · 표준·오픈소스 추적 허브

이 디렉터리는 `cli-showcase` 저장소에 적용된 전체 기술 스택을 **우리 코드 → 공식 문서 루트 → 공식 문서 세부 절 → 표준·오픈소스 고정 참조** 4단계로 추적하는 단일 정본 허브입니다.

- **단일 정본 데이터**: [`catalog.json`](catalog.json) (총 **7종 기술** · 공식 문서 세부 절 **7건** · 표준/오픈소스 고정 참조 **1건**)
- **자동 무결성 검증**: `python3 scripts/generate_tech_stack_docs.py --check` (로컬 경로 실존 · 움직이는 브랜치 금지 · 워크플로 커버리지 · 마크다운 일치)
- **연계 문서**: [상세 아키텍처 · 가이드 (docs/GUIDE.md)](../GUIDE.md)
- **연계 문서**: [요구사항 명세 (specs/SRS.md)](../../specs/SRS.md)
- **연계 문서**: [양방향 추적성 매트릭스 (specs/RTM.md)](../../specs/RTM.md)
- **연계 문서**: [테스트 계획 (specs/TEST_PLAN.md)](../../specs/TEST_PLAN.md)

---

## 1. 영역별 상세 추적 문서

| 영역 문서 | 포함 기술 수 | 다루는 범위 |
| :--- | ---: | :--- |
| [01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화](01-control-plane-and-web.md) | 4 | Python 3.9+ 비트마스크 DP 경로 탐색기·빌더, 무빌드 HTML/CSS/Vanilla JS 쇼케이스, Charm VHS 18종 녹화, CLI 표준 명세 |
| [02. 계약·보안 테스트 · 문서 일관성](02-verification-and-governance.md) | 3 | Python unittest(DP·ASVS·JS 런타임 계약), OWASP ASVS 보안 기준, docsync v2·source-header 정합성 계층 |

---

## 2. 전체 기술 스택 한눈에 보기

| 영역 | 기술 | 버전 / 고정 기준 | 역할 요약 | 공식 문서 | 상세 추적 카드 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화 | **Python 3.9+ Standard Library (Bitmask DP & Site Builder)** | `Python 3.9+ (80종 도구 · 1,689 유효 경로)` | 80종 명령줄 카탈로그의 타입 호환 그래프에서 1,689개 유효 파이프 경로를 오프라인 탐색하고 쇼케이스 JSON/JS 생성 | [공식 문서](https://docs.python.org/3/library/index.html) | [상세 추적](01-control-plane-and-web.md#python-39-standard-library-bitmask-dp--site-builder-python-39-80종-도구--1689-유효-경로) |
| 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화 | **No-Build Static Web (HTML5 · CSS3 · Vanilla JavaScript)** | `GitHub Pages Static Bundle` | 번들러·외부 CDN 의존 없이 GitHub Pages에서 4대 아키텍처 패턴·18종 GIF·경로 탐색기를 오프라인 렌더링 | [공식 문서](https://developer.mozilla.org/en-US/docs/Web/JavaScript) | [상세 추적](01-control-plane-and-web.md#no-build-static-web-html5--css3--vanilla-javascript-github-pages-static-bundle) |
| 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화 | **Charm VHS (18 Terminal GIF Scenarios)** | `VHS v0.9.0 · 18 Tape Scripts` | 18종 명령줄 제어 평면 시나리오의 실제 실행 화면을 선언형 .tape 스크립트로 녹화 | [공식 문서](https://github.com/charmbracelet/vhs) | [상세 추적](01-control-plane-and-web.md#charm-vhs-18-terminal-gif-scenarios-vhs-v090--18-tape-scripts) |
| 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화 | **CLI Engineering Standards (12-Factor CLI · clig.dev · POSIX)** | `POSIX.1-2024 · clig.dev · SyPet Prior Art` | 파이프 앤 필터 4단계 그래프·봉투 계약·실패 닫힘 설계와 요구사항 양방향 추적성(RTM) 기준 제공 | [공식 문서](https://clig.dev/) | [상세 추적](01-control-plane-and-web.md#cli-engineering-standards-12-factor-cli--cligdev--posix-posix1-2024--cligdev--sypet-prior-art) |
| 02. 계약·보안 테스트 · 문서 일관성 | **Python unittest (DP · Runtime · Showcase Contract)** | `Python stdlib unittest` | 비트마스크 DP 경로 정합성, 정적 HTML/JS DOM 계약, 쇼케이스 데이터 일관성을 오프라인 테스트 | [공식 문서](https://docs.python.org/3/library/unittest.html) | [상세 추적](02-verification-and-governance.md#python-unittest-dp--runtime--showcase-contract-python-stdlib-unittest) |
| 02. 계약·보안 테스트 · 문서 일관성 | **OWASP ASVS (Static Web Security Baseline)** | `OWASP ASVS 4.0.3` | 정적 웹 뷰어의 DOM XSS 차단, 안전한 innerHTML 배제, 외부 스크립트 미의존 기준 검증 | [공식 문서](https://owasp.org/www-project-application-security-verification-standard/) | [상세 추적](02-verification-and-governance.md#owasp-asvs-static-web-security-baseline-owasp-asvs-403) |
| 02. 계약·보안 테스트 · 문서 일관성 | **docsync v2 & source-header** | `docsync v2 · source-header` | 원시 unittest/gitleaks 산출물 재파싱 및 전 소스·문서 4절 헤더 정합성 검증 | [공식 문서](https://github.com/coralstay/docsync) | [상세 추적](02-verification-and-governance.md#docsync-v2--source-header-docsync-v2--source-header) |
