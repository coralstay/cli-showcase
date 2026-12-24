---
title: cli-showcase 기술 스택 — 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화
description: 'Python 3.9+ 비트마스크 DP 경로 탐색기·빌더, 무빌드 HTML/CSS/Vanilla JS 쇼케이스, Charm VHS 18종 녹화, CLI 표준 명세'
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-24'
updated_date: '2026-12-24'
---
<!--
[왜] 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화 영역의 기술 근거·코드·공식 문서 참조를 고정한다.
[동작] docs/tech-stack/catalog.json에서 영역별 기술 카드를 렌더링한다.
[확인] python3 scripts/generate_tech_stack_docs.py --check 실행으로 1:1 일치를 검증한다.
[한계] 외부 문서 URL 도달 가능성은 오프라인 --check 범위 밖이다.
-->

# 01. 타입 파이프 경로 탐색 · 무빌드 정적 웹 · VHS 녹화

> 상위 허브: [cli-showcase 기술 스택 추적 허브](README.md) · 단일 정본: [`catalog.json`](catalog.json)

Python 3.9+ 비트마스크 DP 경로 탐색기·빌더, 무빌드 HTML/CSS/Vanilla JS 쇼케이스, Charm VHS 18종 녹화, CLI 표준 명세

---

## Python 3.9+ Standard Library (Bitmask DP & Site Builder) (`Python 3.9+ (80종 도구 · 1,689 유효 경로)`)

- **분류**: 타입 그래프 합성 · 정적 빌더
- **역할**: 80종 명령줄 카탈로그의 타입 호환 그래프에서 1,689개 유효 파이프 경로를 오프라인 탐색하고 쇼케이스 JSON/JS 생성
- **공식 문서 루트**: [https://docs.python.org/3/library/index.html](https://docs.python.org/3/library/index.html)
- **오픈소스 · 표준 저장소**: [https://github.com/python/cpython](https://github.com/python/cpython) (`v3.12.8`)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`scripts/pipe_dp.py`](../../scripts/pipe_dp.py) | 타입 파이프 경로 탐색 비트마스크 DP 엔진 |
| [`scripts/build_site.py`](../../scripts/build_site.py) | docs/data.json 및 docs/data.js 결정론적 정적 빌더 |
| [`scripts/scenarios.py`](../../scripts/scenarios.py) | 18종 CLI 제어 평면 시나리오 정의 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| Python Standard Library | [링크](https://docs.python.org/3/library/index.html) | 외부 런타임 의존성 없이 타입 경로 탐색과 정적 자산 빌드 수행 |

---

## No-Build Static Web (HTML5 · CSS3 · Vanilla JavaScript) (`GitHub Pages Static Bundle`)

- **분류**: 프론트엔드 · 정적 쇼케이스
- **역할**: 번들러·외부 CDN 의존 없이 GitHub Pages에서 4대 아키텍처 패턴·18종 GIF·경로 탐색기를 오프라인 렌더링
- **공식 문서 루트**: [https://developer.mozilla.org/en-US/docs/Web/JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- **소스 공개 경계**: `standard` (공식 표준·규격 또는 플랫폼 내장 — 공식 문서 참조)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`docs/index.html`](../../docs/index.html) | 쇼케이스 메인 마크업 |
| [`docs/app.js`](../../docs/app.js) | 파이프 경로 탐색 및 시나리오 뷰어 런타임 |
| [`docs/styles.css`](../../docs/styles.css) | 정적 쇼케이스 스타일시트 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| MDN Web Standards (HTML/CSS/JS) | [링크](https://developer.mozilla.org/en-US/docs/Web/JavaScript) | 브라우저 표준 API만으로 번들러 부채와 외부 공급망 위험 제거 |

---

## Charm VHS (18 Terminal GIF Scenarios) (`VHS v0.9.0 · 18 Tape Scripts`)

- **분류**: 실증 터미널 녹화
- **역할**: 18종 명령줄 제어 평면 시나리오의 실제 실행 화면을 선언형 .tape 스크립트로 녹화
- **공식 문서 루트**: [https://github.com/charmbracelet/vhs](https://github.com/charmbracelet/vhs)
- **오픈소스 · 표준 저장소**: [https://github.com/charmbracelet/vhs](https://github.com/charmbracelet/vhs) (`v0.9.0`)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`tapes`](../../tapes) | 18종 선언형 VHS 녹화 스크립트 디렉터리 |
| [`docs/GUIDE.md`](../../docs/GUIDE.md) | 18종 시나리오 및 녹화 재현 가이드 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| Charm VHS Tape Reference | [링크](https://github.com/charmbracelet/vhs) | 명령 시퀀스를 버전 관리해 실측 터미널 GIF를 재현 생성 |

### 3. 표준 · 오픈소스 고정 참조

| 항목 | 고정 참조 | 근거 |
| :--- | :--- | :--- |
| charmbracelet/vhs v0.9.0 태그 | [참조](https://github.com/charmbracelet/vhs/releases/tag/v0.9.0) | VHS 녹화 도구 기준 릴리스 |

---

## CLI Engineering Standards (12-Factor CLI · clig.dev · POSIX) (`POSIX.1-2024 · clig.dev · SyPet Prior Art`)

- **분류**: 명령줄 설계 규범
- **역할**: 파이프 앤 필터 4단계 그래프·봉투 계약·실패 닫힘 설계와 요구사항 양방향 추적성(RTM) 기준 제공
- **공식 문서 루트**: [https://clig.dev/](https://clig.dev/)
- **소스 공개 경계**: `standard` (공식 표준·규격 또는 플랫폼 내장 — 공식 문서 참조)

### 1. 우리 코드 적용 지점

| 경로 | 적용 내용 |
| :--- | :--- |
| [`specs/SRS.md`](../../specs/SRS.md) | 소프트웨어 요구사항 명세 |
| [`specs/RTM.md`](../../specs/RTM.md) | 요구사항 ↔ ADR ↔ 구현 심볼 ↔ 검증 오라클 추적 매트릭스 |

### 2. 공식 문서 세부 절 · 동작 원리

| 주제 | 공식 문서 | 동작 원리 |
| :--- | :--- | :--- |
| Command Line Interface Guidelines (clig.dev) | [링크](https://clig.dev/) | 기계·사람 공용 출력, 명확한 종료 코드, 조합 가능한 표준 입출력 규범 |
