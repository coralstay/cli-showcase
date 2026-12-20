"use strict";
window.CLI_SHOWCASE_DATA = {
  "schema_version": 1,
  "catalog_version": "1.1.0",
  "counts": {
    "self": 21,
    "oss": 39,
    "builtin": 20,
    "total": 80,
    "scenarios": 18,
    "audit_rules": 9,
    "audit_checks_total": 189,
    "dp_total": 1689,
    "dp_light": 1254,
    "dp_heavy": 435,
    "dp_self_anchored": 1287,
    "dp_self_light": 1023,
    "dp_self_heavy": 264,
    "dp_modeled_commands": 59,
    "dp_unmodeled_commands": 21,
    "dp_wire_types": 36
  },
  "scenarios": [
    {
      "id": "01-catalog-audit",
      "order": 1,
      "tier_combo": "self+oss",
      "title": "단일 정본 도구 자가 탐색 및 7규칙 빠른 샘플·9대 계약 전수 감사",
      "ai_capability": "인공지능 에이전트가 기억에 의존하지 않고 사용 가능한 도구를 조회한 뒤, 상위 5종 7규칙 빠른 샘플(--from-stdin: CLI-01~05·08~09, 35건)과 전수 17종(--catalog: CLI-01~09, 153건) 계약을 블랙박스로 자동 검증합니다.",
      "command": "cli-catalog list --kind self --json | jq -r '.items[:5][].cmd' | cli-audit --from-stdin --jobs 4 --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'",
      "full_audit_command": "cli-audit --catalog --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'",
      "tools": [
        "cli-catalog",
        "jq",
        "cli-audit"
      ],
      "pipe_types": [
        "self-tool-list",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/01-catalog-audit.gif",
      "tape_path": "tapes/01-catalog-audit.tape",
      "sample_output": "{\n  \"tool\": \"cli-audit\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"targets\": 5,\n    \"pass\": 35,\n    \"warn\": 0,\n    \"fail\": 0,\n    \"skip\": 0\n  }\n}"
    },
    {
      "id": "02-work-order-plan",
      "order": 2,
      "tier_combo": "self+oss",
      "title": "백로그 의존 그래프 위상 정렬 → 에이전트 실행 계획 자동 조립",
      "ai_capability": "열린 태스크의 선행 의존 관계를 위상 정렬한 뒤, 표준 파이프로 Java 25 오케스트레이터에 넘겨 병렬·순차 실행 계획을 즉시 산출합니다.",
      "command": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json | jq '{tool, command, verdict, summary, items: .items[:3]}'",
      "full_audit_command": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json",
      "tools": [
        "work-order",
        "agent-orchestrator",
        "jq"
      ],
      "pipe_types": [
        "task-list",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/02-work-order-plan.gif",
      "tape_path": "tapes/02-work-order-plan.tape",
      "sample_output": "{\n  \"tool\": \"agent-orchestrator\",\n  \"command\": \"plan\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"tasks\": 9,\n    \"source\": \"stdin\"\n  },\n  \"items\": [\n    {\n      \"id\": \"TASK-64\",\n      \"command\": \"run TASK-64\"\n    },\n    {\n      \"id\": \"TASK-65\",\n      \"command\": \"run TASK-65\"\n    },\n    {\n      \"id\": \"TASK-67\",\n      \"command\": \"run TASK-67\"\n    }\n  ]\n}"
    },
    {
      "id": "03-header-req-lint",
      "order": 3,
      "tier_combo": "self+oss",
      "title": "소스 헤더 상태 스트리밍 → 요구사항 명세 및 추적성 린트",
      "ai_capability": "디렉토리 문서 경로를 줄바꿈 구분 JSON으로 스트리밍 방출해 요구사항 린터에 주입하고, 모호어·규범 동사·양방향 추적성 누락을 0건으로 고정합니다.",
      "command": "source-header status --format ndjson cli-showcase/specs/SRS.md | req-lint check --from-stdin --strict --json | jq '{tool, command, verdict, total: .summary.total_requirements, errors: .summary.errors, warnings: .summary.warnings}'",
      "full_audit_command": "req-lint check cli-showcase/specs/SRS.md --require-trace cli-showcase/specs/RTM.md --strict --json",
      "tools": [
        "source-header",
        "req-lint",
        "jq"
      ],
      "pipe_types": [
        "srs-path",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/03-header-req-lint.gif",
      "tape_path": "tapes/03-header-req-lint.tape",
      "sample_output": "{\n  \"tool\": \"req-lint\",\n  \"command\": \"check\",\n  \"verdict\": \"PASS\",\n  \"total\": 15,\n  \"errors\": 0,\n  \"warnings\": 0\n}"
    },
    {
      "id": "04-standards-lint",
      "order": 4,
      "tier_combo": "self+oss",
      "title": "공학 표준 문서 탐색 → 머리말 파일 수 집계 및 4절 규격 검증",
      "ai_capability": "PMBOK 8판·SWEBOK V4·ISO 29119·OWASP ASVS 기준 문서 8종을 줄바꿈 구분 JSON으로 흘려보내 파일 건수·상태를 집계하고 엄격 4절 머리말 린트를 통과시킵니다.",
      "command": "eng-standards list --format ndjson | source-header status --from-stdin --json | jq '{tool, command, verdict, files_checked: .summary.total, sample: [.items[:3][] | {path, status}]}'",
      "full_audit_command": "eng-standards list --format ndjson | source-header lint --from-stdin --strict --json | jq '{tool, command, verdict, summary}'",
      "tools": [
        "eng-standards",
        "source-header",
        "jq"
      ],
      "pipe_types": [
        "header-path",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/04-standards-lint.gif",
      "tape_path": "tapes/04-standards-lint.tape",
      "sample_output": "{\n  \"tool\": \"source-header\",\n  \"command\": \"status\",\n  \"verdict\": \"PASS\",\n  \"files_checked\": 8,\n  \"sample\": [\n    {\n      \"path\": \"dev-tools/engineering-standards/docs/pmbok-8th/01-principles-and-domains.md\",\n      \"status\": \"draft\"\n    },\n    {\n      \"path\": \"dev-tools/engineering-standards/docs/pmbok-8th/02-backlog-and-adr-mapping.md\",\n      \"status\": \"draft\"\n    },\n    {\n      \"path\": \"dev-tools/engineering-standards/docs/swebok-v4/01-overview-and-18-kas.md\",\n      \"status\": \"draft\"\n    }\n  ]\n}"
    },
    {
      "id": "05-ops-rca-upkeep",
      "order": 5,
      "tier_combo": "self+oss",
      "title": "근본 원인 분석 기록 검색 및 운영 런북·규칙 동기화 점검",
      "ai_capability": "과거 장애 재현 기록을 줄바꿈 구분 JSON으로 검색하고, 워크스페이스 운영 런북·규칙 동기화·민감 디렉토리 격리 여부를 1초 안에 점검합니다.",
      "command": "troubleshooting search 'short read' --format ndjson | jq '{tool, id, title, match_count, sample_line}'",
      "full_audit_command": "upkeep status --json | jq '{tool, verdict, summary: {runbooks: .summary.runbooks, scripts: .summary.scripts, rule_status: .summary.rule_status, local_gitignored: .summary.local_gitignored}}'",
      "tools": [
        "troubleshooting",
        "upkeep",
        "jq"
      ],
      "pipe_types": [
        "header-path",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/05-ops-rca-upkeep.gif",
      "tape_path": "tapes/05-ops-rca-upkeep.tape",
      "sample_output": "{\n  \"tool\": \"troubleshooting\",\n  \"id\": \"troubleshooting-1\",\n  \"title\": \"Secretive SSH agent: short read drops sign requests (\\\"communication with agent failed\\\")\",\n  \"match_count\": 1,\n  \"sample_line\": 1\n}"
    },
    {
      "id": "06-checkpoint-kray",
      "order": 6,
      "tier_combo": "self+oss",
      "title": "세션 체크포인트 조회 및 eBPF 22종 프로토콜 프레임 검사",
      "ai_capability": "다중 저장소 작업 재개 상태(체크포인트)를 표준 JSON으로 집계하고, 커널-와이어 계층 22종 프로토콜 분석기를 조회해 장애 분석을 준비합니다.",
      "command": "krayctl proto list --json | jq '{tool, command, verdict, total: .summary.total, sample: [.items[:4][] | {id, name, osi}]}'",
      "full_audit_command": "ck ls --json | jq '{tool, command, verdict, summary}'",
      "tools": [
        "ck",
        "krayctl",
        "jq"
      ],
      "pipe_types": [
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/06-checkpoint-kray.gif",
      "tape_path": "tapes/06-checkpoint-kray.tape",
      "sample_output": "{\n  \"tool\": \"krayctl\",\n  \"command\": \"proto.list\",\n  \"verdict\": \"PASS\",\n  \"total\": 22,\n  \"sample\": [\n    {\n      \"id\": \"http1\",\n      \"name\": \"HTTP/1.1\",\n      \"osi\": \"L7 (Application)\"\n    },\n    {\n      \"id\": \"http2\",\n      \"name\": \"HTTP/2 & gRPC\",\n      \"osi\": \"L7 (Application)\"\n    },\n    {\n      \"id\": \"tls\",\n      \"name\": \"HTTPS / TLS Record Layer\",\n      \"osi\": \"L6/L7 (Presentation/Session)\"\n    },\n    {\n      \"id\": \"websocket\",\n      \"name\": \"WebSocket\",\n      \"osi\": \"L7 (Application)\"\n    }\n  ]\n}"
    },
    {
      "id": "07-toolchain-matrix-catalog",
      "order": 7,
      "tier_combo": "self+oss+builtin",
      "title": "33개 저장소 런타임 매트릭스 및 bin 심볼릭 링크 56종 교차 검증",
      "ai_capability": "전 저장소의 언어 런타임 매트릭스를 조회하고, ~/githubs/bin 심볼릭 링크 56종을 find·sort 파이프로 단일 정본 카탈로그에 교차 대조합니다.",
      "command": "find ~/githubs/bin -maxdepth 1 -type l -exec basename {} \\; | sort | cli-catalog show --from-stdin --json | jq '{tool, command, verdict, count: .summary.count, sample: [.items[:4][] | {cmd, kind, domain}]}'",
      "full_audit_command": "dev-toolchain runtime matrix --json | jq '{tool, command, verdict, summary}'",
      "tools": [
        "dev-toolchain",
        "find",
        "sort",
        "cli-catalog",
        "jq"
      ],
      "pipe_types": [
        "all-tool-list",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/07-toolchain-matrix-catalog.gif",
      "tape_path": "tapes/07-toolchain-matrix-catalog.tape",
      "sample_output": "{\n  \"tool\": \"cli-catalog\",\n  \"command\": \"show\",\n  \"verdict\": \"PASS\",\n  \"count\": 57,\n  \"sample\": [\n    {\n      \"cmd\": \"actionlint\",\n      \"kind\": \"oss\",\n      \"domain\": \"ci\"\n    },\n    {\n      \"cmd\": \"agent-orchestrator\",\n      \"kind\": \"self\",\n      \"domain\": \"factory\"\n    },\n    {\n      \"cmd\": \"agile-hooks-install\",\n      \"kind\": \"self\",\n      \"domain\": \"factory\"\n    },\n    {\n      \"cmd\": \"asdf\",\n      \"kind\": \"oss\",\n      \"domain\": \"toolchain\"\n    }\n  ]\n}"
    },
    {
      "id": "08-diagram-dryrun-build",
      "order": 8,
      "tier_combo": "self+oss+builtin",
      "title": "Graphviz 다이어그램 원본 탐색·정렬 → 렌더링 계획 미리보기(--dry-run)",
      "ai_capability": "설계서 다이어그램 원본(.dot) 경로를 결정론적으로 정렬해 디스크를 변경하지 않는 2단계 계획(--dry-run)으로 예정 SVG 산출물을 사전 검토합니다.",
      "command": "find coralstay-software-factory/design -name '*.dot' | sort | build-diagrams --from-stdin --dry-run --json | jq '{tool, command, verdict, total: .summary.total, dry_run: .summary.dry_run, sample: [.items[:3][] | {source, path, status}]}'",
      "full_audit_command": "build-diagrams --dry-run --format ndjson | jq '{tool, command, source, path, status}'",
      "tools": [
        "find",
        "sort",
        "build-diagrams",
        "jq"
      ],
      "pipe_types": [
        "dia-path",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/08-diagram-dryrun-build.gif",
      "tape_path": "tapes/08-diagram-dryrun-build.tape",
      "sample_output": "{\n  \"tool\": \"build-diagrams\",\n  \"command\": \"build\",\n  \"verdict\": \"PASS\",\n  \"total\": 8,\n  \"dry_run\": true,\n  \"sample\": [\n    {\n      \"source\": \"coralstay-software-factory/design/diagrams/01-hierarchy.dot\",\n      \"path\": \"coralstay-software-factory/design/diagrams/01-hierarchy.svg\",\n      \"status\": \"planned\"\n    },\n    {\n      \"source\": \"coralstay-software-factory/design/diagrams/02-bootstrap.dot\",\n      \"path\": \"coralstay-software-factory/design/diagrams/02-bootstrap.svg\",\n      \"status\": \"planned\"\n    },\n    {\n      \"source\": \"coralstay-software-factory/design/diagrams/03-backlogging.dot\",\n      \"path\": \"coralstay-software-factory/design/diagrams/03-backlogging.svg\",\n      \"status\": \"planned\"\n    }\n  ]\n}"
    },
    {
      "id": "09-hooks-provenance-doctor",
      "order": 9,
      "tier_combo": "self+oss",
      "title": "Git 커밋 프로비넌스·애자일 테스트 주도 개발 훅 진단 → YAML 보고",
      "ai_capability": "저장소의 커밋 트레일러 훅 상태를 YAML(yq)로 변환하고, 애자일·테스트 주도 개발 런타임 훅 설치 진단 결과를 표준 JSON으로 즉시 점검합니다(미설치·드리프트 항목이 있으면 실측 verdict: FAIL/WARN을 그대로 보고).",
      "command": "git-commit-tool status --json cli-showcase | yq -P '{\"tool\": .tool, \"verdict\": .verdict, \"summary\": .summary}'",
      "full_audit_command": "agile-hooks-install --doctor --json | jq '{tool, command, verdict, summary}'",
      "tools": [
        "git-commit-tool",
        "agile-hooks-install",
        "yq",
        "jq"
      ],
      "pipe_types": [
        "ae01-envelope",
        "generic-doc:yaml"
      ],
      "gif_path": "assets/gifs/09-hooks-provenance-doctor.gif",
      "tape_path": "tapes/09-hooks-provenance-doctor.tape",
      "sample_output": "tool: git-commit-tool\nverdict: WARN\nsummary:\n  installed: false\n  hooks_path: \"\"\n  plugin_count: 2"
    },
    {
      "id": "10-raw-stdin-ears-lint",
      "order": 10,
      "tier_combo": "self+builtin",
      "title": "요구사항 원문 표준 입력(-) 직접 린트 → 파이썬 릴리스 자동 게이트",
      "ai_capability": "외부 JSON 도구 없이 운영체제 기본 cat과 Python 표준 라이브러리만으로 마크다운 요구사항 원문을 직접 린트해 합격(exit 0)/차단(exit 1)을 결정합니다.",
      "command": "cat cli-showcase/specs/SRS.md | req-lint check - --strict --json | python3 -c 'import json,sys; d=json.load(sys.stdin); print(json.dumps({\"verdict\":d[\"verdict\"],\"reqs\":d[\"summary\"][\"total_requirements\"],\"errors\":d[\"summary\"][\"errors\"]})); sys.exit(0 if d[\"verdict\"]==\"PASS\" else 1)'",
      "full_audit_command": "cat cli-showcase/specs/SRS.md | req-lint check - --strict --json",
      "tools": [
        "cat",
        "req-lint",
        "python3"
      ],
      "pipe_types": [
        "srs-doc:md",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/10-raw-stdin-ears-lint.gif",
      "tape_path": "tapes/10-raw-stdin-ears-lint.tape",
      "sample_output": "{\"verdict\": \"PASS\", \"reqs\": 15, \"errors\": 0}"
    },
    {
      "id": "11-ripgrep-header-streaming",
      "order": 11,
      "tier_combo": "self+oss+builtin",
      "title": "초고속 코드 검색(rg) → 경로 정규화(sed) → 소스 헤더 연쇄 감사",
      "ai_capability": "정규식 코드 검색으로 함수가 정의된 Python 소스만 추려낸 뒤 상대 접두(./)를 정제하고, 파일 건수 집계와 4절 머리말 엄격 린트를 연쇄 실행합니다.",
      "command": "rg -l --glob '*.py' 'def ' cli-showcase/scripts | sed 's|^\\./||' | source-header status --from-stdin --json | jq '{tool, command, verdict, files: .summary.total, items: [.items[] | {path, status}]}'",
      "full_audit_command": "rg -l --glob '*.py' 'def ' cli-showcase/scripts | source-header lint --from-stdin --strict --json | jq '{tool, verdict, summary}'",
      "tools": [
        "rg",
        "sed",
        "source-header",
        "jq"
      ],
      "pipe_types": [
        "header-path",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/11-ripgrep-header-streaming.gif",
      "tape_path": "tapes/11-ripgrep-header-streaming.tape",
      "sample_output": "{\n  \"tool\": \"source-header\",\n  \"command\": \"status\",\n  \"verdict\": \"PASS\",\n  \"files\": 4,\n  \"items\": [\n    {\n      \"path\": \"cli-showcase/scripts/build_site.py\",\n      \"status\": \"draft\"\n    },\n    {\n      \"path\": \"cli-showcase/scripts/pipe_dp.py\",\n      \"status\": \"draft\"\n    },\n    {\n      \"path\": \"cli-showcase/scripts/scenarios.py\",\n      \"status\": \"draft\"\n    },\n    {\n      \"path\": \"cli-showcase/scripts/site_data.py\",\n      \"status\": \"draft\"\n    }\n  ]\n}"
    },
    {
      "id": "12-polyglot-static-lint",
      "order": 12,
      "tier_combo": "oss+builtin",
      "title": "Python(ruff)·POSIX 셸(shellcheck) 표준 입력 린트 및 코드 규모 집계",
      "ai_capability": "디스크 임시 파일 없이 소스 원문을 표준 입력(-)으로 린터에 흘려보내 JSON 배열 결함 건수를 0건으로 검증하고, tokei로 언어별 코드 줄 수를 정량화합니다.",
      "command": "cat cli-showcase/scripts/build_site.py | ruff check --output-format json - | jq '{tool: \"ruff\", findings: length}'",
      "full_audit_command": "cat dev-tools/dev-toolchain/install.sh | shellcheck -f json - | jq '{tool: \"shellcheck\", findings: length}' && tokei --output json cli-showcase/scripts | jq '{languages: (keys | map(select(. != \"Total\"))), total_code: .Total.code}'",
      "tools": [
        "cat",
        "ruff",
        "shellcheck",
        "tokei",
        "jq"
      ],
      "pipe_types": [
        "py-src:text",
        "sh-src:text",
        "oss-arr:json"
      ],
      "gif_path": "assets/gifs/12-polyglot-static-lint.gif",
      "tape_path": "tapes/12-polyglot-static-lint.tape",
      "sample_output": "{\n  \"tool\": \"ruff\",\n  \"findings\": 0\n}"
    },
    {
      "id": "13-sigpipe-streaming-hygiene",
      "order": 13,
      "tier_combo": "self+oss+builtin",
      "title": "줄바꿈 구분 JSON 스트리밍·상위 슬라이싱(head)·명시 대상 병렬 감사",
      "ai_capability": "대규모 목록을 줄바꿈 구분 JSON으로 흘려보내 head로 컨텍스트 윈도우를 안전하게 절단(SIGPIPE 141)하고, printf로 지정한 핵심 2종 도구의 7규칙(CLI-01~05·08~09, 14건)을 1초 내 병렬 감사합니다.",
      "command": "cli-catalog list --kind self --format ndjson | head -n 5 | python3 -c 'import json,sys; rows=[json.loads(l) for l in sys.stdin if l.strip()]; print(json.dumps({\"streamed\":len(rows),\"cmds\":[r[\"cmd\"] for r in rows]}))'",
      "full_audit_command": "printf '%s\\n' cli-catalog cli-audit | cli-audit --from-stdin --jobs 2 --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'",
      "tools": [
        "cli-catalog",
        "head",
        "python3",
        "printf",
        "cli-audit",
        "jq"
      ],
      "pipe_types": [
        "self-tool-list",
        "ae01-record:ndjson"
      ],
      "gif_path": "assets/gifs/13-sigpipe-streaming-hygiene.gif",
      "tape_path": "tapes/13-sigpipe-streaming-hygiene.tape",
      "sample_output": "{\"streamed\": 5, \"cmds\": [\"agent-orchestrator\", \"agile-hooks-install\", \"build-diagrams\", \"central-docs\", \"ck\"]}"
    },
    {
      "id": "14-ops-scripts-archive-dryrun",
      "order": 14,
      "tier_combo": "self+oss",
      "title": "운영 스크립트 스트리밍·중앙 문서 데몬·런타임 제거 드라이런 미리보기",
      "ai_capability": "운영 자동화 스크립트 11종의 헤더 상태를 파이프로 집계하고, 중앙 문서 수집 데몬 상태(선택형 launchd 데몬 미설치 시 실측 FAIL·종료 코드 1을 || true로 이어 표시)와 런타임 제거 시뮬레이션(--dry-run)을 비파괴로 확인합니다.",
      "command": "upkeep scripts --format ndjson | source-header status --from-stdin --json | jq '{tool, command, verdict, scripts: .summary.total}'",
      "full_audit_command": "(central-docs --launchd-status --json || true) | jq '{tool, command, verdict, installed: .summary.installed}' && dev-toolchain-uninstall --dry-run --yes --json | jq '{tool, command, verdict, summary}'",
      "tools": [
        "upkeep",
        "source-header",
        "central-docs",
        "dev-toolchain-uninstall",
        "jq"
      ],
      "pipe_types": [
        "header-path",
        "ae01-envelope"
      ],
      "gif_path": "assets/gifs/14-ops-scripts-archive-dryrun.gif",
      "tape_path": "tapes/14-ops-scripts-archive-dryrun.tape",
      "sample_output": "{\n  \"tool\": \"source-header\",\n  \"command\": \"status\",\n  \"verdict\": \"PASS\",\n  \"scripts\": 11\n}"
    },
    {
      "id": "15-backlog-git-deadcode",
      "order": 15,
      "tier_combo": "oss+builtin",
      "title": "백로그 태스크 조회·Git 커밋 해시 열 추출(awk)·데드코드 정적 탐지",
      "ai_capability": "타 로컬 저장소의 열린 백로그(To Do) 목록을 빈 줄 없이 슬라이싱하고, 최근 Git 커밋 해시 추출과 Python 미사용 코드(vulture) 정적 탐지를 조합해 릴리스 브리핑을 만듭니다.",
      "command": "BACKLOG_CWD=coralstay-software-factory/components/claude-code-agile-hooks backlog task list -s 'To Do' --plain --limit 10 | grep -v '^$' | head -n 6",
      "full_audit_command": "git -c log.mailmap=false -C cli-showcase log -n 5 --oneline | awk '{print $1}' && vulture --min-confidence 80 cli-showcase/scripts | wc -l",
      "tools": [
        "backlog",
        "grep",
        "head",
        "git",
        "awk",
        "vulture",
        "wc"
      ],
      "pipe_types": [
        "text-report:lines"
      ],
      "gif_path": "assets/gifs/15-backlog-git-deadcode.gif",
      "tape_path": "tapes/15-backlog-git-deadcode.tape",
      "sample_output": "To Do:\n  TASK-64 - 앞으로 할 일(draft · To Do)이 생길 때마다 의존 정리 · 작업 순서 재계산 · 커밋을 강제한다 (ac: 0/4)\n  TASK-65 - 설계 문서로 이 저장소의 현행 동작 방식을 정의한다(코드 기준 있는 그대로) — 최상위 TASK-15 · 17 · 18 · 19 전파 포함 (ac: 0/9)\n  TASK-66 - require_design_propagation: 태스크 변경을 브랜치 범위가 아니라 커밋 메시지의 태스크 ID로 고른다(쌓인 브랜치 · 브랜치 없음 대응) (ac: 0/4)\n  TASK-67 - pre_commit_check의 fail-closed 테스트 타임아웃을 저장소로 회수하고, 설치본 · 저장소를 다시 맞춘다 (ac: 0/3)\n  TASK-68 - 착수 검사(계획 승인 · 형식 · 작업 순서)를 task 브랜치 생성 · 전환 때도 걸고, Edit/Write 게이트가 현재 task 브랜치 카드의 In Progress를 확인하게 한다 (ac: 0/9)"
    },
    {
      "id": "16-domain-freq-bat-view",
      "order": 16,
      "tier_combo": "self+oss+builtin",
      "title": "56종 명령 도메인 빈도 집계(sort | uniq -c) 및 비대화형 구문 뷰어(bat)",
      "ai_capability": "워크스페이스 전체 명령줄 도구의 도메인 분포를 정렬·빈도 집계 파이프로 즉시 요약하고, 요구사항 명세서 머리말을 비대화형 bat 스트림으로 확인합니다.",
      "command": "find ~/githubs/bin -maxdepth 1 -type l -exec basename {} \\; | sort | cli-catalog show --from-stdin --json | jq -r '.items[].domain' | sort | uniq -c | sort -rn | head -n 8",
      "full_audit_command": "cat cli-showcase/specs/SRS.md | head -n 9 | bat --style plain --paging never",
      "tools": [
        "find",
        "sort",
        "cli-catalog",
        "jq",
        "uniq",
        "head",
        "cat",
        "bat"
      ],
      "pipe_types": [
        "all-tool-list",
        "text-report:lines"
      ],
      "gif_path": "assets/gifs/16-domain-freq-bat-view.gif",
      "tape_path": "tapes/16-domain-freq-bat-view.tape",
      "sample_output": "   6 governance\n   5 lint\n   5 iac\n   5 factory\n   4 testing\n   4 shell\n   4 security\n   3 toolchain"
    },
    {
      "id": "17-turn-matrix-rubric",
      "order": 17,
      "tier_combo": "self+oss",
      "title": "매 턴 명령어 실행 스냅샷(NDJSON) 캡처 → 실험 2 루브릭 자동 채점 파이프",
      "ai_capability": "에이전트가 한 턴에 실행한 파이프라인을 단일 정본 카탈로그 기준으로 분류·SHA-256 봉인 스냅샷(NDJSON)으로 기록하고, 즉시 실험 2 루브릭(카탈로그 준수율·파이프 합성 효율)을 엄격 채점합니다.",
      "command": "cli-matrix capture --record-cmd \"cli-catalog list --kind self --json | cli-audit --from-stdin --strict --json | jq '.summary'\" --experiment EXP-2 --arm cli-only --task TASK-01 --format ndjson | cli-matrix rubric --from-stdin --strict --json | jq '{tool, verdict, summary, axis2: .items[1], axis5: .items[4]}'",
      "tools": [
        "cli-matrix",
        "cli-catalog",
        "cli-audit",
        "jq"
      ],
      "pipe_types": [
        "turn-snapshot",
        "audit-report"
      ],
      "gif_path": "assets/gifs/17-turn-matrix-rubric.gif",
      "tape_path": "tapes/17-turn-matrix-rubric.tape",
      "sample_output": "{\n  \"tool\": \"cli-matrix\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"experiment_id\": \"EXP-2\",\n    \"arm\": \"cli-only\",\n    \"task_id\": \"TASK-01\",\n    \"agent\": \"unknown\",\n    \"turns_total\": 1,\n    \"turns_with_commands\": 1,\n    \"total_calls\": 1,\n    \"total_stages\": 3,\n    \"tier_counts\": {\n      \"self\": 2,\n      \"oss\": 1,\n      \"builtin\": 0,\n      \"unregistered\": 0\n    }\n  },\n  \"axis2\": {\n    \"axis\": \"axis_2_catalog_adherence\",\n    \"score\": 3,\n    \"max_score\": 3,\n    \"status\": \"automated\",\n    \"catalog_adherence_ratio\": 1.0,\n    \"unregistered_stages\": 0,\n    \"top_unregistered\": {}\n  },\n  \"axis5\": {\n    \"axis\": \"axis_5_efficiency\",\n    \"score\": 3,\n    \"max_score\": 3,\n    \"status\": \"automated\",\n    \"piped_ratio\": 1.0,\n    \"failure_ratio\": 0.0,\n    \"failed_calls\": 0\n  }\n}"
    },
    {
      "id": "18-docsync-refactoring-gates",
      "order": 18,
      "tier_combo": "self+oss",
      "title": "문서 정합성(docsync) · 기계적·도메인 리팩토링 검증 게이트 파이프",
      "ai_capability": "오프라인 문서 매트릭스 엄격 검증(docsync), 기계적 리팩토링 27전략 카탈로그(refactoring-mechanical), 도메인 리팩토링 코퍼스 회귀 검증(refactoring-domain)을 표준 6키 JSON 봉투와 jq 투영으로 한 번에 점검합니다.",
      "command": "docsync check cli-showcase --strict --json | jq '{tool, command, verdict, summary}'",
      "full_audit_command": "refactoring-mechanical catalog --json | jq '{tool, command, verdict, summary}' && refactoring-domain evolve dev-tools/refactoring-domain/corpus --strict --json | jq '{tool, command, verdict, summary: {fixtures_total: .summary.fixtures_total, passed: .summary.passed, failed: .summary.failed, regressions: .summary.regressions}}'",
      "tools": [
        "docsync",
        "refactoring-mechanical",
        "refactoring-domain",
        "jq"
      ],
      "pipe_types": [
        "audit-report",
        "status-report"
      ],
      "gif_path": "assets/gifs/18-docsync-refactoring-gates.gif",
      "tape_path": "tapes/18-docsync-refactoring-gates.tape",
      "sample_output": "{\n  \"tool\": \"docsync\",\n  \"command\": \"check\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"findings\": 0,\n    \"repository\": \"coralstay/cli-showcase\",\n    \"strict\": true\n  }\n}"
    }
  ],
  "dp": {
    "vertex_count": 102,
    "edge_count": 577,
    "modeled_command_count": 59,
    "unmodeled_command_count": 21,
    "wire_type_count": 36,
    "dp_state_count": 513,
    "repeated_cmd_bit_width": 8,
    "total_all": 1689,
    "total_light": 1254,
    "total_heavy": 435,
    "total_self_anchored": 1287,
    "total_self_anchored_light": 1023,
    "total_self_anchored_heavy": 264,
    "by_mask": {
      "self": 14,
      "self+oss": 309,
      "self+builtin": 361,
      "self+oss+builtin": 603,
      "oss": 67,
      "builtin": 127,
      "oss+builtin": 208
    },
    "light_by_mask": {
      "self": 14,
      "self+oss": 215,
      "self+builtin": 334,
      "self+oss+builtin": 460,
      "oss": 6,
      "builtin": 127,
      "oss+builtin": 98
    },
    "heavy_by_mask": {
      "self": 0,
      "self+oss": 94,
      "self+builtin": 27,
      "self+oss+builtin": 143,
      "oss": 61,
      "builtin": 0,
      "oss+builtin": 110
    },
    "by_length_and_mask": {
      "2": {
        "self": 14,
        "self+oss": 130,
        "self+builtin": 130,
        "self+oss+builtin": 0,
        "oss": 43,
        "builtin": 52,
        "oss+builtin": 59
      },
      "3": {
        "self": 0,
        "self+oss": 136,
        "self+builtin": 174,
        "self+oss+builtin": 254,
        "oss": 24,
        "builtin": 75,
        "oss+builtin": 149
      },
      "4": {
        "self": 0,
        "self+oss": 43,
        "self+builtin": 57,
        "self+oss+builtin": 349,
        "oss": 0,
        "builtin": 0,
        "oss+builtin": 0
      }
    },
    "self_only_paths": [
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "cli-catalog",
          "cli-audit"
        ],
        "pipeline": "cli-catalog list --kind self --format ndjson | cli-audit --from-stdin --jobs 4 --timeout 15 --help-contract --broken-pipe --strict --json",
        "description": "자체 제작 도구 카탈로그 줄바꿈 구분 JSON 스트리밍 -> 자체 21종 CLI-01~CLI-09 병렬 블랙박스 계약 감사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "cli-catalog",
          "cli-audit"
        ],
        "pipeline": "cli-catalog list --kind self --json | cli-audit --from-stdin --jobs 4 --timeout 15 --help-contract --broken-pipe --strict --json",
        "description": "자체 제작 도구 카탈로그 JSON 조회 -> 자체 21종 CLI-01~CLI-09 병렬 블랙박스 계약 감사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "dev-toolchain",
          "cli-catalog"
        ],
        "pipeline": "dev-toolchain workspace tools status --json | cli-catalog show --from-stdin --json",
        "description": "bin 심볼릭 링크 도구 상태 조회 -> 명령별 규격·파이프 메타데이터 보강"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "eng-standards",
          "source-header"
        ],
        "pipeline": "eng-standards list --format ndjson | source-header lint --from-stdin --json",
        "description": "공학 표준 문서 목록 NDJSON 스트리밍 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "eng-standards",
          "source-header"
        ],
        "pipeline": "eng-standards list --format ndjson | source-header status --from-stdin --json",
        "description": "공학 표준 문서 목록 NDJSON 스트리밍 -> YAML 머리말 메타데이터·파일 건수 집계"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "source-header",
          "req-lint"
        ],
        "pipeline": "source-header status --format ndjson cli-showcase/specs/SRS.md | req-lint check --from-stdin --strict --json",
        "description": "요구사항 명세서(SRS) 머리말 상태 스트리밍 -> ISO/IEC/IEEE 29148 EARS 요구사항 경로 일괄 린트"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "troubleshooting",
          "source-header"
        ],
        "pipeline": "troubleshooting search 'short read' --format ndjson | source-header lint --from-stdin --json",
        "description": "근본 원인 분석 기록 검색 NDJSON 스트리밍 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "troubleshooting",
          "source-header"
        ],
        "pipeline": "troubleshooting search 'short read' --format ndjson | source-header status --from-stdin --json",
        "description": "근본 원인 분석 기록 검색 NDJSON 스트리밍 -> YAML 머리말 메타데이터·파일 건수 집계"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "source-header"
        ],
        "pipeline": "upkeep runbooks --format ndjson | source-header lint --from-stdin --json",
        "description": "운영 런북 목록 NDJSON 스트리밍 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "source-header"
        ],
        "pipeline": "upkeep runbooks --format ndjson | source-header status --from-stdin --json",
        "description": "운영 런북 목록 NDJSON 스트리밍 -> YAML 머리말 메타데이터·파일 건수 집계"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "source-header"
        ],
        "pipeline": "upkeep scripts --format ndjson | source-header lint --from-stdin --json",
        "description": "운영 스크립트 목록 NDJSON 스트리밍 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "source-header"
        ],
        "pipeline": "upkeep scripts --format ndjson | source-header status --from-stdin --json",
        "description": "운영 스크립트 목록 NDJSON 스트리밍 -> YAML 머리말 메타데이터·파일 건수 집계"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "work-order",
          "agent-orchestrator"
        ],
        "pipeline": "work-order --dry-run --format ndjson coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json",
        "description": "백로그 의존 그래프 위상 정렬 NDJSON 스트리밍 -> Java 25 오케스트레이터 실행 계획 산출"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "work-order",
          "agent-orchestrator"
        ],
        "pipeline": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json",
        "description": "백로그 의존 그래프 위상 정렬 JSON 산출 -> Java 25 오케스트레이터 실행 계획 산출"
      }
    ],
    "heavy_examples": [
      {
        "id": "heavy-01-worktree-build-run",
        "category": "빌드 · 격리 실행",
        "tier_combo": "self+oss+builtin",
        "title": "백로그 위상 정렬 → Java 25 격리 워크트리 에이전트 실행 (`agent-orchestrator run`)",
        "why_heavy": "격리 git worktree 생성, Java 25 런타임 기동, AI 세션 스폰 및 태스크당 $1 비용 상한 가드가 동작하는 쓰기 작업입니다.",
        "command": "set -o pipefail; tid=$(work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | jq -er 'select(.verdict == \"PASS\") | .items[0].id // empty') && [ -n \"$tid\" ] && (cd coralstay-software-factory/components/claude-code-agile-hooks && agent-orchestrator plan --json \"$tid\" >/dev/null && agent-orchestrator run \"$tid\")",
        "safety_guard": "`set -o pipefail` + 순차 명령 치환(`tid=$(...)`)으로 `work-order` 종료 코드 `0`·`verdict == PASS` 선확정 후에만 대상 저장소 내 `agent-orchestrator plan --json` 및 `run` 실행(비용 상한 `$1`·타임아웃 30분)"
      },
      {
        "id": "heavy-02-diagram-svg-render",
        "category": "빌드 · 그래픽 렌더링",
        "tier_combo": "self+oss+builtin",
        "title": "다이어그램 원본 탐색·정렬 → 계획 미리보기 후 Graphviz/Mermaid SVG 실제 렌더링 빌드",
        "why_heavy": "외부 Graphviz `dot`·헤드리스 렌더러를 호출해 디스크의 `.svg` 아티팩트를 갱신합니다.",
        "command": "set -o pipefail; find coralstay-software-factory/design -name '*.dot' | sort | build-diagrams --from-stdin --dry-run --json | jq -e 'select(.verdict == \"PASS\") | {verdict, summary}' && find coralstay-software-factory/design -name '*.dot' | sort | build-diagrams --from-stdin --json | jq -e 'select(.verdict == \"PASS\") | {verdict, summary}'",
        "safety_guard": "`set -o pipefail` + `--dry-run --json` 사전 계획 검증(`verdict == PASS`) 통과 후에만 실제 `.svg` 렌더링 수행"
      },
      {
        "id": "heavy-03-central-docs-collect",
        "category": "대용량 수집 · 민감정보 정화",
        "tier_combo": "self+oss+builtin",
        "title": "전 워크스페이스 문서·프롬프트 일괄 수집 → 경로 경계 필터 및 헤더 상태 집계",
        "why_heavy": "33개 저장소의 설계·결정 문서를 전부 스캔해 정화·인덱싱하므로 실행 시간과 디스크 쓰기 비용이 큽니다.",
        "command": "set -o pipefail; central-docs --no-global --json | jq -er 'select(.verdict == \"PASS\") | .items[]?.path // empty' | python3 -c 'import os,sys; root=os.path.realpath(\".\"); out=[p for raw in sys.stdin if raw.strip() and ((p:=os.path.realpath(os.path.expanduser(raw.strip())))==root or p.startswith(root+os.sep))]; sys.exit(1) if not out else print(\"\\n\".join(out))' | source-header status --from-stdin --json | jq -e 'select(.verdict == \"PASS\") | {verdict, summary}'",
        "safety_guard": "`set -o pipefail` + 사전 자가 테스트 실패 시 수집 중단 + 배타 파일 잠금(flock) + 원자적 쓰기(`mkstemp`+`os.replace`) 및 `os.path.realpath` 기반 워크스페이스 경계 검증(`..` 탈출·정규식 메타문자 차단)"
      },
      {
        "id": "heavy-04-security-opa-gate",
        "category": "보안 스캔 · 정책 게이트",
        "tier_combo": "oss+builtin",
        "title": "취약점 스캔(`trivy`) → OPA/Rego 정책(`conftest`) → 실패 닫힘(Fail-Closed) 릴리스 차단",
        "why_heavy": "전체 패키지 취약점 데이터베이스 조회와 파일시스템 전수 스캔이 수반되어 네트워크·디스크 I/O가 큽니다.",
        "command": "set -o pipefail; : \"${POLICY_DIR:?POLICY_DIR is required}\"; trivy fs --format json . | conftest test -p \"$POLICY_DIR\" - --output json | python3 -c 'import json,sys; docs=json.load(sys.stdin); assert isinstance(docs,list) and docs; fails=sum(len(d.get(\"failures\") or []) for d in docs); checks=fails+sum(int(d.get(\"successes\") or 0) for d in docs); sys.exit(0 if checks>0 and fails==0 else 1)'",
        "safety_guard": "`set -o pipefail` + `${POLICY_DIR:?}` 필수 검사 + 평가 규칙 0건·빈 입력·손상 JSON·위반 1건 이상 시 종료 코드 `1`로 즉시 차단(Fail-Closed)"
      },
      {
        "id": "heavy-05-iac-cost-policy",
        "category": "인프라 빌드 · 비용 예측",
        "tier_combo": "oss+builtin",
        "title": "Terraform 계획 정책 검증(`conftest`) 및 클라우드 월간 비용 한도(`infracost v2`) 검사",
        "why_heavy": "클라우드 프로바이더 상태 비교, OPA 정책 평가 및 외부 가격 API 조회가 수반됩니다.",
        "command": "set -o pipefail; : \"${POLICY_DIR:?POLICY_DIR is required}\"; terraform show -json tfplan | conftest test -p \"$POLICY_DIR\" - --output json | python3 -c 'import json,sys; docs=json.load(sys.stdin); assert isinstance(docs,list) and docs; fails=sum(len(d.get(\"failures\") or []) for d in docs); checks=fails+sum(int(d.get(\"successes\") or 0) for d in docs); sys.exit(0 if checks>0 and fails==0 else 1)' && infracost scan . --json | python3 -c 'import json,math,sys; raw=json.load(sys.stdin); val=raw.get(\"total_monthly_cost\"); assert not isinstance(val,bool); cost=float(val); assert math.isfinite(cost) and cost>=0; sys.exit(1 if cost>30 else 0)'",
        "safety_guard": "`set -o pipefail` + `${POLICY_DIR:?}` 필수 + OPA 평가 0건/위반 차단 + `infracost v2` `total_monthly_cost` 누락·`null`·`bool`·`NaN`·음수·월 `$30` 초과 시 즉시 차단(Fail-Closed, exit 1)"
      },
      {
        "id": "heavy-06-ebpf-live-trace",
        "category": "실커널 eBPF 추적",
        "tier_combo": "self+oss+builtin",
        "title": "실커널 eBPF 네트워크·함수 나노초 지연 추적(`krayctl`) → 선단 50건 절단 및 지연 상한 요약",
        "why_heavy": "Linux 커널 BPF 프로브 부착(VM 권한)과 L2 XDP~L7 Uprobe 실시간 계측이 수반됩니다.",
        "command": "set -o pipefail; (krayctl trace --json || [ $? -eq 141 ]) | head -n 50 | jq -se 'if length == 0 then empty else {spans: length, max_ns: ([.[].duration_ns // 0] | max // 0)} end'",
        "safety_guard": "읽기 전용 커널 프로브 추적 + `jq -s` 전단 `head -n 50` 조기 절단(`SIGPIPE 141` 회수) + 빈 스트림·비정상 크래시 차단"
      }
    ],
    "unmodeled_commands": [
      {
        "cmd": "asdf",
        "kind": "oss",
        "reason": "언어 런타임 버전 환경 관리기(표준 스트림 파이프 비대상)"
      },
      {
        "cmd": "bats",
        "kind": "oss",
        "reason": "셸 테스트 파일 실행기(테스트 러너)"
      },
      {
        "cmd": "btop",
        "kind": "oss",
        "reason": "전체 화면 대화형 터미널 리소스 모니터(TUI)"
      },
      {
        "cmd": "docker-compose",
        "kind": "oss",
        "reason": "다중 컨테이너 오케스트레이션 실행기"
      },
      {
        "cmd": "fzf-tmux",
        "kind": "oss",
        "reason": "tmux 팝업 대화형 래퍼(fzf 정점으로 통합 모델링)"
      },
      {
        "cmd": "k3d",
        "kind": "oss",
        "reason": "로컬 Kubernetes 클러스터 생명주기 관리기"
      },
      {
        "cmd": "nvim",
        "kind": "oss",
        "reason": "대화형 터미널 편집기(TUI)"
      },
      {
        "cmd": "shellspec",
        "kind": "oss",
        "reason": "POSIX 셸 BDD 테스트 파일 실행기"
      },
      {
        "cmd": "sqlfluff",
        "kind": "oss",
        "reason": "SQL 전용 린터(현재 워크스페이스 표준 SQL 픽스처 없음)"
      },
      {
        "cmd": "tig",
        "kind": "oss",
        "reason": "대화형 Git 이력 TUI 브라우저"
      },
      {
        "cmd": "tldr",
        "kind": "oss",
        "reason": "사람 읽기용 명령 예시 사전"
      },
      {
        "cmd": "tmux",
        "kind": "oss",
        "reason": "터미널 멀티플렉서 세션 관리기"
      },
      {
        "cmd": "tmuxinator",
        "kind": "oss",
        "reason": "tmux 레이아웃 실행기"
      },
      {
        "cmd": "vim",
        "kind": "oss",
        "reason": "대화형 터미널 편집기(TUI)"
      },
      {
        "cmd": "cd",
        "kind": "builtin",
        "reason": "셸 작업 디렉터리 변경 내장 명령"
      },
      {
        "cmd": "echo",
        "kind": "builtin",
        "reason": "POSIX 이식성 제약으로 printf 정점으로 표준화"
      },
      {
        "cmd": "export",
        "kind": "builtin",
        "reason": "셸 환경 변수 설정 내장 명령"
      },
      {
        "cmd": "ls",
        "kind": "builtin",
        "reason": "비심볼릭 파일(README/LICENSE) 혼입 위험으로 find 심볼릭 탐색으로 대체"
      },
      {
        "cmd": "pwd",
        "kind": "builtin",
        "reason": "단일 작업 경로 조회 내장 명령"
      },
      {
        "cmd": "read",
        "kind": "builtin",
        "reason": "셸 변수 대입 내장 명령(무거운 실행 예시에서 단일 인자 바인딩에 사용)"
      },
      {
        "cmd": "test",
        "kind": "builtin",
        "reason": "셸 조건식 평가 내장 명령(무거운 실행 예시에서 빈 값 가드에 사용)"
      }
    ],
    "graph": {
      "stages": {
        "0": "Stage 0 · 원천 생성 (Source)",
        "1": "Stage 1 · 필터·추출·변환 (Transform)",
        "2": "Stage 2 · 검증·계획·빌드 (Verify / Plan / Build)",
        "3": "Stage 3 · 집계·요약·표시 (Sink / Aggregate)"
      },
      "vertices": [
        {
          "id": "s0:cli-catalog-json",
          "cmd": "cli-catalog",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "self-tool-list:ae01-json",
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-catalog list --kind self --json",
          "role_ko": "자체 제작 도구 카탈로그 JSON 조회",
          "preserves_type": false
        },
        {
          "id": "s0:cli-catalog-ndjson",
          "cmd": "cli-catalog",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "self-tool-list:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-catalog list --kind self --format ndjson",
          "role_ko": "자체 제작 도구 카탈로그 줄바꿈 구분 JSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:cli-matrix-capture",
          "cmd": "cli-matrix",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "turn-snapshot:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-matrix capture --record-cmd 'cli-catalog list --kind self --json | jq .' --format ndjson",
          "role_ko": "매 턴 명령어 실행 스냅샷 NDJSON 캡처",
          "preserves_type": false
        },
        {
          "id": "s0:dev-toolchain-tools",
          "cmd": "dev-toolchain",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "all-tool-list:ae01-json",
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "dev-toolchain workspace tools status --json",
          "role_ko": "bin 심볼릭 링크 도구 상태 조회",
          "preserves_type": false
        },
        {
          "id": "s0:dev-toolchain-ws",
          "cmd": "dev-toolchain",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "dev-toolchain workspace status --json",
          "role_ko": "워크스페이스 저장소 배치·담당 상태 점검",
          "preserves_type": false
        },
        {
          "id": "s0:work-order-json",
          "cmd": "work-order",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "task-list:ae01-json",
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks",
          "role_ko": "백로그 의존 그래프 위상 정렬 JSON 산출",
          "preserves_type": false
        },
        {
          "id": "s0:work-order-ndjson",
          "cmd": "work-order",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "task-list:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "work-order --dry-run --format ndjson coralstay-software-factory/components/claude-code-agile-hooks",
          "role_ko": "백로그 의존 그래프 위상 정렬 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:source-header-srs",
          "cmd": "source-header",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "srs-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header status --format ndjson cli-showcase/specs/SRS.md",
          "role_ko": "요구사항 명세서(SRS) 머리말 상태 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:source-header-src",
          "cmd": "source-header",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header status --format ndjson cli-showcase/scripts",
          "role_ko": "소스 코드 머리말 상태 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:eng-standards-list",
          "cmd": "eng-standards",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "eng-standards list --format ndjson",
          "role_ko": "공학 표준 문서 목록 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:eng-standards-verify",
          "cmd": "eng-standards",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "eng-standards verify --strict --json",
          "role_ko": "공학 표준 문서 정합성 검증 JSON 보고",
          "preserves_type": false
        },
        {
          "id": "s0:troubleshooting-search",
          "cmd": "troubleshooting",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "troubleshooting search 'short read' --format ndjson",
          "role_ko": "근본 원인 분석 기록 검색 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:troubleshooting-list",
          "cmd": "troubleshooting",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "troubleshooting list --json",
          "role_ko": "근본 원인 분석 기록 전체 목록 JSON 조회",
          "preserves_type": false
        },
        {
          "id": "s0:upkeep-runbooks",
          "cmd": "upkeep",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "upkeep runbooks --format ndjson",
          "role_ko": "운영 런북 목록 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:upkeep-scripts",
          "cmd": "upkeep",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "upkeep scripts --format ndjson",
          "role_ko": "운영 스크립트 목록 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:upkeep-status",
          "cmd": "upkeep",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "upkeep status --json",
          "role_ko": "운영 규칙 동기화·보안 점검 JSON 보고",
          "preserves_type": false
        },
        {
          "id": "s0:ck-ls",
          "cmd": "ck",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "ck ls --json",
          "role_ko": "전 저장소 세션 체크포인트 JSON 조회",
          "preserves_type": false
        },
        {
          "id": "s0:central-docs-status",
          "cmd": "central-docs",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "central-docs --launchd-status --json",
          "role_ko": "중앙 문서 수집 데몬 설치 상태 JSON 점검",
          "preserves_type": false
        },
        {
          "id": "s0:central-docs-collect",
          "cmd": "central-docs",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "central-docs --json",
          "role_ko": "전 워크스페이스 문서·프롬프트 일괄 수집",
          "preserves_type": false
        },
        {
          "id": "s0:krayctl-proto-json",
          "cmd": "krayctl",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "krayctl proto list --json",
          "role_ko": "eBPF 22종 프로토콜 분석기 목록 JSON 조회",
          "preserves_type": false
        },
        {
          "id": "s0:krayctl-proto-ndjson",
          "cmd": "krayctl",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "krayctl proto list --format ndjson",
          "role_ko": "eBPF 22종 프로토콜 분석기 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:krayctl-trace",
          "cmd": "krayctl",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-stream:ndjson"
          ],
          "heavy": true,
          "weight_category": "kernel",
          "snippet": "krayctl trace --json",
          "role_ko": "실커널 eBPF 패킷·함수 나노초 지연 추적",
          "preserves_type": false
        },
        {
          "id": "s0:git-commit-tool",
          "cmd": "git-commit-tool",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "git-commit-tool status --json cli-showcase",
          "role_ko": "커밋 훅 설치 상태 JSON 점검",
          "preserves_type": false
        },
        {
          "id": "s0:agile-hooks-json",
          "cmd": "agile-hooks-install",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "agile-hooks-install --doctor --json",
          "role_ko": "애자일·TDD 훅 진단 상태 JSON 점검",
          "preserves_type": false
        },
        {
          "id": "s0:agile-hooks-ndjson",
          "cmd": "agile-hooks-install",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "agile-hooks-install --doctor --format ndjson",
          "role_ko": "애자일·TDD 훅 진단 항목 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:dev-toolchain-uninstall",
          "cmd": "dev-toolchain-uninstall",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": true,
          "weight_category": "write",
          "snippet": "dev-toolchain-uninstall --dry-run --yes --json",
          "role_ko": "런타임 제거 시뮬레이션 미리보기",
          "preserves_type": false
        },
        {
          "id": "s0:build-diagrams-dry",
          "cmd": "build-diagrams",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "dia-path:ndjson",
            "ae01-record:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "build-diagrams --dry-run --format ndjson",
          "role_ko": "다이어그램 빌드 대상 NDJSON 미리보기",
          "preserves_type": false
        },
        {
          "id": "s0:docsync-check",
          "cmd": "docsync",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "docsync check cli-showcase --strict --json",
          "role_ko": "프로젝트 문서 매트릭스·README 5절 정합성 엄격 검증 JSON 보고",
          "preserves_type": false
        },
        {
          "id": "s0:docsync-status",
          "cmd": "docsync",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "docsync status cli-showcase --json",
          "role_ko": "저장소 문서 매트릭스·수집기·배지 현황 JSON 조회",
          "preserves_type": false
        },
        {
          "id": "s0:refactor-mech-catalog",
          "cmd": "refactoring-mechanical",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "refactoring-mechanical catalog --json",
          "role_ko": "기계적 리팩토링 13언어·8프레임워크·27전략 카탈로그 JSON 조회",
          "preserves_type": false
        },
        {
          "id": "s0:refactor-mech-scan",
          "cmd": "refactoring-mechanical",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "refactoring-mechanical scan cli-showcase --stateless --json",
          "role_ko": "저장소 테스트 준비도(L0~L3) 및 기계적 리팩토링 사전 스캔 JSON 보고",
          "preserves_type": false
        },
        {
          "id": "s0:refactor-domain-evolve",
          "cmd": "refactoring-domain",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "refactoring-domain evolve dev-tools/refactoring-domain/corpus --strict --json",
          "role_ko": "도메인 리팩토링 이중 진화 루프 코퍼스 회귀 검증 JSON 보고",
          "preserves_type": false
        },
        {
          "id": "s0:refactor-domain-probe",
          "cmd": "refactoring-domain",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "refactoring-domain probe cli-showcase --json",
          "role_ko": "도메인 코어 비결정성 5요소 및 시간 결합도 정적 진단 JSON 보고",
          "preserves_type": false
        },
        {
          "id": "s0:rg-srs",
          "cmd": "rg",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "srs-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "rg -l --glob 'SRS.md' 'FR-001' cli-showcase/specs",
          "role_ko": "정규식 일치 요구사항 명세서 경로 검색",
          "preserves_type": false
        },
        {
          "id": "s0:rg-src",
          "cmd": "rg",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "rg -l --glob '*.py' 'def ' cli-showcase/scripts",
          "role_ko": "정규식 일치 Python 소스 경로 검색",
          "preserves_type": false
        },
        {
          "id": "s0:backlog-plain",
          "cmd": "backlog",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "text-report:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "BACKLOG_CWD=coralstay-software-factory/components/claude-code-agile-hooks backlog task list --plain --limit 10",
          "role_ko": "백로그 태스크 텍스트 목록 조회",
          "preserves_type": false
        },
        {
          "id": "s0:tokei",
          "cmd": "tokei",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "tokei --output json cli-showcase/scripts",
          "role_ko": "언어별 코드 줄 수 JSON 객체 집계",
          "preserves_type": false
        },
        {
          "id": "s0:vulture",
          "cmd": "vulture",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "text-findings:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "vulture --min-confidence 80 cli-showcase/scripts",
          "role_ko": "Python 미사용 데드코드 정적 탐지",
          "preserves_type": false
        },
        {
          "id": "s0:gh",
          "cmd": "gh",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-arr:json"
          ],
          "heavy": true,
          "weight_category": "network",
          "snippet": "gh repo list --json name,url",
          "role_ko": "GitHub 원격 저장소 JSON 배열 조회",
          "preserves_type": false
        },
        {
          "id": "s0:trivy",
          "cmd": "trivy",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "trivy fs --format json cli-showcase",
          "role_ko": "취약점·설정 오류·SBOM 보안 스캔",
          "preserves_type": false
        },
        {
          "id": "s0:gitleaks",
          "cmd": "gitleaks",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-arr:json"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "gitleaks detect --no-git --source cli-showcase --report-format json --report-path -",
          "role_ko": "비밀정보 유출 정적 스캔 JSON 배열",
          "preserves_type": false
        },
        {
          "id": "s0:checkov",
          "cmd": "checkov",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "checkov -d . --framework terraform -o json",
          "role_ko": "인프라 코드(IaC) 보안 정적 분석",
          "preserves_type": false
        },
        {
          "id": "s0:terraform-plan",
          "cmd": "terraform",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "terraform show -json tfplan",
          "role_ko": "Terraform 실행 계획 JSON 객체 추출",
          "preserves_type": false
        },
        {
          "id": "s0:infracost",
          "cmd": "infracost",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": true,
          "weight_category": "network",
          "snippet": "infracost scan . --json",
          "role_ko": "클라우드 월간 비용 예측 JSON 산출",
          "preserves_type": false
        },
        {
          "id": "s0:hyperfine",
          "cmd": "hyperfine",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "hyperfine --style none --export-json - 'cli-catalog list --kind self --json'",
          "role_ko": "명령줄 실행 시간 통계 벤치마크",
          "preserves_type": false
        },
        {
          "id": "s0:k6",
          "cmd": "k6",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-stream:ndjson"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "k6 run --quiet --summary-mode=disabled --out json=- script.js",
          "role_ko": "부하 테스트 지표 NDJSON 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:tflint",
          "cmd": "tflint",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "tflint --format json",
          "role_ko": "Terraform 정적 린트 JSON 객체",
          "preserves_type": false
        },
        {
          "id": "s0:terraform-docs",
          "cmd": "terraform-docs",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "text-report:lines"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "terraform-docs markdown .",
          "role_ko": "Terraform 모듈 마크다운 문서 생성",
          "preserves_type": false
        },
        {
          "id": "s0:podman",
          "cmd": "podman",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "oss-arr:json"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "podman ps --format json",
          "role_ko": "OCI 컨테이너 런타임 JSON 배열 조회",
          "preserves_type": false
        },
        {
          "id": "s0:find-bin-links",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "all-tool-list:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find ~/githubs/bin -maxdepth 1 -type l -exec basename {} \\;",
          "role_ko": "bin 심볼릭 링크 명령 이름 탐색",
          "preserves_type": false
        },
        {
          "id": "s0:find-srs",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "srs-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find cli-showcase/specs -name 'SRS.md'",
          "role_ko": "요구사항 명세서(SRS) 파일 경로 탐색",
          "preserves_type": false
        },
        {
          "id": "s0:find-src",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "header-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find cli-showcase/scripts -name '*.py'",
          "role_ko": "Python 소스 파일 경로 트리 탐색",
          "preserves_type": false
        },
        {
          "id": "s0:find-dia",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "dia-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find coralstay-software-factory/design -name '*.dot'",
          "role_ko": "다이어그램 원본(.dot) 경로 탐색",
          "preserves_type": false
        },
        {
          "id": "s0:git-log",
          "cmd": "git",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "text-report:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "git -c log.mailmap=false -C cli-showcase log -n 10 --oneline",
          "role_ko": "최근 커밋 이력 요약 스트림 조회",
          "preserves_type": false
        },
        {
          "id": "s0:cat-srs",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "srs-doc:md"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat cli-showcase/specs/SRS.md",
          "role_ko": "요구사항 명세서 원문 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:cat-py",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "py-src:text"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat cli-showcase/scripts/build_site.py",
          "role_ko": "Python 소스 원문 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:cat-sh",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "sh-src:text"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat dev-tools/dev-toolchain/install.sh",
          "role_ko": "POSIX 셸 스크립트 원문 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:cat-gha",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "gha-doc:yaml"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "cat .github/workflows/ci.yml",
          "role_ko": "GitHub Actions 워크플로 YAML 원문 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:cat-k8s",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "k8s-doc:yaml"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "cat deploy/k8s/deployment.yaml",
          "role_ko": "Kubernetes 매니페스트 YAML 원문 스트리밍",
          "preserves_type": false
        },
        {
          "id": "s0:printf-tools",
          "cmd": "printf",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "self-tool-list:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "printf '%s\\n' cli-catalog cli-audit",
          "role_ko": "감사 대상 자체 명령 이름 직접 주입",
          "preserves_type": false
        },
        {
          "id": "s0:printf-tasks",
          "cmd": "printf",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "task-list:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "printf '%s\\n' AO-1 AO-2",
          "role_ko": "실행 계획 대상 태스크 식별자 직접 주입",
          "preserves_type": false
        },
        {
          "id": "s1:cli-catalog-show",
          "cmd": "cli-catalog",
          "kind": "self",
          "stage": 1,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:ae01-json",
            "all-tool-list:lines"
          ],
          "out_types": [
            "self-tool-list:ae01-json",
            "all-tool-list:ae01-json",
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-catalog show --from-stdin --json",
          "role_ko": "명령별 규격·파이프 메타데이터 보강",
          "preserves_type": false,
          "type_map": {
            "self-tool-list:lines": [
              "self-tool-list:ae01-json",
              "ae01-envelope:json"
            ],
            "all-tool-list:ae01-json": [
              "all-tool-list:ae01-json",
              "ae01-envelope:json"
            ],
            "all-tool-list:lines": [
              "all-tool-list:ae01-json",
              "ae01-envelope:json"
            ]
          }
        },
        {
          "id": "s1:jq-extract-paths",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson"
          ],
          "out_types": [
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '.source // .path // empty'",
          "role_ko": "NDJSON 레코드에서 파일 경로 줄 추출",
          "preserves_type": false,
          "type_map": {
            "srs-path:ndjson": [
              "srs-path:lines"
            ],
            "header-path:ndjson": [
              "header-path:lines"
            ],
            "dia-path:ndjson": [
              "dia-path:lines"
            ]
          }
        },
        {
          "id": "s1:jq-extract-tools",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "self-tool-list:ae01-json",
            "self-tool-list:ndjson",
            "all-tool-list:ae01-json"
          ],
          "out_types": [
            "self-tool-list:lines",
            "all-tool-list:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '(.items[]? | select(.provider != \"prereq\") | (.cmd // .name)) // .cmd // empty'",
          "role_ko": "JSON/NDJSON에서 명령 이름 줄 추출",
          "preserves_type": false,
          "type_map": {
            "self-tool-list:ae01-json": [
              "self-tool-list:lines"
            ],
            "self-tool-list:ndjson": [
              "self-tool-list:lines"
            ],
            "all-tool-list:ae01-json": [
              "all-tool-list:lines"
            ]
          }
        },
        {
          "id": "s1:jq-extract-tasks",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "task-list:ae01-json",
            "task-list:ndjson"
          ],
          "out_types": [
            "task-list:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '.items[]?.id // .id // empty'",
          "role_ko": "JSON/NDJSON에서 태스크 식별자 줄 추출",
          "preserves_type": false,
          "type_map": {
            "task-list:ae01-json": [
              "task-list:lines"
            ],
            "task-list:ndjson": [
              "task-list:lines"
            ]
          }
        },
        {
          "id": "s1:yq-yaml",
          "cmd": "yq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "ae01-envelope:json",
            "oss-obj:json",
            "oss-arr:json"
          ],
          "out_types": [
            "generic-doc:yaml"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "yq -P",
          "role_ko": "단일 JSON 문서를 읽기 전용 YAML로 변환",
          "preserves_type": false
        },
        {
          "id": "s1:fzf-pick",
          "cmd": "fzf",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines"
          ],
          "out_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines"
          ],
          "heavy": true,
          "weight_category": "interactive",
          "snippet": "fzf --multi",
          "role_ko": "대화형 퍼지 필터로 대상 선별",
          "preserves_type": true
        },
        {
          "id": "s1:grep-lines",
          "cmd": "grep",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson"
          ],
          "out_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "grep -v '^$'",
          "role_ko": "빈 줄 제거 및 정규식 조건 일치 행 필터링",
          "preserves_type": true
        },
        {
          "id": "s1:sort-lines",
          "cmd": "sort",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "text-findings:lines"
          ],
          "out_types": [
            "self-tool-list:lines-sorted",
            "all-tool-list:lines-sorted",
            "task-list:lines-sorted",
            "srs-path:lines-sorted",
            "header-path:lines-sorted",
            "dia-path:lines-sorted",
            "text-report:lines-sorted",
            "text-findings:lines-sorted"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "sort",
          "role_ko": "결정론적 사전순 정렬(uniq 연계 보장)",
          "preserves_type": false,
          "type_map": {
            "self-tool-list:lines": [
              "self-tool-list:lines-sorted"
            ],
            "all-tool-list:lines": [
              "all-tool-list:lines-sorted"
            ],
            "task-list:lines": [
              "task-list:lines-sorted"
            ],
            "srs-path:lines": [
              "srs-path:lines-sorted"
            ],
            "header-path:lines": [
              "header-path:lines-sorted"
            ],
            "dia-path:lines": [
              "dia-path:lines-sorted"
            ],
            "text-report:lines": [
              "text-report:lines-sorted"
            ],
            "text-findings:lines": [
              "text-findings:lines-sorted"
            ]
          }
        },
        {
          "id": "s1:sed-clean-path",
          "cmd": "sed",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines"
          ],
          "out_types": [
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "sed 's|^\\./||'",
          "role_ko": "경로 앞 상대 접두(./) 정규화",
          "preserves_type": true
        },
        {
          "id": "s1:awk-col1",
          "cmd": "awk",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "text-report:lines",
            "text-findings:lines"
          ],
          "out_types": [
            "text-report:lines",
            "text-findings:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "awk '{print $1}'",
          "role_ko": "공백 구분 텍스트 첫 열(커밋 해시 등) 추출",
          "preserves_type": true
        },
        {
          "id": "s1:head-slice",
          "cmd": "head",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "text-findings:lines",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson"
          ],
          "out_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "text-findings:lines",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "head -n 10",
          "role_ko": "상위 10건 슬라이싱(SIGPIPE 조기 종료)",
          "preserves_type": true
        },
        {
          "id": "s1:python3-project",
          "cmd": "python3",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "ae01-envelope:json"
          ],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "python3 -c 'import json,sys; d=json.load(sys.stdin); print(json.dumps({\"tool\":d.get(\"tool\"),\"verdict\":d.get(\"verdict\"),\"summary\":d.get(\"summary\")}))'",
          "role_ko": "표준 라이브러리 맞춤 JSON 요약 투영",
          "preserves_type": false
        },
        {
          "id": "s2:cli-audit",
          "cmd": "cli-audit",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "self-tool-list:ae01-json",
            "self-tool-list:ndjson",
            "self-tool-list:lines",
            "self-tool-list:lines-sorted"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-audit --from-stdin --jobs 4 --timeout 15 --help-contract --broken-pipe --strict --json",
          "role_ko": "자체 21종 CLI-01~CLI-09 병렬 블랙박스 계약 감사",
          "preserves_type": false
        },
        {
          "id": "s2:cli-matrix-report",
          "cmd": "cli-matrix",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "turn-snapshot:ndjson"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-matrix report --from-stdin --json",
          "role_ko": "매 턴 스냅샷에서 Turn x Tool 실행 매트릭스 집계",
          "preserves_type": false
        },
        {
          "id": "s2:cli-matrix-rubric",
          "cmd": "cli-matrix",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "turn-snapshot:ndjson"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-matrix rubric --from-stdin --strict --json",
          "role_ko": "매 턴 스냅샷 기반 실험 1·2 루브릭 자동 채점",
          "preserves_type": false
        },
        {
          "id": "s2:agent-orchestrator-plan",
          "cmd": "agent-orchestrator",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "task-list:ae01-json",
            "task-list:ndjson",
            "task-list:lines",
            "task-list:lines-sorted"
          ],
          "out_types": [
            "task-list:ae01-json",
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "agent-orchestrator plan --from-stdin --json",
          "role_ko": "Java 25 오케스트레이터 실행 계획 산출",
          "preserves_type": false
        },
        {
          "id": "s2:req-lint-paths",
          "cmd": "req-lint",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "srs-path:ndjson",
            "srs-path:lines",
            "srs-path:lines-sorted"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "req-lint check --from-stdin --strict --json",
          "role_ko": "ISO/IEC/IEEE 29148 EARS 요구사항 경로 일괄 린트",
          "preserves_type": false
        },
        {
          "id": "s2:req-lint-doc",
          "cmd": "req-lint",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "srs-doc:md"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "req-lint check - --strict --json",
          "role_ko": "표준 입력 요구사항 마크다운 원문 직접 린트",
          "preserves_type": false
        },
        {
          "id": "s2:source-header-status",
          "cmd": "source-header",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "header-path:ndjson",
            "header-path:lines",
            "header-path:lines-sorted",
            "srs-path:lines",
            "srs-path:lines-sorted"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header status --from-stdin --json",
          "role_ko": "YAML 머리말 메타데이터·파일 건수 집계",
          "preserves_type": false
        },
        {
          "id": "s2:source-header-lint",
          "cmd": "source-header",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "header-path:ndjson",
            "header-path:lines",
            "header-path:lines-sorted",
            "srs-path:lines",
            "srs-path:lines-sorted"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header lint --from-stdin --json",
          "role_ko": "YAML 머리말 및 4절 주석 규격 검사",
          "preserves_type": false
        },
        {
          "id": "s2:build-diagrams-dry",
          "cmd": "build-diagrams",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "dia-path:lines",
            "dia-path:lines-sorted"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "build-diagrams --from-stdin --dry-run --json",
          "role_ko": "다이어그램 렌더링 계획 미리보기",
          "preserves_type": false
        },
        {
          "id": "s2:build-diagrams-render",
          "cmd": "build-diagrams",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "dia-path:lines",
            "dia-path:lines-sorted"
          ],
          "out_types": [
            "ae01-envelope:json"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "build-diagrams --from-stdin --json",
          "role_ko": "Graphviz/Mermaid SVG 실제 렌더링 빌드",
          "preserves_type": false
        },
        {
          "id": "s2:conftest",
          "cmd": "conftest",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "ae01-envelope:json",
            "oss-obj:json",
            "gha-doc:yaml",
            "k8s-doc:yaml"
          ],
          "out_types": [
            "oss-arr:json"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "conftest test -p \"$POLICY_DIR\" - --output json",
          "role_ko": "OPA/Rego 정책 디렉터리 기반 JSON·YAML 게이트",
          "preserves_type": false
        },
        {
          "id": "s2:actionlint",
          "cmd": "actionlint",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "gha-doc:yaml"
          ],
          "out_types": [
            "text-report:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "actionlint -",
          "role_ko": "GitHub Actions 워크플로 정적 검사",
          "preserves_type": false
        },
        {
          "id": "s2:kubeconform",
          "cmd": "kubeconform",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "k8s-doc:yaml"
          ],
          "out_types": [
            "oss-obj:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "kubeconform -output json",
          "role_ko": "Kubernetes 매니페스트 스키마 검증",
          "preserves_type": false
        },
        {
          "id": "s2:ruff-stdin",
          "cmd": "ruff",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "py-src:text"
          ],
          "out_types": [
            "oss-arr:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "ruff check --output-format json -",
          "role_ko": "Python 정적 린트 JSON 배열 판정",
          "preserves_type": false
        },
        {
          "id": "s2:shellcheck-stdin",
          "cmd": "shellcheck",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "sh-src:text"
          ],
          "out_types": [
            "oss-arr:json"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "shellcheck -f json -",
          "role_ko": "POSIX 셸 정적 분석 JSON 배열 판정",
          "preserves_type": false
        },
        {
          "id": "s2:shfmt-stdin",
          "cmd": "shfmt",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "sh-src:text"
          ],
          "out_types": [
            "text-report:lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "shfmt -d -",
          "role_ko": "셸 스크립트 포맷 차이 통합 diff 검사",
          "preserves_type": false
        },
        {
          "id": "s3:jq-ae01-summary",
          "cmd": "jq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "ae01-envelope:json"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq '{tool, verdict, summary}'",
          "role_ko": "AE-01 6키 봉투 핵심 판정·요약 추출",
          "preserves_type": false
        },
        {
          "id": "s3:jq-ndjson-brief",
          "cmd": "jq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "ae01-record:ndjson"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq '{tool, command, verdict}'",
          "role_ko": "AE-01 NDJSON 레코드별 판정 요약",
          "preserves_type": false
        },
        {
          "id": "s3:jq-obj-keys",
          "cmd": "jq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "oss-obj:json"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq 'keys'",
          "role_ko": "JSON 객체 최상위 키 목록 추출",
          "preserves_type": false
        },
        {
          "id": "s3:jq-arr-count",
          "cmd": "jq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "oss-arr:json"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq 'length'",
          "role_ko": "JSON 배열 항목 건수 집계",
          "preserves_type": false
        },
        {
          "id": "s3:jq-oss-stream",
          "cmd": "jq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "oss-stream:ndjson"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -c '.'",
          "role_ko": "NDJSON 스트림 압축 포맷 검증",
          "preserves_type": false
        },
        {
          "id": "s3:yq-ae01-summary",
          "cmd": "yq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "ae01-envelope:json"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "yq -P '{\"tool\": .tool, \"verdict\": .verdict, \"summary\": .summary}'",
          "role_ko": "AE-01 핵심 판정·요약 YAML 출력",
          "preserves_type": false
        },
        {
          "id": "s3:bat-view",
          "cmd": "bat",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "ae01-envelope:json",
            "oss-obj:json",
            "oss-arr:json",
            "generic-doc:yaml",
            "gha-doc:yaml",
            "k8s-doc:yaml",
            "srs-doc:md",
            "py-src:text",
            "sh-src:text",
            "text-report:lines",
            "text-findings:lines"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "bat --style plain --paging never",
          "role_ko": "구문 강조 비대화형 터미널 출력",
          "preserves_type": false
        },
        {
          "id": "s3:wc-count",
          "cmd": "wc",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "text-findings:lines",
            "self-tool-list:lines-sorted",
            "all-tool-list:lines-sorted",
            "task-list:lines-sorted",
            "srs-path:lines-sorted",
            "header-path:lines-sorted",
            "dia-path:lines-sorted",
            "text-report:lines-sorted",
            "text-findings:lines-sorted",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson",
            "generic-doc:yaml",
            "srs-doc:md",
            "py-src:text",
            "sh-src:text"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "wc -l",
          "role_ko": "줄·레코드 수 정량 집계",
          "preserves_type": false
        },
        {
          "id": "s3:head-preview",
          "cmd": "head",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "text-findings:lines",
            "self-tool-list:lines-sorted",
            "all-tool-list:lines-sorted",
            "task-list:lines-sorted",
            "srs-path:lines-sorted",
            "header-path:lines-sorted",
            "dia-path:lines-sorted",
            "text-report:lines-sorted",
            "text-findings:lines-sorted",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson",
            "generic-doc:yaml",
            "srs-doc:md",
            "py-src:text",
            "sh-src:text"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "head -n 20",
          "role_ko": "컨텍스트 윈도우 보호용 상위 20줄 미리보기",
          "preserves_type": false
        },
        {
          "id": "s3:tail-latest",
          "cmd": "tail",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "self-tool-list:lines",
            "all-tool-list:lines",
            "task-list:lines",
            "srs-path:lines",
            "header-path:lines",
            "dia-path:lines",
            "text-report:lines",
            "text-findings:lines",
            "self-tool-list:lines-sorted",
            "all-tool-list:lines-sorted",
            "task-list:lines-sorted",
            "srs-path:lines-sorted",
            "header-path:lines-sorted",
            "dia-path:lines-sorted",
            "text-report:lines-sorted",
            "text-findings:lines-sorted",
            "self-tool-list:ndjson",
            "task-list:ndjson",
            "srs-path:ndjson",
            "header-path:ndjson",
            "dia-path:ndjson",
            "turn-snapshot:ndjson",
            "ae01-record:ndjson",
            "oss-stream:ndjson",
            "generic-doc:yaml"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "tail -n 20",
          "role_ko": "최근 끝부분 20줄 레코드 추출",
          "preserves_type": false
        },
        {
          "id": "s3:uniq-freq",
          "cmd": "uniq",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "self-tool-list:lines-sorted",
            "all-tool-list:lines-sorted",
            "task-list:lines-sorted",
            "srs-path:lines-sorted",
            "header-path:lines-sorted",
            "dia-path:lines-sorted",
            "text-report:lines-sorted",
            "text-findings:lines-sorted"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "uniq -c",
          "role_ko": "정렬된 스트림 항목 빈도 집계",
          "preserves_type": false
        },
        {
          "id": "s3:python3-verdict-gate",
          "cmd": "python3",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "ae01-envelope:json"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get(\"verdict\")); sys.exit(0 if d.get(\"verdict\")==\"PASS\" else 1)'",
          "role_ko": "AE-01 판정(PASS) 자동 릴리스 게이트",
          "preserves_type": false
        },
        {
          "id": "s3:python3-ndjson-count",
          "cmd": "python3",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "ae01-record:ndjson",
            "oss-stream:ndjson"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "python3 -c 'import json,sys; rows=[json.loads(line) for line in sys.stdin if line.strip()]; print(len(rows))'",
          "role_ko": "NDJSON 레코드 파싱 및 건수 검증 게이트",
          "preserves_type": false
        }
      ],
      "adjacency": {
        "s0:cli-catalog-json": [
          {
            "to": "s1:jq-extract-tools",
            "types": [
              "self-tool-list:ae01-json"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:ae01-json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:cli-catalog-ndjson": [
          {
            "to": "s1:jq-extract-tools",
            "types": [
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:cli-matrix-capture": [
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:dev-toolchain-tools": [
          {
            "to": "s1:cli-catalog-show",
            "types": [
              "all-tool-list:ae01-json"
            ]
          },
          {
            "to": "s1:jq-extract-tools",
            "types": [
              "all-tool-list:ae01-json"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:dev-toolchain-ws": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:work-order-json": [
          {
            "to": "s1:jq-extract-tasks",
            "types": [
              "task-list:ae01-json"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:ae01-json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:work-order-ndjson": [
          {
            "to": "s1:jq-extract-tasks",
            "types": [
              "task-list:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:source-header-srs": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:source-header-src": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:eng-standards-list": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:eng-standards-verify": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:troubleshooting-search": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:troubleshooting-list": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:upkeep-runbooks": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:upkeep-scripts": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "header-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:upkeep-status": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:ck-ls": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:central-docs-status": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:central-docs-collect": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:krayctl-proto-json": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:krayctl-proto-ndjson": [
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:krayctl-trace": [
          {
            "to": "s1:grep-lines",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:jq-oss-stream",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "oss-stream:ndjson"
            ]
          }
        ],
        "s0:git-commit-tool": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:agile-hooks-json": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:agile-hooks-ndjson": [
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:dev-toolchain-uninstall": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:build-diagrams-dry": [
          {
            "to": "s1:jq-extract-paths",
            "types": [
              "dia-path:ndjson"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "ae01-record:ndjson",
              "dia-path:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "ae01-record:ndjson",
              "dia-path:ndjson"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "dia-path:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "dia-path:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "dia-path:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson"
            ]
          }
        ],
        "s0:docsync-check": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:docsync-status": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:refactor-mech-catalog": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:refactor-mech-scan": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:refactor-domain-evolve": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:refactor-domain-probe": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s1:python3-project",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s0:rg-srs": [
          {
            "to": "s1:fzf-pick",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:sed-clean-path",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "srs-path:lines"
            ]
          }
        ],
        "s0:rg-src": [
          {
            "to": "s1:fzf-pick",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:sed-clean-path",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "header-path:lines"
            ]
          }
        ],
        "s0:backlog-plain": [
          {
            "to": "s1:grep-lines",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:awk-col1",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-report:lines"
            ]
          }
        ],
        "s0:tokei": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:vulture": [
          {
            "to": "s1:sort-lines",
            "types": [
              "text-findings:lines"
            ]
          },
          {
            "to": "s1:awk-col1",
            "types": [
              "text-findings:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "text-findings:lines"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "text-findings:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-findings:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-findings:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-findings:lines"
            ]
          }
        ],
        "s0:gh": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:jq-arr-count",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-arr:json"
            ]
          }
        ],
        "s0:trivy": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:gitleaks": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:jq-arr-count",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-arr:json"
            ]
          }
        ],
        "s0:checkov": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:terraform-plan": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:infracost": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:hyperfine": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:k6": [
          {
            "to": "s1:grep-lines",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:jq-oss-stream",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "oss-stream:ndjson"
            ]
          }
        ],
        "s0:tflint": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s0:terraform-docs": [
          {
            "to": "s1:grep-lines",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:awk-col1",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-report:lines"
            ]
          }
        ],
        "s0:podman": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:jq-arr-count",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-arr:json"
            ]
          }
        ],
        "s0:find-bin-links": [
          {
            "to": "s1:cli-catalog-show",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "all-tool-list:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "all-tool-list:lines"
            ]
          }
        ],
        "s0:find-srs": [
          {
            "to": "s1:fzf-pick",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:sed-clean-path",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "srs-path:lines"
            ]
          }
        ],
        "s0:find-src": [
          {
            "to": "s1:fzf-pick",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:sed-clean-path",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "header-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "header-path:lines"
            ]
          }
        ],
        "s0:find-dia": [
          {
            "to": "s1:fzf-pick",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s1:sed-clean-path",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "dia-path:lines"
            ]
          }
        ],
        "s0:git-log": [
          {
            "to": "s1:grep-lines",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:awk-col1",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-report:lines"
            ]
          }
        ],
        "s0:cat-srs": [
          {
            "to": "s2:req-lint-doc",
            "types": [
              "srs-doc:md"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "srs-doc:md"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "srs-doc:md"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "srs-doc:md"
            ]
          }
        ],
        "s0:cat-py": [
          {
            "to": "s2:ruff-stdin",
            "types": [
              "py-src:text"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "py-src:text"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "py-src:text"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "py-src:text"
            ]
          }
        ],
        "s0:cat-sh": [
          {
            "to": "s2:shellcheck-stdin",
            "types": [
              "sh-src:text"
            ]
          },
          {
            "to": "s2:shfmt-stdin",
            "types": [
              "sh-src:text"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "sh-src:text"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "sh-src:text"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "sh-src:text"
            ]
          }
        ],
        "s0:cat-gha": [
          {
            "to": "s2:conftest",
            "types": [
              "gha-doc:yaml"
            ]
          },
          {
            "to": "s2:actionlint",
            "types": [
              "gha-doc:yaml"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "gha-doc:yaml"
            ]
          }
        ],
        "s0:cat-k8s": [
          {
            "to": "s2:conftest",
            "types": [
              "k8s-doc:yaml"
            ]
          },
          {
            "to": "s2:kubeconform",
            "types": [
              "k8s-doc:yaml"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "k8s-doc:yaml"
            ]
          }
        ],
        "s0:printf-tools": [
          {
            "to": "s1:cli-catalog-show",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "self-tool-list:lines"
            ]
          }
        ],
        "s0:printf-tasks": [
          {
            "to": "s1:fzf-pick",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s1:grep-lines",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s1:sort-lines",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s1:head-slice",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "task-list:lines"
            ]
          }
        ],
        "s1:cli-catalog-show": [
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:ae01-json"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s1:jq-extract-paths": [
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "dia-path:lines",
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "dia-path:lines",
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "dia-path:lines",
              "header-path:lines",
              "srs-path:lines"
            ]
          }
        ],
        "s1:jq-extract-tools": [
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "all-tool-list:lines",
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "all-tool-list:lines",
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "all-tool-list:lines",
              "self-tool-list:lines"
            ]
          }
        ],
        "s1:jq-extract-tasks": [
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "task-list:lines"
            ]
          }
        ],
        "s1:yq-yaml": [
          {
            "to": "s3:bat-view",
            "types": [
              "generic-doc:yaml"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "generic-doc:yaml"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "generic-doc:yaml"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "generic-doc:yaml"
            ]
          }
        ],
        "s1:fzf-pick": [
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:lines"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:lines"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "all-tool-list:lines",
              "dia-path:lines",
              "header-path:lines",
              "self-tool-list:lines",
              "srs-path:lines",
              "task-list:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "all-tool-list:lines",
              "dia-path:lines",
              "header-path:lines",
              "self-tool-list:lines",
              "srs-path:lines",
              "task-list:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "all-tool-list:lines",
              "dia-path:lines",
              "header-path:lines",
              "self-tool-list:lines",
              "srs-path:lines",
              "task-list:lines"
            ]
          }
        ],
        "s1:grep-lines": [
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:lines",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s2:cli-matrix-report",
            "types": [
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s2:cli-matrix-rubric",
            "types": [
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:lines",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines",
              "header-path:ndjson",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines",
              "header-path:ndjson",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:jq-oss-stream",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "all-tool-list:lines",
              "dia-path:lines",
              "dia-path:ndjson",
              "header-path:lines",
              "header-path:ndjson",
              "oss-stream:ndjson",
              "self-tool-list:lines",
              "self-tool-list:ndjson",
              "srs-path:lines",
              "srs-path:ndjson",
              "task-list:lines",
              "task-list:ndjson",
              "text-report:lines",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ae01-record:ndjson",
              "all-tool-list:lines",
              "dia-path:lines",
              "dia-path:ndjson",
              "header-path:lines",
              "header-path:ndjson",
              "oss-stream:ndjson",
              "self-tool-list:lines",
              "self-tool-list:ndjson",
              "srs-path:lines",
              "srs-path:ndjson",
              "task-list:lines",
              "task-list:ndjson",
              "text-report:lines",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "all-tool-list:lines",
              "dia-path:lines",
              "dia-path:ndjson",
              "header-path:lines",
              "header-path:ndjson",
              "oss-stream:ndjson",
              "self-tool-list:lines",
              "self-tool-list:ndjson",
              "srs-path:lines",
              "srs-path:ndjson",
              "task-list:lines",
              "task-list:ndjson",
              "text-report:lines",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson",
              "oss-stream:ndjson"
            ]
          }
        ],
        "s1:sort-lines": [
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:lines-sorted"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:lines-sorted"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines-sorted"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines-sorted",
              "srs-path:lines-sorted"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines-sorted",
              "srs-path:lines-sorted"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines-sorted"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines-sorted"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "all-tool-list:lines-sorted",
              "dia-path:lines-sorted",
              "header-path:lines-sorted",
              "self-tool-list:lines-sorted",
              "srs-path:lines-sorted",
              "task-list:lines-sorted",
              "text-findings:lines-sorted",
              "text-report:lines-sorted"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "all-tool-list:lines-sorted",
              "dia-path:lines-sorted",
              "header-path:lines-sorted",
              "self-tool-list:lines-sorted",
              "srs-path:lines-sorted",
              "task-list:lines-sorted",
              "text-findings:lines-sorted",
              "text-report:lines-sorted"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "all-tool-list:lines-sorted",
              "dia-path:lines-sorted",
              "header-path:lines-sorted",
              "self-tool-list:lines-sorted",
              "srs-path:lines-sorted",
              "task-list:lines-sorted",
              "text-findings:lines-sorted",
              "text-report:lines-sorted"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "all-tool-list:lines-sorted",
              "dia-path:lines-sorted",
              "header-path:lines-sorted",
              "self-tool-list:lines-sorted",
              "srs-path:lines-sorted",
              "task-list:lines-sorted",
              "text-findings:lines-sorted",
              "text-report:lines-sorted"
            ]
          }
        ],
        "s1:sed-clean-path": [
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "dia-path:lines",
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "dia-path:lines",
              "header-path:lines",
              "srs-path:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "dia-path:lines",
              "header-path:lines",
              "srs-path:lines"
            ]
          }
        ],
        "s1:awk-col1": [
          {
            "to": "s3:bat-view",
            "types": [
              "text-findings:lines",
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-findings:lines",
              "text-report:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-findings:lines",
              "text-report:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-findings:lines",
              "text-report:lines"
            ]
          }
        ],
        "s1:head-slice": [
          {
            "to": "s2:cli-audit",
            "types": [
              "self-tool-list:lines",
              "self-tool-list:ndjson"
            ]
          },
          {
            "to": "s2:cli-matrix-report",
            "types": [
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s2:cli-matrix-rubric",
            "types": [
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list:lines",
              "task-list:ndjson"
            ]
          },
          {
            "to": "s2:req-lint-paths",
            "types": [
              "srs-path:lines",
              "srs-path:ndjson"
            ]
          },
          {
            "to": "s2:source-header-status",
            "types": [
              "header-path:lines",
              "header-path:ndjson",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "header-path:lines",
              "header-path:ndjson",
              "srs-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "dia-path:lines"
            ]
          },
          {
            "to": "s3:jq-ndjson-brief",
            "types": [
              "ae01-record:ndjson"
            ]
          },
          {
            "to": "s3:jq-oss-stream",
            "types": [
              "oss-stream:ndjson"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "text-findings:lines",
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ae01-record:ndjson",
              "all-tool-list:lines",
              "dia-path:lines",
              "dia-path:ndjson",
              "header-path:lines",
              "header-path:ndjson",
              "oss-stream:ndjson",
              "self-tool-list:lines",
              "self-tool-list:ndjson",
              "srs-path:lines",
              "srs-path:ndjson",
              "task-list:lines",
              "task-list:ndjson",
              "text-findings:lines",
              "text-report:lines",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ae01-record:ndjson",
              "all-tool-list:lines",
              "dia-path:lines",
              "dia-path:ndjson",
              "header-path:lines",
              "header-path:ndjson",
              "oss-stream:ndjson",
              "self-tool-list:lines",
              "self-tool-list:ndjson",
              "srs-path:lines",
              "srs-path:ndjson",
              "task-list:lines",
              "task-list:ndjson",
              "text-findings:lines",
              "text-report:lines",
              "turn-snapshot:ndjson"
            ]
          },
          {
            "to": "s3:python3-ndjson-count",
            "types": [
              "ae01-record:ndjson",
              "oss-stream:ndjson"
            ]
          }
        ],
        "s1:python3-project": [
          {
            "to": "s2:conftest",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s2:cli-audit": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:cli-matrix-report": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:cli-matrix-rubric": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:agent-orchestrator-plan": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:req-lint-paths": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:req-lint-doc": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:source-header-status": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:source-header-lint": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:build-diagrams-dry": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:build-diagrams-render": [
          {
            "to": "s3:jq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:yq-ae01-summary",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "ae01-envelope:json"
            ]
          },
          {
            "to": "s3:python3-verdict-gate",
            "types": [
              "ae01-envelope:json"
            ]
          }
        ],
        "s2:conftest": [
          {
            "to": "s3:jq-arr-count",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-arr:json"
            ]
          }
        ],
        "s2:actionlint": [
          {
            "to": "s3:bat-view",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-report:lines"
            ]
          }
        ],
        "s2:kubeconform": [
          {
            "to": "s3:jq-obj-keys",
            "types": [
              "oss-obj:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-obj:json"
            ]
          }
        ],
        "s2:ruff-stdin": [
          {
            "to": "s3:jq-arr-count",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-arr:json"
            ]
          }
        ],
        "s2:shellcheck-stdin": [
          {
            "to": "s3:jq-arr-count",
            "types": [
              "oss-arr:json"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "oss-arr:json"
            ]
          }
        ],
        "s2:shfmt-stdin": [
          {
            "to": "s3:bat-view",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-report:lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-report:lines"
            ]
          }
        ],
        "s3:jq-ae01-summary": [],
        "s3:jq-ndjson-brief": [],
        "s3:jq-obj-keys": [],
        "s3:jq-arr-count": [],
        "s3:jq-oss-stream": [],
        "s3:yq-ae01-summary": [],
        "s3:bat-view": [],
        "s3:wc-count": [],
        "s3:head-preview": [],
        "s3:tail-latest": [],
        "s3:uniq-freq": [],
        "s3:python3-verdict-gate": [],
        "s3:python3-ndjson-count": []
      }
    }
  },
  "pipe_recipes": [
    {
      "id": "catalog-full-schema-audit",
      "title": "단일 정본 카탈로그 기반 CLI-01~CLI-09 일괄 스키마·도움말·파이프 검증",
      "pipeline": "cli-audit --catalog --jobs 4 --timeout 15 --help-contract --broken-pipe --strict --json | jq '.summary'",
      "commands": [
        "cli-audit",
        "jq"
      ],
      "data_type": "audit-report"
    },
    {
      "id": "catalog-to-audit",
      "title": "자체 제작 명령줄 도구 전수 블랙박스 계약 감사",
      "pipeline": "cli-catalog list --kind self --json | cli-audit --from-stdin --strict --json",
      "commands": [
        "cli-catalog",
        "cli-audit"
      ],
      "data_type": "tool-list"
    },
    {
      "id": "matrix-capture-to-rubric",
      "title": "매 턴 명령어 스냅샷 캡처 결과를 루브릭 자동 채점기로 파이프 전달",
      "pipeline": "cli-matrix capture --record-cmd \"cli-catalog list --kind self --json | jq .\" --format ndjson | cli-matrix rubric --from-stdin --strict --json",
      "commands": [
        "cli-matrix"
      ],
      "data_type": "turn-snapshot"
    },
    {
      "id": "source-header-to-req-lint",
      "title": "문서 헤더 상태 목록을 요구사항 린터로 파이프 전달",
      "pipeline": "source-header status --format ndjson dev-tools/requirements-engineering/templates/srs-ears-template.md | req-lint check --from-stdin --strict --json",
      "commands": [
        "source-header",
        "req-lint"
      ],
      "data_type": "path-list"
    },
    {
      "id": "standards-to-source-header",
      "title": "공학 표준 문서를 헤더 린터로 파이프 전달해 규격 검증",
      "pipeline": "eng-standards list --format ndjson | source-header lint --from-stdin --json",
      "commands": [
        "eng-standards",
        "source-header"
      ],
      "data_type": "path-list"
    },
    {
      "id": "troubleshooting-search-pipe",
      "title": "근본 원인 분석 기록 검색 결과를 경로 목록으로 파이프 출력",
      "pipeline": "troubleshooting search \"short read\" --format ndjson | jq -r '.path'",
      "commands": [
        "troubleshooting",
        "jq"
      ],
      "data_type": "path-list"
    },
    {
      "id": "upkeep-runbooks-pipe",
      "title": "운영 런북 목록을 표준 NDJSON 파이프로 조회",
      "pipeline": "upkeep runbooks --format ndjson | jq -r '.path'",
      "commands": [
        "upkeep",
        "jq"
      ],
      "data_type": "path-list"
    },
    {
      "id": "work-order-to-orchestrator",
      "title": "백로그 위상 정렬 태스크를 오케스트레이터 실행 계획으로 파이프 전달",
      "pipeline": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json | jq '.items'",
      "commands": [
        "work-order",
        "agent-orchestrator",
        "jq"
      ],
      "data_type": "task-list"
    }
  ],
  "pipe_matrix": [
    {
      "pipe_type": "audit-report",
      "producers": [
        "cli-audit",
        "cli-catalog",
        "cli-matrix",
        "docsync",
        "eng-standards",
        "refactoring-domain",
        "refactoring-mechanical",
        "req-lint",
        "source-header",
        "troubleshooting",
        "upkeep"
      ],
      "consumers": [
        "refactoring-mechanical"
      ]
    },
    {
      "pipe_type": "markdown-doc",
      "producers": [],
      "consumers": [
        "req-lint"
      ]
    },
    {
      "pipe_type": "path-list",
      "producers": [
        "build-diagrams",
        "central-docs",
        "ck",
        "eng-standards",
        "source-header",
        "troubleshooting",
        "upkeep"
      ],
      "consumers": [
        "build-diagrams",
        "cli-audit",
        "refactoring-domain",
        "refactoring-mechanical",
        "req-lint",
        "source-header"
      ]
    },
    {
      "pipe_type": "status-report",
      "producers": [
        "agent-orchestrator",
        "agile-hooks-install",
        "central-docs",
        "ck",
        "dev-toolchain",
        "dev-toolchain-uninstall",
        "docsync",
        "git-commit-tool",
        "krayctl",
        "refactoring-domain",
        "refactoring-mechanical",
        "upkeep"
      ],
      "consumers": []
    },
    {
      "pipe_type": "task-list",
      "producers": [
        "agent-orchestrator",
        "work-order"
      ],
      "consumers": [
        "agent-orchestrator"
      ]
    },
    {
      "pipe_type": "tool-list",
      "producers": [
        "cli-catalog",
        "dev-toolchain"
      ],
      "consumers": [
        "cli-audit",
        "cli-catalog"
      ]
    },
    {
      "pipe_type": "turn-snapshot",
      "producers": [
        "cli-matrix"
      ],
      "consumers": [
        "cli-matrix"
      ]
    }
  ],
  "commands": [
    {
      "cmd": "git",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "git",
      "language": "posix",
      "repo": "",
      "summary": "Xcode Command Line Tools 제공 분산 버전 관리 도구(/usr/bin/git)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "awk",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "POSIX 열 단위 패턴 매칭 및 텍스트 변환기(/usr/bin/awk)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "cat",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "파일 연결 및 표준 출력 스트리밍(/bin/cat)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "find",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "디렉터리 트리 파일·경로 탐색기(/usr/bin/find)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "grep",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "POSIX 정규식 줄 검색 필터(/usr/bin/grep)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "head",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "표준 입력 앞부분 N줄 추출(/usr/bin/head)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "sed",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "POSIX 스트림 편집기(/usr/bin/sed)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "sort",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "표준 입력 줄 결정론적 정렬기(/usr/bin/sort)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tail",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "표준 입력 끝부분 N줄 추출(/usr/bin/tail)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "uniq",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "인접 중복 줄 제거 및 빈도 집계(/usr/bin/uniq)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "wc",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "posix",
      "repo": "",
      "summary": "줄·단어·바이트 수 집계(/usr/bin/wc)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "cd",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "현재 작업 디렉터리 변경 셸 내장 명령",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "echo",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "표준 출력으로 문자열 출력 셸 내장 명령",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "export",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "하위 프로세스로 전달할 환경 변수 설정 셸 내장 명령",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "ls",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "디렉터리 항목 목록 조회(/bin/ls)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "printf",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "POSIX 서식 지정 문자열 출력 셸 내장 명령",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "pwd",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "현재 작업 디렉터리 절대 경로 출력 셸 내장 명령",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "read",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "표준 입력에서 한 줄을 변수로 읽는 셸 내장 명령",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "test",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "shell",
      "language": "posix",
      "repo": "",
      "summary": "파일·문자열·정수 조건식 평가 셸 내장 명령([)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "python3",
      "kind": "builtin",
      "origin": "os-builtin",
      "domain": "toolchain",
      "language": "posix",
      "repo": "",
      "summary": "시스템 및 asdf 제공 Python 3 인터프리터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "actionlint",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "ci",
      "language": "external",
      "repo": "",
      "summary": "GitHub Actions 워크플로 정적 린터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "docker-compose",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "container",
      "language": "external",
      "repo": "",
      "summary": "다중 컨테이너 구성 실행기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "k3d",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "container",
      "language": "external",
      "repo": "",
      "summary": "로컬 경량 Kubernetes(k3s) 클러스터 관리기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "podman",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "container",
      "language": "external",
      "repo": "",
      "summary": "데몬리스 OCI 컨테이너 엔진",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tldr",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "docs",
      "language": "external",
      "repo": "",
      "summary": "예시 중심 명령줄 요약 사전(tlrc)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "bat",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "editor",
      "language": "external",
      "repo": "",
      "summary": "구문 강조 파일 뷰어",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "nvim",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "editor",
      "language": "external",
      "repo": "",
      "summary": "Neovim 터미널 편집기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "vim",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "editor",
      "language": "external",
      "repo": "",
      "summary": "Vim 터미널 편집기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "backlog",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "factory",
      "language": "external",
      "repo": "",
      "summary": "Markdown 기반 로컬 백로그·태스크 관리 도구",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "gh",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "git",
      "language": "external",
      "repo": "",
      "summary": "GitHub 공식 명령줄 클라이언트",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tig",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "git",
      "language": "external",
      "repo": "",
      "summary": "터미널 Git 이력 탐색기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "infracost",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "iac",
      "language": "external",
      "repo": "",
      "summary": "Terraform 클라우드 비용 예측기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "kubeconform",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "iac",
      "language": "external",
      "repo": "",
      "summary": "Kubernetes 매니페스트 스키마 검증기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "terraform",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "iac",
      "language": "external",
      "repo": "",
      "summary": "선언적 인프라 프로비저닝 도구",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "terraform-docs",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "iac",
      "language": "external",
      "repo": "",
      "summary": "Terraform 모듈 문서 자동 생성기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tflint",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "iac",
      "language": "external",
      "repo": "",
      "summary": "Terraform 정적 린터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "ruff",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "lint",
      "language": "external",
      "repo": "",
      "summary": "Python 고속 정적 린터 및 포매터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "shellcheck",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "lint",
      "language": "external",
      "repo": "",
      "summary": "POSIX 셸·Bash 정적 분석기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "shfmt",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "lint",
      "language": "external",
      "repo": "",
      "summary": "셸 스크립트 포매터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "sqlfluff",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "lint",
      "language": "external",
      "repo": "",
      "summary": "SQL 방언 린터 및 포매터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "vulture",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "lint",
      "language": "external",
      "repo": "",
      "summary": "Python 미사용 데드코드 탐지기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tokei",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "metrics",
      "language": "external",
      "repo": "",
      "summary": "언어별 코드 줄 수 집계기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "btop",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "ops",
      "language": "external",
      "repo": "",
      "summary": "터미널 시스템 리소스 모니터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "jq",
      "kind": "oss",
      "origin": "os-builtin",
      "domain": "pipe",
      "language": "external",
      "repo": "",
      "summary": "macOS 기본 시스템(/usr/bin/jq) JSON 스트림 질의·변환 파이프 프로세서",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "rg",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "pipe",
      "language": "external",
      "repo": "",
      "summary": "초고속 정규식 코드 검색기(ripgrep)",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "yq",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "pipe",
      "language": "external",
      "repo": "",
      "summary": "YAML·JSON·XML 스트림 프로세서",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "checkov",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "security",
      "language": "external",
      "repo": "",
      "summary": "Infrastructure as Code 보안 정적 분석기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "conftest",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "security",
      "language": "external",
      "repo": "",
      "summary": "Open Policy Agent 기반 구조화 설정 정책 검사기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "gitleaks",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "security",
      "language": "external",
      "repo": "",
      "summary": "Git 스테이징·이력 비밀정보 유출 스캐너",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "trivy",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "security",
      "language": "external",
      "repo": "",
      "summary": "취약점·설정 오류·SBOM 스캐너",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "fzf",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "shell",
      "language": "external",
      "repo": "",
      "summary": "범용 명령줄 퍼지 필터",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "fzf-tmux",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "shell",
      "language": "external",
      "repo": "",
      "summary": "tmux 팝업 연동 퍼지 필터 래퍼",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tmux",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "shell",
      "language": "external",
      "repo": "",
      "summary": "터미널 멀티플렉서",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "tmuxinator",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "shell",
      "language": "external",
      "repo": "",
      "summary": "tmux 세션 레이아웃 관리기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "bats",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "testing",
      "language": "external",
      "repo": "",
      "summary": "POSIX/Bash 자동 테스트 프레임워크",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "hyperfine",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "testing",
      "language": "external",
      "repo": "",
      "summary": "명령줄 실행 시간 통계 벤치마커",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "k6",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "testing",
      "language": "external",
      "repo": "",
      "summary": "부하·성능 테스트 실행기",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "shellspec",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "testing",
      "language": "external",
      "repo": "",
      "summary": "POSIX 셸 BDD 테스트 프레임워크",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "asdf",
      "kind": "oss",
      "origin": "oss-bundle",
      "domain": "toolchain",
      "language": "external",
      "repo": "",
      "summary": "다중 언어 런타임 버전 매니저",
      "formats": [],
      "stdin_flag": null,
      "stdin_types": [],
      "stdout_types": [],
      "examples": []
    },
    {
      "cmd": "build-diagrams",
      "kind": "self",
      "origin": "github-repo",
      "domain": "docs",
      "language": "python",
      "repo": "coralstay-software-factory",
      "summary": "설계서용 라이트·다크 테마 적응형 Graphviz/Mermaid SVG 다이어그램 빌더",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "path-list"
      ],
      "stdout_types": [
        "path-list"
      ],
      "examples": [
        "build-diagrams --dry-run --json",
        "build-diagrams --dry-run --format ndjson | build-diagrams --from-stdin --dry-run --json"
      ]
    },
    {
      "cmd": "central-docs",
      "kind": "self",
      "origin": "github-repo",
      "domain": "docs",
      "language": "python",
      "repo": "dev-tools/central-docs-collector",
      "summary": "전 저장소 설계·결정·프롬프트 자산 다계층 민감정보 정화 중앙 수집·검색기",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "path-list",
        "status-report"
      ],
      "examples": [
        "central-docs -f decision --json",
        "central-docs -f decision --format ndjson | jq -r '.path'"
      ]
    },
    {
      "cmd": "agent-orchestrator",
      "kind": "self",
      "origin": "github-repo",
      "domain": "factory",
      "language": "java",
      "repo": "coralstay-software-factory/components/agent-orchestrator",
      "summary": "격리 git worktree 에이전트 프로세스 실행 및 작업 파이프 계획 수립기",
      "formats": [
        "text",
        "json"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "task-list"
      ],
      "stdout_types": [
        "task-list",
        "status-report"
      ],
      "examples": [
        "agent-orchestrator plan --json AO-1",
        "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json | jq ."
      ]
    },
    {
      "cmd": "agile-hooks-install",
      "kind": "self",
      "origin": "github-repo",
      "domain": "factory",
      "language": "posix-sh",
      "repo": "coralstay-software-factory/components/claude-code-agile-hooks",
      "summary": "애자일·테스트 주도 개발·계획 승인 런타임 훅 설치 및 상태 점검기",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "status-report"
      ],
      "examples": [
        "agile-hooks-install --doctor --json",
        "agile-hooks-install --doctor --format ndjson | jq ."
      ]
    },
    {
      "cmd": "git-commit-tool",
      "kind": "self",
      "origin": "github-repo",
      "domain": "factory",
      "language": "posix-sh",
      "repo": "coralstay-software-factory/components/coding-agent-git-commit-tool",
      "summary": "Git prepare-commit-msg 태스크·에이전트 프로비넌스 트레일러 훅 설치 및 상태 점검기",
      "formats": [
        "text",
        "json"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "status-report"
      ],
      "examples": [
        "git-commit-tool status --json cli-showcase",
        "git-commit-tool install --dry-run --json cli-showcase | jq '.summary'"
      ]
    },
    {
      "cmd": "work-order",
      "kind": "self",
      "origin": "github-repo",
      "domain": "factory",
      "language": "python",
      "repo": "coralstay-software-factory/components/claude-code-agile-hooks",
      "summary": "Backlog.md 태스크 의존 그래프 위상 정렬 작업 순서 산출기",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "task-list"
      ],
      "examples": [
        "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks",
        "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json"
      ]
    },
    {
      "cmd": "cli-audit",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/engineering-baselines",
      "summary": "POSIX·GNU·NO_COLOR·파이프 JSON 스키마·도움말 규격 블랙박스 계약 감사기",
      "formats": [
        "text",
        "json"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "tool-list",
        "path-list"
      ],
      "stdout_types": [
        "audit-report"
      ],
      "examples": [
        "cli-audit --catalog --help-contract --strict",
        "cli-catalog list --kind self --json | cli-audit --from-stdin --strict --json"
      ]
    },
    {
      "cmd": "cli-catalog",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/engineering-baselines",
      "summary": "~/githubs/bin 명령줄 도구 단일 정본 카탈로그·빌트인/자체 구분·파이프 조합·JSON 스키마 조회기",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "tool-list"
      ],
      "stdout_types": [
        "tool-list",
        "audit-report"
      ],
      "examples": [
        "cli-catalog list --kind self",
        "cli-catalog list --kind builtin",
        "cli-catalog list --kind self --json | cli-audit --from-stdin --strict"
      ]
    },
    {
      "cmd": "cli-matrix",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/engineering-baselines",
      "summary": "에이전트 매 턴 명령어 실행 매트릭스·스냅샷(NDJSON) 기록·실험 루브릭 자동 채점기",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "turn-snapshot"
      ],
      "stdout_types": [
        "turn-snapshot",
        "audit-report"
      ],
      "examples": [
        "cli-matrix capture --source transcript.jsonl --experiment EXP-2 --arm cli-only --out run.ndjson --json",
        "cli-matrix capture --record-cmd \"cli-catalog list --kind self --json | jq .\" --format ndjson | cli-matrix rubric --from-stdin --strict --json"
      ]
    },
    {
      "cmd": "docsync",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "docsync",
      "summary": "외부 의존성 없는 오프라인 결정론적 프로젝트 유형별 문서 매트릭스·README 5단 포맷 검증·스캐폴딩·구조화 원시 사실 원장·SVG 배지 엔진",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "audit-report",
        "status-report"
      ],
      "examples": [
        "docsync status . --json",
        "docsync scaffold . --json",
        "docsync check . --strict --json",
        "docsync hub . --workspace-root .. --check --json"
      ]
    },
    {
      "cmd": "eng-standards",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/engineering-standards",
      "summary": "SWEBOK·PMBOK·ISO 29119·ISTQB·IEEE 1012·OWASP ASVS 표준 문서·템플릿 조회·검색·검증기",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "path-list",
        "audit-report"
      ],
      "examples": [
        "eng-standards list --json",
        "eng-standards search \"ISO 29119\" --format ndjson | jq -r '.path'"
      ]
    },
    {
      "cmd": "refactoring-domain",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/refactoring-domain",
      "summary": "반례 주도 이중 진화 루프 기반 도메인 로직 리팩토링(Domain Refactoring) 보편 검증 명령줄 인터페이스",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "path-list"
      ],
      "stdout_types": [
        "audit-report",
        "status-report"
      ],
      "examples": [
        "refactoring-domain probe /path/to/repo --json",
        "refactoring-domain evolve /path/to/corpus --strict --json"
      ]
    },
    {
      "cmd": "refactoring-mechanical",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/refactoring-mechanical",
      "summary": "기계적 리팩토링(Mechanical Refactoring) 전용 13개 언어·8개 프레임워크·PostgreSQL 단일 고정 순서 강제 전략 선택·검증기 (도메인 리팩토링 제외)",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "path-list",
        "audit-report"
      ],
      "stdout_types": [
        "audit-report",
        "status-report"
      ],
      "examples": [
        "refactoring-mechanical preflight /path/to/repo --run-baseline --json",
        "refactoring-mechanical scan /path/to/repo --stateless --json | refactoring-mechanical select --from-stdin --stateless --json"
      ]
    },
    {
      "cmd": "req-lint",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/requirements-engineering",
      "summary": "ISO/IEC/IEEE 29148 · RFC 2119 · EARS 요구사항 명세 및 추적성 매트릭스 린터",
      "formats": [
        "text",
        "json"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "path-list",
        "markdown-doc"
      ],
      "stdout_types": [
        "audit-report"
      ],
      "examples": [
        "req-lint stats --json dev-tools/requirements-engineering/templates/srs-ears-template.md",
        "source-header status --format ndjson dev-tools/requirements-engineering/templates/srs-ears-template.md | req-lint check --from-stdin --strict --json"
      ]
    },
    {
      "cmd": "source-header",
      "kind": "self",
      "origin": "github-repo",
      "domain": "governance",
      "language": "python",
      "repo": "dev-tools/source-header",
      "summary": "23종 확장자 YAML 머리말 및 [왜·동작·확인·한계] 4절 주석 린터",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": "--from-stdin",
      "stdin_types": [
        "path-list"
      ],
      "stdout_types": [
        "path-list",
        "audit-report"
      ],
      "examples": [
        "source-header lint --strict --json dev-tools/source-header",
        "eng-standards list --format ndjson | source-header lint --from-stdin --json"
      ]
    },
    {
      "cmd": "troubleshooting",
      "kind": "self",
      "origin": "github-repo",
      "domain": "ops",
      "language": "python",
      "repo": "troubleshooting",
      "summary": "근본 원인 분석 기록(troubleshooting-N.md 및 재현 디렉터리) 조회·검색·검증·생성 도구",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "path-list",
        "audit-report"
      ],
      "examples": [
        "troubleshooting list --json",
        "troubleshooting search \"short read\" --format ndjson | jq -r '.path'"
      ]
    },
    {
      "cmd": "upkeep",
      "kind": "self",
      "origin": "github-repo",
      "domain": "ops",
      "language": "python",
      "repo": "upkeep",
      "summary": "~/githubs 운영 런북·스크립트 목록·에이전트 규칙 동기화 읽기 전용 점검 도구",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "path-list",
        "status-report",
        "audit-report"
      ],
      "examples": [
        "upkeep status --json",
        "upkeep runbooks --format ndjson | jq -r '.path'"
      ]
    },
    {
      "cmd": "ck",
      "kind": "self",
      "origin": "github-repo",
      "domain": "session",
      "language": "python",
      "repo": "session-checkpoints",
      "summary": "전 저장소 에이전트 세션 체크포인트 조회·재개·저장 도구",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "path-list",
        "status-report"
      ],
      "examples": [
        "ck query --json",
        "ck query --format ndjson | jq -r '.path'"
      ]
    },
    {
      "cmd": "dev-toolchain",
      "kind": "self",
      "origin": "github-repo",
      "domain": "toolchain",
      "language": "posix-sh",
      "repo": "dev-tools/dev-toolchain",
      "summary": "언어 런타임(asdf)·@oss 번들·워크스페이스 심볼릭 링크·담당·다중 런타임 매니저",
      "formats": [
        "text",
        "json"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "tool-list",
        "status-report"
      ],
      "examples": [
        "dev-toolchain runtime matrix --json",
        "dev-toolchain workspace tools status --json | jq '.summary'"
      ]
    },
    {
      "cmd": "dev-toolchain-uninstall",
      "kind": "self",
      "origin": "github-repo",
      "domain": "toolchain",
      "language": "posix-sh",
      "repo": "dev-tools/dev-toolchain",
      "summary": "dev-toolchain 관리 심볼릭 링크 및 런타임 정리 도구",
      "formats": [
        "text",
        "json"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "status-report"
      ],
      "examples": [
        "dev-toolchain-uninstall --dry-run --yes --json",
        "dev-toolchain-uninstall --dry-run --yes --json | jq '.summary'"
      ]
    },
    {
      "cmd": "krayctl",
      "kind": "self",
      "origin": "github-repo",
      "domain": "tracing",
      "language": "python",
      "repo": "dev-tools/ebpf-wire-to-code-tracer",
      "summary": "커널 eBPF L2 XDP~L7 Uprobe 나노초 지연 및 프로토콜 추적 컨트롤러",
      "formats": [
        "text",
        "json",
        "ndjson"
      ],
      "stdin_flag": null,
      "stdin_types": [
        "none"
      ],
      "stdout_types": [
        "status-report"
      ],
      "examples": [
        "krayctl proto list --json",
        "krayctl proto list --format ndjson | jq ."
      ]
    }
  ]
};
