# cli-showcase — 이러한 명령줄 도구로 인공지능이 할 수 있는 일들

> **라이브 GitHub Pages**: `https://coralstay.github.io/cli-showcase/`  
> **라이선스**: `AGPL-3.0-only`

`coralstay` 워크스페이스의 3계층 명령줄 도구(자체 제작 17종 · 외부 고정 39종 · 운영체제 기본 20종)를 파이프로 조합해 인공지능 에이전트가 결정론적으로 수행하는 자동화 시나리오를 실제 터미널 실행 `GIF`와 실측 `JSON` 출력으로 정리한 정적 웹사이트 저장소입니다.

## 설계 요약 (`Why · How · Verify · Limit`)

1. **왜 필요한가 (`Why`)**
   - 76종 도구 카탈로그와 9대 블랙박스 계약(`CLI-01 ~ CLI-09`)이 문서와 JSON에만 있어, 인공지능 에이전트가 실제로 무엇을 자동화할 수 있는지 한눈에 체감하기 어렵습니다.
2. **어떻게 동작하는가 (`How`)**
   - `tapes/*.tape`: 터미널 녹화 도구 `vhs`로 실제 명령줄 파이프 16종(자체 제작 17종 전수 + 외부·운영체제 조합)을 결정론적 `GIF`(1200×680)로 녹화합니다.
   - `scripts/build_site.py`: `bin-cli-catalog.json` 단일 정본과 실측 명령 출력을 읽어 로컬 홈 경로를 살균(`~`)한 `docs/data.json`을 생성합니다.
   - `docs/`: 무빌드 정적 `HTML + CSS + JavaScript`(GitHub Pages 직접 서빙, `Content-Security-Policy` 강제, `innerHTML` 0건, 외부 자원 0건).
3. **무엇으로 확인하는가 (`Verify`)**
   - `G1`: `req-lint check specs/SRS.md --require-trace specs/RTM.md --strict`
   - `G3`: `source-header lint --strict scripts/ tests/`, `ruff check scripts/ tests/`, `arch-fitness.py --strict .`
   - `G4`: `python3 -m unittest discover -s tests -p "test_*.py" -v`, `cli-audit scripts/build_site.py --pipe-probe "--dry-run --json" --help-contract --broken-pipe --strict`
   - `G5`: `python3 scripts/build_site.py --check --strict --json`
4. **적용 경계 및 한계 (`Limit`)**
   - 백엔드 API, 로그인, 브라우저 내 원격 셸 실행기, 외부 분석 스크립트는 의도적으로 제외했습니다.
   - `GIF` 재생성은 로컬에 `vhs`와 `~/githubs/bin/` 도구들이 설치된 환경에서 수행합니다.

## 로컬 실행 및 재생성

```bash
# 1. 실측 출력 갱신 및 docs/data.json 재생성
python3 scripts/build_site.py --capture-samples --json

# 2. 자산·카탈로그·OWASP ASVS 정적 보안 무결성 검증
python3 scripts/build_site.py --check --strict --json

# 3. 16개 실행 화면 GIF 재생성
for tape in tapes/[01]*.tape; do vhs "$tape"; done

# 4. 로컬 정적 웹 미리보기
python3 -m http.server 8080 --directory docs
```
