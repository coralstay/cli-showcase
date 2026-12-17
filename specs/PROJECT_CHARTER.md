---
title: cli-showcase-project-charter
description: PMBOK Guide 8th Edition Table 4-1 기준 cli-showcase 프로젝트 헌장 및 범위 기술서
authors: [coralstay, ai-antigravity]
license: AGPL-3.0-only
status: draft
created_date: '2026-12-17'
updated_date: '2026-12-17'
---

# 프로젝트 헌장 및 범위 기술서 (`cli-showcase` · PMBOK 8판 `Table 4-1`)

## Part A. 프로젝트 헌장 (Project Charter)

### 1. 프로젝트 목적 (`Why`)
- `~/githubs/bin` 아래 3계층 명령줄 도구(자체 제작 17종 · 외부 고정 39종 · 운영체제 기본 20종)와 파이프 조합으로 **인공지능 에이전트가 실제로 수행할 수 있는 결정론적 자동화 작업**을, 정적 웹페이지와 실제 실행 화면 움직이는 이미지(`GIF`)로 즉시 확인할 수 있게 공개합니다.
- 정적 페이지 데이터가 `~/githubs/dev-tools/engineering-baselines/catalog/bin-cli-catalog.json` 단일 정본에서 자동 생성되어 문서 드리프트 `0건`을 유지합니다.

### 2. 측정 가능한 목표 및 성공 기준 (`Verify`)
| 목표 ID | 측정 가능한 목표 | 성공 판정 기준 |
| :--- | :--- | :--- |
| `OBJ-01` | 요구사항·추적성 표준 준수 (`G1`) | `req-lint check specs/SRS.md --require-trace specs/RTM.md --strict` 종료 코드 `0` |
| `OBJ-02` | 실제 터미널 실행 화면 `GIF` 16종 자동 재현 | `vhs` `.tape` 16종 무인 실행 성공, 각 `GIF` 파일 크기 `> 1 KiB` 및 `<= 4 MiB`, 로컬 사용자 경로 노출 `0건` |
| `OBJ-03` | 정적 웹사이트 정합성 및 보안 (`G3~G4`) | `scripts/build_site.py --check --strict` 통과, `unittest` 100% 통과, `OWASP ASVS` 정적 보안 규칙(`CSP`, `innerHTML` 0건, 외부 요청 0건) 통과 |
| `OBJ-04` | 공개 배포 (`G5`) | GitHub 저장소 `coralstay/cli-showcase` 푸시(`ai-antigravity` 서명) 및 GitHub Pages `HTTP 200` 응답 확인 |

### 3. 상위 요구사항
- `HLR-01`: 웹사이트 생성기는 단일 정본 카탈로그에서 76종 도구와 16종 실전 파이프 시나리오를 결정론적으로 `docs/data.json`에 반영해야 한다.
- `HLR-02`: 모든 시나리오 `GIF`는 선언형 `.tape` 스크립트로 실제 명령줄 도구를 실행해 생성해야 하며, 개인 홈 경로와 비밀정보를 출력에 노출해서는 안 된다.
- `HLR-03`: 정적 웹페이지는 백엔드 서버와 외부 네트워크 자원 없이 독립 동작하며 `OWASP ASVS v5.0` 정적 교차 사이트 스크립팅 방어 규칙을 충족해야 한다.

### 4. 시스템 경계 및 핵심 인도물 (`How` / `Limit`)
- **개발 접근법**: Hybrid (명세·검증 게이트 선행 후 시나리오·UI 점진 보강)
- **저장소 경계**: `~/githubs/cli-showcase`, 담당 `antigravity`, 라이선스 `AGPL-3.0-only`
- **핵심 인도물**: `specs/` 표준 문서 4종 + `captured-samples.json`, `tapes/*.tape` 16종, `scripts/{pipe_dp.py,scenarios.py,site_data.py,build_site.py}`, `docs/` 정적 웹사이트 및 `GIF` 16종, `tests/{test_cli_showcase.py,test_pipe_dp_and_runtime.py}`

### 5. 프로젝트 리스크 (`Figure 4-5` RBS)
| 분류 | 핵심 리스크 | 완화 전략 |
| :--- | :--- | :--- |
| **Technical** | 터미널 녹화 중 로컬 절대 경로(`/Users/...`) 또는 비결정적 타임스탬프 노출 | `.tape` 실행 환경 프롬프트 고정 + 생성기 경로 치환(`/Users/<user>` → `~`) 자동 검증 |
| **Management** | 카탈로그 변경 시 웹사이트 표시 도구 수 불일치 | 단일 정본 JSON 읽기 + `build_site.py --check` 자동 대조 |
| **Commercial** | 외부 CDN·폰트·분석 스크립트 장애 및 의존성 결합 | 외부 HTTP 자원 `0건`, Python 3.9 표준 라이브러리 + 무빌드 HTML/CSS/JS |
| **External** | 공개 저장소 비밀정보 유출 또는 라이선스 누락 | `AGPL-3.0-only` `LICENSE` 포함, 정적 비밀 패턴 검사 |

### 6. 요약 마일스톤
| 마일스톤 | 목표 일자 | 완료 증거 |
| :--- | :--- | :--- |
| `M1. 명세 확정` | `2026-12-17` | `req-lint --strict` 종료 코드 `0` |
| `M2. 녹화 및 생성기 구현` | `2026-12-17` | `vhs` `GIF` 16종 생성 + `unittest`·`cli-audit`·`source-header`·`arch-fitness` 통과 |
| `M3. GitHub Pages 배포` | `2026-12-17` | `https://coralstay.github.io/cli-showcase/` `HTTP 200` 확인 |

### 7. 사전 승인 예산 · 이해관계자 · 권한
- **인프라 예산**: `$0` (GitHub Pages 무료 공개 정적 호스팅)
- **이해관계자**: `coralstay` (Sponsor/Owner), `antigravity` (Steward Agent)
- **승인권자**: `coralstay` / `2026-12-17` (사용자 대화 승인 완료)

---

## Part B. 프로젝트 범위 기술서 (Project Scope Statement)

1. **범위 상세**: 명령줄 도구 파이프를 활용한 인공지능 에이전트 자동화 쇼케이스 정적 웹페이지, 선언형 `GIF` 녹화 파이프라인, 결정론적 사이트 생성기 및 자동 검증 테스트.
2. **인도물**: `specs/*.md`, `specs/captured-samples.json`, `tapes/*.tape`, `scripts/{pipe_dp.py,scenarios.py,site_data.py,build_site.py}`, `docs/{index.html,styles.css,app.js,data.js,data.json,.nojekyll,assets/gifs/*.gif}`, `tests/{test_cli_showcase.py,test_pipe_dp_and_runtime.py}`.
3. **인수 기준**: `req-lint --strict`, `source-header lint --strict`, `ruff check`, `arch-fitness.py --strict`, `cli-audit scripts/build_site.py --help-contract --broken-pipe --strict`, `unittest` 전원 통과 및 GitHub Pages 라이브 응답 `HTTP 200`.
4. **명시적 제외 범위 (Project Exclusions)**: 백엔드 API 서버, 사용자 로그인·인증, 브라우저 내 원격 셸 실행기, 외부 분석 추적 스크립트, Node.js 번들러는 의도적으로 구현하지 않는다.
