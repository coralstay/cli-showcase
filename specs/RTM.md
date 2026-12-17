---
title: cli-showcase-rtm
description: cli-showcase 상위 목표(Goal) <-> 요구사항(ASM/FR/NFR) <-> 구현 모듈 <-> 테스트 오라클 양방향 추적성 매트릭스
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-17'
updated_date: '2026-12-17'
---

# 양방향 요구사항 추적성 매트릭스 (`cli-showcase` · `RTM`)

> `req-lint check specs/SRS.md --require-trace specs/RTM.md --strict` 명령으로 양방향 누락 `0건`을 검증한다.

| REQ ID | 우선순위 | 상위 목표 (`Goal ID`) | 설계 결정 (`ADR / Module`) | 구현 단위 (`File / Symbol`) | 검증 오라클 (`Test ID`) | 상태 |
| :---: | :---: | :---: | :--- | :--- | :---: | :---: |
| `ASM-001` | `P0` | `G-001` | `ADR-001` (카탈로그 스키마 사전 검증) | `scripts/site_data.py::load_catalog_json` | `TEST-001` | `Verified` |
| `ASM-002` | `P0` | `G-001` | `ADR-002` (Python 3.9 표준 라이브러리 경계) | `scripts/site_data.py` | `TEST-002` | `Verified` |
| `FR-001` | `P0` | `G-001` | `ADR-001` (결정론적 단일 정본 데이터 빌더) | `scripts/site_data.py::build_showcase_dataset` | `TEST-003` | `Verified` |
| `FR-002` | `P0` | `G-001` | `ADR-003` (`AE-03` 2단계 `--dry-run` 계약) | `scripts/build_site.py::main` | `TEST-004` | `Verified` |
| `FR-003` | `P0` | `G-002` | `ADR-004` (정적 사이트·자산 무결성 검증기) | `scripts/site_data.py::verify_site_artifacts` | `TEST-005` | `Verified` |
| `FR-004` | `P0` | `G-003` | `ADR-004` (결함 주입 반증 Fail-Closed 판정) | `scripts/site_data.py::verify_site_artifacts` | `TEST-006` | `Verified` |
| `FR-005` | `P0` | `G-003` | `ADR-005` (로컬 홈 경로·비밀정보 살균기) | `scripts/site_data.py::sanitize_public_text` | `TEST-007` | `Verified` |
| `FR-006` | `P1` | `G-002` | `ADR-006` (무빌드 정적 DOM UI 및 JS 런타임 동치) | `docs/index.html`, `docs/app.js` | `TEST-008`, `TEST-012` | `Verified` |
| `FR-007` | `P0` | `G-003` | `ADR-007` (`CLI-09` 닫힌 파이프 종료 코드 `141`) | `scripts/build_site.py::main` | `TEST-009` | `Verified` |
| `FR-008` | `P1` | `G-002` | `ADR-008` (4단계 전선 포맷 DAG 비트마스크 DP 경로 산출기) | `scripts/pipe_dp.py::compute_exact_pipeline_summary` | `TEST-011`, `TEST-012` | `Verified` |
| `NFR-001` | `P0` | `G-001` | `ADR-002` (외부 패키지 0건 정적 AST 검사) | `scripts/site_data.py`, `scripts/build_site.py`, `scripts/pipe_dp.py`, `scripts/scenarios.py` | `TEST-002` | `Verified` |
| `NFR-002` | `P0` | `G-003` | `ADR-006` (`OWASP ASVS v5.0` CSP·무-`innerHTML`) | `docs/index.html`, `docs/app.js` | `TEST-010` | `Verified` |
| `NFR-003` | `P1` | `G-001` | `ADR-001` (`AE-05` 결정론적 정렬 및 직렬화) | `scripts/site_data.py::build_showcase_dataset` | `TEST-003` | `Verified` |
| `NFR-004` | `P1` | `G-002` | `ADR-004` (`GIF` 자산 `4 MiB` 상한 감시) | `scripts/site_data.py::verify_site_artifacts` | `TEST-005` | `Verified` |
| `NFR-005` | `P1` | `G-002` | `ADR-004` (`--check` 2000ms 이내 결정론적 검증) | `scripts/site_data.py::verify_site_artifacts` | `TEST-005` | `Verified` |
