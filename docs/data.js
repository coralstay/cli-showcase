"use strict";
window.CLI_SHOWCASE_DATA = {
  "schema_version": 1,
  "catalog_version": "1.1.0",
  "counts": {
    "self": 17,
    "oss": 39,
    "builtin": 20,
    "total": 76,
    "scenarios": 6,
    "audit_rules": 9
  },
  "scenarios": [
    {
      "id": "01-catalog-audit",
      "order": 1,
      "title": "단일 정본 도구 자가 탐색 및 9대 계약 전수 감사",
      "ai_capability": "인공지능 에이전트가 기억에 의존하지 않고 사용 가능한 도구를 조회한 뒤, 모든 자체 도구의 도움말·스키마·파이프 끊김 안전성을 블랙박스로 자동 검증합니다.",
      "command": "cli-catalog list --kind self --json | jq -r '.items[:5][].cmd' | cli-audit --from-stdin --jobs 4 --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'",
      "full_audit_command": "cli-audit --catalog --help-contract --strict --json",
      "tools": [
        "cli-catalog",
        "jq",
        "cli-audit"
      ],
      "pipe_types": [
        "tool-list",
        "audit-report"
      ],
      "gif_path": "assets/gifs/01-catalog-audit.gif",
      "tape_path": "tapes/01-catalog-audit.tape",
      "sample_output": "{\n  \"tool\": \"cli-audit\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"targets\": 5,\n    \"pass\": 35,\n    \"warn\": 0,\n    \"fail\": 0,\n    \"skip\": 0\n  }\n}"
    },
    {
      "id": "02-work-order-plan",
      "order": 2,
      "title": "백로그 의존 그래프 위상 정렬 → 에이전트 실행 계획 자동 조립",
      "ai_capability": "열린 태스크의 선행 의존 관계를 위상 정렬한 뒤, 표준 파이프로 Java 25 오케스트레이터에 넘겨 병렬·순차 실행 계획을 즉시 산출합니다.",
      "command": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json | jq '{tool, command, verdict, summary, items: .items[:4]}'",
      "full_audit_command": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json",
      "tools": [
        "work-order",
        "agent-orchestrator",
        "jq"
      ],
      "pipe_types": [
        "task-list",
        "status-report"
      ],
      "gif_path": "assets/gifs/02-work-order-plan.gif",
      "tape_path": "tapes/02-work-order-plan.tape",
      "sample_output": "{\n  \"tool\": \"agent-orchestrator\",\n  \"command\": \"plan\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"tasks\": 9,\n    \"source\": \"stdin\"\n  },\n  \"items\": [\n    {\n      \"id\": \"TASK-64\",\n      \"command\": \"run TASK-64\"\n    },\n    {\n      \"id\": \"TASK-65\",\n      \"command\": \"run TASK-65\"\n    },\n    {\n      \"id\": \"TASK-67\",\n      \"command\": \"run TASK-67\"\n    },\n    {\n      \"id\": \"TASK-68\",\n      \"command\": \"run TASK-68\"\n    }\n  ]\n}"
    },
    {
      "id": "03-header-req-lint",
      "order": 3,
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
        "path-list",
        "audit-report"
      ],
      "gif_path": "assets/gifs/03-header-req-lint.gif",
      "tape_path": "tapes/03-header-req-lint.tape",
      "sample_output": "{\n  \"tool\": \"req-lint\",\n  \"command\": \"check\",\n  \"verdict\": \"PASS\",\n  \"total\": 14,\n  \"errors\": 0,\n  \"warnings\": 0\n}"
    },
    {
      "id": "04-standards-lint",
      "order": 4,
      "title": "공학 표준 문서 탐색 → 4절 머리말 규격 자동 검증",
      "ai_capability": "PMBOK 8판·SWEBOK V4·ISO 29119·OWASP ASVS 기준 문서를 조회해 바로 소스 헤더 린터로 연결하고, 문서 메타데이터와 라이선스 정합성을 확인합니다.",
      "command": "eng-standards list --format ndjson | source-header lint --from-stdin --json | jq '{tool, command, verdict, summary}'",
      "full_audit_command": "eng-standards verify --strict --json",
      "tools": [
        "eng-standards",
        "source-header",
        "jq"
      ],
      "pipe_types": [
        "path-list",
        "audit-report"
      ],
      "gif_path": "assets/gifs/04-standards-lint.gif",
      "tape_path": "tapes/04-standards-lint.tape",
      "sample_output": "{\n  \"tool\": \"source-header\",\n  \"command\": \"lint\",\n  \"verdict\": \"PASS\",\n  \"summary\": {\n    \"total\": 0,\n    \"errors\": 0,\n    \"warnings\": 0\n  }\n}"
    },
    {
      "id": "05-ops-rca-upkeep",
      "order": 5,
      "title": "근본 원인 분석 기록 검색 및 운영 런북·규칙 동기화 점검",
      "ai_capability": "과거 장애 재현 기록을 줄바꿈 구분 JSON으로 검색하고, 워크스페이스 운영 런북·규칙 동기화·민감 디렉토리 격리 여부를 1초 안에 점검합니다.",
      "command": "troubleshooting search 'short read' --format ndjson | jq '{tool, id, title, match_count, sample_line}'",
      "full_audit_command": "upkeep status --json",
      "tools": [
        "troubleshooting",
        "upkeep",
        "jq"
      ],
      "pipe_types": [
        "path-list",
        "status-report"
      ],
      "gif_path": "assets/gifs/05-ops-rca-upkeep.gif",
      "tape_path": "tapes/05-ops-rca-upkeep.tape",
      "sample_output": "{\n  \"tool\": \"troubleshooting\",\n  \"id\": \"troubleshooting-1\",\n  \"title\": \"Secretive SSH agent: short read drops sign requests (\\\"communication with agent failed\\\")\",\n  \"match_count\": 1,\n  \"sample_line\": 1\n}"
    },
    {
      "id": "06-checkpoint-kray",
      "order": 6,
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
        "path-list",
        "status-report"
      ],
      "gif_path": "assets/gifs/06-checkpoint-kray.gif",
      "tape_path": "tapes/06-checkpoint-kray.tape",
      "sample_output": "{\n  \"tool\": \"krayctl\",\n  \"command\": \"proto.list\",\n  \"verdict\": \"PASS\",\n  \"total\": 22,\n  \"sample\": [\n    {\n      \"id\": \"http1\",\n      \"name\": \"HTTP/1.1\",\n      \"osi\": \"L7 (Application)\"\n    },\n    {\n      \"id\": \"http2\",\n      \"name\": \"HTTP/2 & gRPC\",\n      \"osi\": \"L7 (Application)\"\n    },\n    {\n      \"id\": \"tls\",\n      \"name\": \"HTTPS / TLS Record Layer\",\n      \"osi\": \"L6/L7 (Presentation/Session)\"\n    },\n    {\n      \"id\": \"websocket\",\n      \"name\": \"WebSocket\",\n      \"osi\": \"L7 (Application)\"\n    }\n  ]\n}"
    }
  ],
  "pipe_recipes": [
    {
      "id": "catalog-full-schema-audit",
      "title": "단일 정본 카탈로그 기반 CLI-01~CLI-08 일괄 스키마·도움말 검증",
      "pipeline": "cli-audit --catalog --help-contract --strict --json | jq '.summary'",
      "commands": [
        "cli-audit",
        "jq"
      ],
      "data_type": "audit-report"
    },
    {
      "id": "catalog-to-audit",
      "title": "자체 제작 명령줄 도구 17종 전수 블랙박스 계약 감사",
      "pipeline": "cli-catalog list --kind self --json | cli-audit --from-stdin --strict --json",
      "commands": [
        "cli-catalog",
        "cli-audit"
      ],
      "data_type": "tool-list"
    },
    {
      "id": "source-header-to-req-lint",
      "title": "문서 헤더 상태 목록을 요구사항 린터로 파이프 전달",
      "pipeline": "source-header status --format ndjson dev-tools/requirements-engineering/templates | req-lint check --from-stdin --strict --json",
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
        "eng-standards",
        "req-lint",
        "source-header",
        "troubleshooting",
        "upkeep"
      ],
      "consumers": []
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
        "git-commit-tool",
        "krayctl",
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
      "summary": "macOS 기본(/usr/bin/jq) JSON 스트림 질의·변환 파이프 프로세서",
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
        "central-docs --launchd-status --json",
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
        "git-commit-tool status --json .",
        "git-commit-tool install --dry-run --json . | jq '.summary'"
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
        "work-order --dry-run --json .",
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
        "source-header status --format ndjson . | req-lint check --from-stdin --strict --json"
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
        "source-header lint --strict --json .",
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
        "dev-toolchain workspace tools status --json | cli-audit --from-stdin --strict"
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
