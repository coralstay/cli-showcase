---
title: cli-showcase-test-plan
description: ISO/IEC/IEEE 29119-3 · ISTQB CTFL v4.0.1 · OWASP ASVS v5.0.0 기반 cli-showcase 경량 테스트 계획서
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-17'
updated_date: '2026-12-17'
---

# 경량 테스트 계획서 (`cli-showcase` · `ISO 29119-3` · `ISTQB v4.0.1` · `ASVS v5.0`)

## 1. 테스트 대상 및 무결성 등급 (`IEEE 1012-2024`)
- **대상 저장소**: `cli-showcase` (`scripts/pipe_dp.py`, `scripts/scenarios.py`, `scripts/site_data.py`, `scripts/build_site.py`, `docs/*`, `tapes/*.tape`)
- **무결성 등급**: **Tier 1 (표준 공개 도구·정적 사이트)** + `CLI-01 ~ CLI-09` 블랙박스 계약 추가 적용
- **포함 범위**: 카탈로그 파싱, 경로·비밀정보 살균, 결정론적 `data.json` 생성, `--dry-run`/`--check`, `GIF` 자산 검증, `OWASP ASVS` 정적 웹 보안 점검
- **제외 범위**: 브라우저 시각 픽셀 회귀 및 외부 GitHub Pages CDN 내부 인프라

## 2. 리스크 기반 테스트 우선순위 (`ISTQB CTFL §5.2`)
| 리스크 ID | 잠재 장애 및 영향 | 우선순위 | 대응 테스트 기법 |
| :--- | :--- | :-: | :--- |
| `TR-01` | 공개 `docs/data.json`에 `/Users/<user>` 로컬 경로 유출 | 높음 | 경계값·살균 단위 테스트 (`TEST-007`) + 검증기 Fail-Closed 반증 (`TEST-006`) |
| `TR-02` | 정적 JavaScript `innerHTML` 경유 교차 사이트 스크립팅(XSS) | 높음 | 정적 소스 분석 + `Content-Security-Policy` 메타 검사 (`TEST-010`) |
| `TR-03` | `GIF` 파일 누락 또는 0바이트 깨진 자산 배포 | 중 | 자산 존재·매직 바이트(`GIF89a`)·상한 크기 검증 + 고의 누락 반증 (`TEST-005`, `TEST-006`) |
| `TR-04` | 생성기 명령줄 계약 위반 또는 파이프 끊김 오류 누출 | 중 | `cli-audit --help-contract --broken-pipe --strict` (`TEST-009`) |

## 3. 자동화 게이트 (`SWEBOK G1 ~ G5`)
- `G1`: `req-lint check specs/SRS.md --require-trace specs/RTM.md --strict`
- `G3`: `source-header lint --strict scripts/ tests/ specs/`, `ruff check scripts/ tests/`, `python3 -B ../dev-tools/engineering-baselines/arch-fitness.py --strict .`
- `G4`: `python3 -m unittest discover -s tests -p "test_*.py" -v`, `cli-audit scripts/build_site.py --pipe-probe "--dry-run --json" --help-contract --broken-pipe --strict`
- `G5`: `scripts/build_site.py --check --strict --json`, `AGPL-3.0-only` 라이선스 확인, `ai-antigravity` 서명 커밋, 배포 URL `HTTP 200`

## 4. 완료 기준 (`Exit Criteria`)
- `TEST-001 ~ TEST-012` 전원 통과(JavaScript 런타임 동치 및 실전 무캐시 파이프 검증 포함), 미해결 결함 `0건`
- `RTM` 전 행 상태 `Verified` 갱신 및 `req-lint --strict` 통과
