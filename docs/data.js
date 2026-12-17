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
    "audit_rules": 9,
    "dp_total": 7249,
    "dp_self_anchored": 6189,
    "dp_self_light": 4673,
    "dp_self_heavy": 1516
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
  "dp": {
    "vertex_count": 78,
    "edge_count": 734,
    "total_all": 7249,
    "total_light": 5112,
    "total_heavy": 2137,
    "total_self_anchored": 6189,
    "total_self_anchored_light": 4673,
    "total_self_anchored_heavy": 1516,
    "by_mask": {
      "self": 17,
      "self+oss": 750,
      "self+builtin": 2379,
      "self+oss+builtin": 3043,
      "oss": 216,
      "builtin": 176,
      "oss+builtin": 668
    },
    "light_by_mask": {
      "self": 15,
      "self+oss": 449,
      "self+builtin": 2028,
      "self+oss+builtin": 2181,
      "oss": 22,
      "builtin": 176,
      "oss+builtin": 241
    },
    "heavy_by_mask": {
      "self": 2,
      "self+oss": 301,
      "self+builtin": 351,
      "self+oss+builtin": 862,
      "oss": 194,
      "builtin": 0,
      "oss+builtin": 427
    },
    "by_length_and_mask": {
      "2": {
        "self": 16,
        "self+oss": 127,
        "self+builtin": 177,
        "self+oss+builtin": 0,
        "oss": 62,
        "builtin": 66,
        "oss+builtin": 105
      },
      "3": {
        "self": 1,
        "self+oss": 297,
        "self+builtin": 788,
        "self+oss+builtin": 510,
        "oss": 88,
        "builtin": 110,
        "oss+builtin": 354
      },
      "4": {
        "self": 0,
        "self+oss": 326,
        "self+builtin": 1414,
        "self+oss+builtin": 2533,
        "oss": 66,
        "builtin": 0,
        "oss+builtin": 209
      }
    },
    "self_only_paths": [
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "central-docs",
          "req-lint"
        ],
        "pipeline": "central-docs --find '<keyword>' --json | req-lint check --from-stdin --strict --json",
        "description": "중앙 문서 아카이브 키워드 검색 -> ISO/IEC/IEEE 29148 EARS 요구사항 린트"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "central-docs",
          "source-header"
        ],
        "pipeline": "central-docs --find '<keyword>' --json | source-header lint --from-stdin --json",
        "description": "중앙 문서 아카이브 키워드 검색 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "cli-catalog",
          "cli-audit"
        ],
        "pipeline": "cli-catalog list --kind self --json | cli-audit --from-stdin --help-contract --broken-pipe --strict --json",
        "description": "자체 제작 도구 카탈로그 조회 -> CLI-01~CLI-09 블랙박스 계약 감사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "dev-toolchain",
          "cli-audit"
        ],
        "pipeline": "dev-toolchain tools status --json | cli-audit --from-stdin --help-contract --broken-pipe --strict --json",
        "description": "bin 심볼릭 링크 도구 상태 조회 -> CLI-01~CLI-09 블랙박스 계약 감사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "dev-toolchain",
          "cli-catalog"
        ],
        "pipeline": "dev-toolchain tools status --json | cli-catalog show --from-stdin --json",
        "description": "bin 심볼릭 링크 도구 상태 조회 -> 명령별 규격·파이프 메타데이터 보강"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "eng-standards",
          "req-lint"
        ],
        "pipeline": "eng-standards list --format ndjson | req-lint check --from-stdin --strict --json",
        "description": "공학 표준 문서 목록 조회 -> ISO/IEC/IEEE 29148 EARS 요구사항 린트"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "eng-standards",
          "source-header"
        ],
        "pipeline": "eng-standards list --format ndjson | source-header lint --from-stdin --json",
        "description": "공학 표준 문서 목록 조회 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "source-header",
          "req-lint"
        ],
        "pipeline": "source-header status --format ndjson <docs-dir> | req-lint check --from-stdin --strict --json",
        "description": "문서 파일 머리말 상태 스트리밍 -> ISO/IEC/IEEE 29148 EARS 요구사항 린트"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "troubleshooting",
          "req-lint"
        ],
        "pipeline": "troubleshooting search '<query>' --format ndjson | req-lint check --from-stdin --strict --json",
        "description": "근본 원인 분석 기록 검색 -> ISO/IEC/IEEE 29148 EARS 요구사항 린트"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "troubleshooting",
          "source-header"
        ],
        "pipeline": "troubleshooting search '<query>' --format ndjson | source-header lint --from-stdin --json",
        "description": "근본 원인 분석 기록 검색 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "req-lint"
        ],
        "pipeline": "upkeep runbooks --format ndjson | req-lint check --from-stdin --strict --json",
        "description": "운영 런북 목록 조회 -> ISO/IEC/IEEE 29148 EARS 요구사항 린트"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "source-header"
        ],
        "pipeline": "upkeep runbooks --format ndjson | source-header lint --from-stdin --json",
        "description": "운영 런북 목록 조회 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "upkeep",
          "source-header"
        ],
        "pipeline": "upkeep scripts --format ndjson | source-header lint --from-stdin --json",
        "description": "운영 스크립트 목록 조회 -> YAML 머리말 및 4절 주석 규격 검사"
      },
      {
        "length": 2,
        "heavy": false,
        "commands": [
          "work-order",
          "agent-orchestrator"
        ],
        "pipeline": "work-order --dry-run --json <repo> | agent-orchestrator plan --from-stdin --json",
        "description": "백로그 의존 그래프 위상 정렬 -> Java 25 오케스트레이터 실행 계획 산출"
      },
      {
        "length": 3,
        "heavy": false,
        "commands": [
          "dev-toolchain",
          "cli-catalog",
          "cli-audit"
        ],
        "pipeline": "dev-toolchain tools status --json | cli-catalog show --from-stdin --json | cli-audit --from-stdin --help-contract --broken-pipe --strict --json",
        "description": "bin 심볼릭 링크 도구 상태 조회 -> 명령별 규격·파이프 메타데이터 보강 -> CLI-01~CLI-09 블랙박스 계약 감사"
      },
      {
        "length": 2,
        "heavy": true,
        "commands": [
          "central-docs",
          "req-lint"
        ],
        "pipeline": "central-docs --json | req-lint check --from-stdin --strict --json",
        "description": "전 워크스페이스 문서·프롬프트 일괄 수집 -> ISO/IEC/IEEE 29148 EARS 요구사항 린트"
      },
      {
        "length": 2,
        "heavy": true,
        "commands": [
          "central-docs",
          "source-header"
        ],
        "pipeline": "central-docs --json | source-header lint --from-stdin --json",
        "description": "전 워크스페이스 문서·프롬프트 일괄 수집 -> YAML 머리말 및 4절 주석 규격 검사"
      }
    ],
    "heavy_examples": [
      {
        "id": "heavy-01-worktree-build-run",
        "category": "빌드 · 격리 실행",
        "tier_combo": "self+oss+builtin",
        "title": "백로그 위상 정렬 → Java 25 격리 워크트리 에이전트 실행 (`agent-orchestrator run`)",
        "why_heavy": "격리 git worktree 생성, Java 25 런타임 기동, AI 세션 스폰 및 태스크당 $1 비용 상한 가드가 동작하는 쓰기 작업입니다.",
        "command": "work-order --dry-run --json <repo> | jq -r '.items[0].id' | xargs -I{} agent-orchestrator run {}",
        "safety_guard": "실행 전 `agent-orchestrator plan --from-stdin --json`으로 순서 검증, 비용 상한 `$1`·타임아웃 30분 하드 게이트 적용"
      },
      {
        "id": "heavy-02-diagram-svg-render",
        "category": "빌드 · 그래픽 렌더링",
        "tier_combo": "self+builtin",
        "title": "변경된 다이어그램 원본 탐색 → Graphviz/Mermaid SVG 실제 렌더링 빌드",
        "why_heavy": "외부 Graphviz `dot`·헤드리스 브라우저(`mermaid-cli`)를 호출해 디스크의 `.svg` 아티팩트를 갱신합니다.",
        "command": "find coralstay-software-factory/design -name '*.dot' | sort -u | build-diagrams --from-stdin --json | jq '{verdict, summary}'",
        "safety_guard": "`--dry-run --json`으로 대상 파일과 예정 산출물을 먼저 미리보기 후 실제 렌더링 수행"
      },
      {
        "id": "heavy-03-central-docs-collect",
        "category": "대용량 수집 · 민감정보 정화",
        "tier_combo": "self+oss",
        "title": "전 워크스페이스 문서·프롬프트 일괄 수집 → 요구사항·헤더 연쇄 감사",
        "why_heavy": "31개 저장소와 글로벌 AI 세션 기록을 전부 스캔해 정화·인덱싱하므로 실행 시간과 디스크 쓰기 비용이 큽니다.",
        "command": "central-docs --json | jq -r '.items[].path' | source-header lint --from-stdin --json | jq '{verdict, summary}'",
        "safety_guard": "사전 자가 테스트 실패 시 수집 중단, 배타 파일 잠금(flock) 및 원자적 스냅샷 교체 적용"
      },
      {
        "id": "heavy-04-security-opa-gate",
        "category": "보안 스캔 · 정책 게이트",
        "tier_combo": "self+oss+builtin",
        "title": "취약점·비밀정보 스캔(`trivy` / `gitleaks`) → OPA 정책(`conftest`) → 파이썬 릴리스 차단",
        "why_heavy": "전체 Git 이력 및 패키지 취약점 DB를 전수 스캔하므로 네트워크·디스크 I/O가 큽니다.",
        "command": "trivy fs --format json . | conftest test - --output json | jq '{failures: length}'",
        "safety_guard": "읽기 전용 스캔이나 결과를 종료 코드 `1` 릴리스 차단 게이트로 연결해 비밀·CVE 유출 차단"
      },
      {
        "id": "heavy-05-iac-cost-policy",
        "category": "인프라 빌드 · 비용 예측",
        "tier_combo": "oss+builtin",
        "title": "Terraform 실행 계획 추출 → OPA 보안 정책 검증 및 클라우드 월간 비용 한도 검사",
        "why_heavy": "클라우드 프로바이더 플러그인 초기화·상태 비교 및 외부 가격 API 조회가 수반됩니다.",
        "command": "terraform show -json tfplan | conftest test - --output json | jq '.'",
        "safety_guard": "월 $30 비용 상한 초과 또는 보안 정책 위반 시 `terraform apply` 진입 전 자동 차단"
      },
      {
        "id": "heavy-06-ebpf-live-trace",
        "category": "실커널 eBPF 추적",
        "tier_combo": "self+oss+builtin",
        "title": "실커널 eBPF 네트워크·함수 실시간 추적(`krayctl`) → 줄바꿈 구분 JSON 스트리밍 필터",
        "why_heavy": "Linux 커널 BPF 프로브 부착(VM 권한)과 연속 스트림 출력이 발생하며 종료 시까지 무한 실행됩니다.",
        "command": "krayctl trace --format ndjson | grep -E 'HTTP|TLS' | head -n 50 | jq '{proto, latency_ms}'",
        "safety_guard": "건별 `flush=True` 스트리밍 + `head -n 50`으로 컨텍스트 예산 제한 시 `SIGPIPE(141)`로 즉시 회수"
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
          "id": "s0:cli-catalog",
          "cmd": "cli-catalog",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "exec-tool-list",
            "json-envelope",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-catalog list --kind self --json",
          "role_ko": "자체 제작 도구 카탈로그 조회"
        },
        {
          "id": "s0:dev-toolchain-tools",
          "cmd": "dev-toolchain",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "exec-tool-list",
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "dev-toolchain tools status --json",
          "role_ko": "bin 심볼릭 링크 도구 상태 조회"
        },
        {
          "id": "s0:dev-toolchain-ws",
          "cmd": "dev-toolchain",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "repo-path-list",
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "dev-toolchain workspace status --json",
          "role_ko": "워크스페이스 저장소 배치·담당 조회"
        },
        {
          "id": "s0:work-order",
          "cmd": "work-order",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "task-list",
            "json-envelope",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "work-order --dry-run --json <repo>",
          "role_ko": "백로그 의존 그래프 위상 정렬"
        },
        {
          "id": "s0:source-header-md",
          "cmd": "source-header",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "ndjson-stream",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header status --format ndjson <docs-dir>",
          "role_ko": "문서 파일 머리말 상태 스트리밍"
        },
        {
          "id": "s0:source-header-src",
          "cmd": "source-header",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "source-path-list",
            "ndjson-stream",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header status --format ndjson <src-dir>",
          "role_ko": "소스 파일 머리말 상태 스트리밍"
        },
        {
          "id": "s0:eng-standards",
          "cmd": "eng-standards",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "audit-report",
            "ndjson-stream",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "eng-standards list --format ndjson",
          "role_ko": "공학 표준 문서 목록 조회"
        },
        {
          "id": "s0:troubleshooting",
          "cmd": "troubleshooting",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "audit-report",
            "ndjson-stream",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "troubleshooting search '<query>' --format ndjson",
          "role_ko": "근본 원인 분석 기록 검색"
        },
        {
          "id": "s0:upkeep-runbooks",
          "cmd": "upkeep",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "ndjson-stream",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "upkeep runbooks --format ndjson",
          "role_ko": "운영 런북 목록 조회"
        },
        {
          "id": "s0:upkeep-scripts",
          "cmd": "upkeep",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "source-path-list",
            "ndjson-stream",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "upkeep scripts --format ndjson",
          "role_ko": "운영 스크립트 목록 조회"
        },
        {
          "id": "s0:upkeep-status",
          "cmd": "upkeep",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "status-report",
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "upkeep status --json",
          "role_ko": "운영 규칙 동기화·보안 점검"
        },
        {
          "id": "s0:ck",
          "cmd": "ck",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "repo-path-list",
            "status-report",
            "json-envelope",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "ck ls --json",
          "role_ko": "전 저장소 세션 체크포인트 조회"
        },
        {
          "id": "s0:central-docs-find",
          "cmd": "central-docs",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "central-docs --find '<keyword>' --json",
          "role_ko": "중앙 문서 아카이브 키워드 검색"
        },
        {
          "id": "s0:central-docs-collect",
          "cmd": "central-docs",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "status-report",
            "json-envelope"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "central-docs --json",
          "role_ko": "전 워크스페이스 문서·프롬프트 일괄 수집"
        },
        {
          "id": "s0:krayctl-proto",
          "cmd": "krayctl",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "krayctl proto list --json",
          "role_ko": "eBPF 22종 프로토콜 분석기 목록 조회"
        },
        {
          "id": "s0:krayctl-trace",
          "cmd": "krayctl",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ndjson-stream",
            "status-report"
          ],
          "heavy": true,
          "weight_category": "kernel",
          "snippet": "krayctl trace --format ndjson",
          "role_ko": "실커널 eBPF 패킷·함수 실시간 추적"
        },
        {
          "id": "s0:git-commit-tool",
          "cmd": "git-commit-tool",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "git-commit-tool status --json <repo>",
          "role_ko": "커밋 훅 설치 상태 점검"
        },
        {
          "id": "s0:agile-hooks-install",
          "cmd": "agile-hooks-install",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "agile-hooks-install status --json",
          "role_ko": "애자일·TDD 훅 설치 상태 점검"
        },
        {
          "id": "s0:dev-toolchain-uninstall",
          "cmd": "dev-toolchain-uninstall",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "status-report",
            "json-envelope"
          ],
          "heavy": true,
          "weight_category": "write",
          "snippet": "dev-toolchain-uninstall --dry-run --yes --json",
          "role_ko": "런타임 제거 시뮬레이션 미리보기"
        },
        {
          "id": "s0:build-diagrams-dry",
          "cmd": "build-diagrams",
          "kind": "self",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "diagram-path-list",
            "json-envelope",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "build-diagrams --dry-run --format ndjson",
          "role_ko": "다이어그램 빌드 대상 미리보기"
        },
        {
          "id": "s0:rg-md",
          "cmd": "rg",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "rg -l --glob '*.md' '<pattern>' <dir>",
          "role_ko": "정규식 일치 마크다운 경로 초고속 검색"
        },
        {
          "id": "s0:rg-src",
          "cmd": "rg",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "source-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "rg -l --glob '*.py' '<pattern>' <dir>",
          "role_ko": "정규식 일치 소스 경로 초고속 검색"
        },
        {
          "id": "s0:backlog",
          "cmd": "backlog",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "task-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "backlog task list --plain",
          "role_ko": "백로그 태스크 목록 조회"
        },
        {
          "id": "s0:tokei",
          "cmd": "tokei",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "status-report"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "tokei --output json <dir>",
          "role_ko": "언어별 코드 줄 수 JSON 집계"
        },
        {
          "id": "s0:gh",
          "cmd": "gh",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "text-lines"
          ],
          "heavy": true,
          "weight_category": "network",
          "snippet": "gh repo list --json name,url",
          "role_ko": "GitHub 원격 저장소·PR 목록 조회"
        },
        {
          "id": "s0:trivy",
          "cmd": "trivy",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "audit-report"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "trivy fs --format json <dir>",
          "role_ko": "취약점·설정 오류·SBOM 보안 스캔"
        },
        {
          "id": "s0:gitleaks",
          "cmd": "gitleaks",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "audit-report"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "gitleaks detect --report-format json --report-path -",
          "role_ko": "Git 이력 비밀정보 유출 스캔"
        },
        {
          "id": "s0:checkov",
          "cmd": "checkov",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "audit-report"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "checkov -d <dir> -o json",
          "role_ko": "인프라 코드(IaC) 보안 정적 분석"
        },
        {
          "id": "s0:terraform-plan",
          "cmd": "terraform",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "status-report"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "terraform show -json tfplan",
          "role_ko": "Terraform 실행 계획 JSON 추출"
        },
        {
          "id": "s0:infracost",
          "cmd": "infracost",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "status-report"
          ],
          "heavy": true,
          "weight_category": "network",
          "snippet": "infracost breakdown --path <dir> --format json",
          "role_ko": "클라우드 비용 예측 JSON 산출"
        },
        {
          "id": "s0:hyperfine",
          "cmd": "hyperfine",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "status-report"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "hyperfine --export-json - '<cmd>'",
          "role_ko": "명령줄 실행 시간 통계 벤치마크"
        },
        {
          "id": "s0:k6",
          "cmd": "k6",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "ndjson-stream",
            "status-report"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "k6 run --out json=- script.js",
          "role_ko": "부하 테스트 지표 스트리밍"
        },
        {
          "id": "s0:tflint",
          "cmd": "tflint",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "audit-report"
          ],
          "heavy": true,
          "weight_category": "scan",
          "snippet": "tflint --format json",
          "role_ko": "Terraform 정적 린트"
        },
        {
          "id": "s0:terraform-docs",
          "cmd": "terraform-docs",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-doc",
            "text-lines"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "terraform-docs markdown <dir>",
          "role_ko": "Terraform 모듈 마크다운 생성"
        },
        {
          "id": "s0:podman",
          "cmd": "podman",
          "kind": "oss",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "json-envelope",
            "status-report"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "podman ps --format json",
          "role_ko": "OCI 컨테이너 런타임 상태 조회"
        },
        {
          "id": "s0:find-md",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find <dir> -name '*.md'",
          "role_ko": "마크다운 파일 경로 트리 탐색"
        },
        {
          "id": "s0:find-src",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "source-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find <dir> -name '*.py'",
          "role_ko": "소스 파일 경로 트리 탐색"
        },
        {
          "id": "s0:find-dia",
          "cmd": "find",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "diagram-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "find <dir> -name '*.dot' -o -name '*.mmd'",
          "role_ko": "다이어그램 원본 파일 탐색"
        },
        {
          "id": "s0:git-diff",
          "cmd": "git",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "source-path-list",
            "markdown-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "git diff --name-only HEAD~1",
          "role_ko": "최근 변경 파일 경로 목록 추출"
        },
        {
          "id": "s0:cat-md",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "markdown-doc",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat specs/SRS.md",
          "role_ko": "마크다운 요구사항 원문 스트리밍"
        },
        {
          "id": "s0:cat-sh",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "shell-script",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat install.sh",
          "role_ko": "셸 스크립트 원문 스트리밍"
        },
        {
          "id": "s0:cat-py",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "python-source",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat scripts/build_site.py",
          "role_ko": "Python 소스 원문 스트리밍"
        },
        {
          "id": "s0:cat-yml",
          "cmd": "cat",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "yaml-doc",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cat .github/workflows/ci.yml",
          "role_ko": "YAML 설정 원문 스트리밍"
        },
        {
          "id": "s0:ls-bin",
          "cmd": "ls",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "exec-tool-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "ls ~/githubs/bin",
          "role_ko": "등록 명령줄 도구 목록 조회"
        },
        {
          "id": "s0:printf-tools",
          "cmd": "printf",
          "kind": "builtin",
          "stage": 0,
          "in_types": [],
          "out_types": [
            "exec-tool-list",
            "task-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "printf '%s\\n' req-lint source-header",
          "role_ko": "명령·태스크 식별자 직접 주입"
        },
        {
          "id": "s1:cli-catalog-show",
          "cmd": "cli-catalog",
          "kind": "self",
          "stage": 1,
          "in_types": [
            "exec-tool-list"
          ],
          "out_types": [
            "exec-tool-list",
            "json-envelope",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-catalog show --from-stdin --json",
          "role_ko": "명령별 규격·파이프 메타데이터 보강"
        },
        {
          "id": "s1:jq-md-paths",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "markdown-path-list"
          ],
          "out_types": [
            "markdown-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '.items[]?.path // .path // empty'",
          "role_ko": "JSON/NDJSON에서 문서 경로 추출"
        },
        {
          "id": "s1:jq-src-paths",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "source-path-list"
          ],
          "out_types": [
            "source-path-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '.items[]?.path // .path // empty'",
          "role_ko": "JSON/NDJSON에서 소스 경로 추출"
        },
        {
          "id": "s1:jq-tools",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "exec-tool-list"
          ],
          "out_types": [
            "exec-tool-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '.items[]?.cmd // .cmd // empty'",
          "role_ko": "JSON/NDJSON에서 명령 이름 추출"
        },
        {
          "id": "s1:jq-tasks",
          "cmd": "jq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "task-list"
          ],
          "out_types": [
            "task-list",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq -r '.items[]?.id // .id // empty'",
          "role_ko": "JSON/NDJSON에서 태스크 ID 추출"
        },
        {
          "id": "s1:yq-yaml",
          "cmd": "yq",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "json-envelope",
            "status-report",
            "audit-report"
          ],
          "out_types": [
            "yaml-doc",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "yq -P",
          "role_ko": "JSON 봉투를 YAML 문서로 변환"
        },
        {
          "id": "s1:fzf-pick",
          "cmd": "fzf",
          "kind": "oss",
          "stage": 1,
          "in_types": [
            "markdown-path-list",
            "source-path-list",
            "exec-tool-list",
            "task-list"
          ],
          "out_types": [
            "markdown-path-list",
            "source-path-list",
            "exec-tool-list",
            "task-list"
          ],
          "heavy": true,
          "weight_category": "interactive",
          "snippet": "fzf --multi",
          "role_ko": "대화형 퍼지 필터로 대상 선별"
        },
        {
          "id": "s1:grep",
          "cmd": "grep",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "markdown-path-list",
            "source-path-list",
            "diagram-path-list",
            "exec-tool-list",
            "task-list",
            "ndjson-stream"
          ],
          "out_types": [
            "markdown-path-list",
            "source-path-list",
            "diagram-path-list",
            "exec-tool-list",
            "task-list",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "grep -E '<pattern>'",
          "role_ko": "정규식 조건 일치 행 필터링"
        },
        {
          "id": "s1:sort",
          "cmd": "sort",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "markdown-path-list",
            "source-path-list",
            "diagram-path-list",
            "exec-tool-list",
            "task-list"
          ],
          "out_types": [
            "markdown-path-list",
            "source-path-list",
            "diagram-path-list",
            "exec-tool-list",
            "task-list"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "sort -u",
          "role_ko": "결정론적 사전순 정렬·중복 제거"
        },
        {
          "id": "s1:sed",
          "cmd": "sed",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "markdown-path-list",
            "source-path-list",
            "markdown-doc"
          ],
          "out_types": [
            "markdown-path-list",
            "source-path-list",
            "markdown-doc"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "sed 's|^./||'",
          "role_ko": "경로 접두·문자열 스트림 정제"
        },
        {
          "id": "s1:awk",
          "cmd": "awk",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "exec-tool-list",
            "task-list",
            "source-path-list",
            "markdown-path-list"
          ],
          "out_types": [
            "exec-tool-list",
            "task-list",
            "source-path-list",
            "markdown-path-list"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "awk '{print $1}'",
          "role_ko": "열 단위 식별자 추출"
        },
        {
          "id": "s1:head",
          "cmd": "head",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "markdown-path-list",
            "source-path-list",
            "exec-tool-list",
            "task-list",
            "ndjson-stream"
          ],
          "out_types": [
            "markdown-path-list",
            "source-path-list",
            "exec-tool-list",
            "task-list",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "head -n 10",
          "role_ko": "상위 N건 슬라이싱(SIGPIPE 조기 종료)"
        },
        {
          "id": "s1:python3-filter",
          "cmd": "python3",
          "kind": "builtin",
          "stage": 1,
          "in_types": [
            "json-envelope",
            "ndjson-stream",
            "audit-report",
            "status-report"
          ],
          "out_types": [
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "python3 -c 'import json,sys; ...'",
          "role_ko": "표준 라이브러리 맞춤 JSON 필터·가공"
        },
        {
          "id": "s2:cli-audit",
          "cmd": "cli-audit",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "exec-tool-list"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "cli-audit --from-stdin --help-contract --broken-pipe --strict --json",
          "role_ko": "CLI-01~CLI-09 블랙박스 계약 감사"
        },
        {
          "id": "s2:agent-orchestrator-plan",
          "cmd": "agent-orchestrator",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "task-list"
          ],
          "out_types": [
            "task-list",
            "status-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "agent-orchestrator plan --from-stdin --json",
          "role_ko": "Java 25 오케스트레이터 실행 계획 산출"
        },
        {
          "id": "s2:req-lint",
          "cmd": "req-lint",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "markdown-path-list",
            "markdown-doc"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "req-lint check --from-stdin --strict --json",
          "role_ko": "ISO/IEC/IEEE 29148 EARS 요구사항 린트"
        },
        {
          "id": "s2:source-header-lint",
          "cmd": "source-header",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "source-path-list",
            "markdown-path-list"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "source-header lint --from-stdin --json",
          "role_ko": "YAML 머리말 및 4절 주석 규격 검사"
        },
        {
          "id": "s2:build-diagrams-dry",
          "cmd": "build-diagrams",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "diagram-path-list"
          ],
          "out_types": [
            "diagram-path-list",
            "json-envelope",
            "ndjson-stream"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "build-diagrams --from-stdin --dry-run --json",
          "role_ko": "다이어그램 렌더링 계획 미리보기"
        },
        {
          "id": "s2:build-diagrams-render",
          "cmd": "build-diagrams",
          "kind": "self",
          "stage": 2,
          "in_types": [
            "diagram-path-list"
          ],
          "out_types": [
            "diagram-path-list",
            "json-envelope"
          ],
          "heavy": true,
          "weight_category": "build",
          "snippet": "build-diagrams --from-stdin --json",
          "role_ko": "Graphviz/Mermaid SVG 실제 렌더링 빌드"
        },
        {
          "id": "s2:conftest",
          "cmd": "conftest",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "json-envelope",
            "yaml-doc",
            "audit-report",
            "status-report"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "conftest test - --output json",
          "role_ko": "OPA/Rego 정책 기반 JSON·YAML 게이트"
        },
        {
          "id": "s2:actionlint",
          "cmd": "actionlint",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "yaml-doc"
          ],
          "out_types": [
            "audit-report",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "actionlint -",
          "role_ko": "GitHub Actions 워크플로 정적 검사"
        },
        {
          "id": "s2:kubeconform",
          "cmd": "kubeconform",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "yaml-doc"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "kubeconform -output json",
          "role_ko": "Kubernetes 매니페스트 스키마 검증"
        },
        {
          "id": "s2:ruff-stdin",
          "cmd": "ruff",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "python-source"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "ruff check --output-format json -",
          "role_ko": "Python 정적 린트 JSON 판정"
        },
        {
          "id": "s2:shellcheck-stdin",
          "cmd": "shellcheck",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "shell-script"
          ],
          "out_types": [
            "audit-report",
            "json-envelope"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "shellcheck -f json -",
          "role_ko": "POSIX 셸 정적 분석 JSON 판정"
        },
        {
          "id": "s2:shfmt-stdin",
          "cmd": "shfmt",
          "kind": "oss",
          "stage": 2,
          "in_types": [
            "shell-script"
          ],
          "out_types": [
            "shell-script",
            "text-lines"
          ],
          "heavy": false,
          "weight_category": "light",
          "snippet": "shfmt -d -",
          "role_ko": "셸 스크립트 포맷 차이 검사"
        },
        {
          "id": "s3:jq-summary",
          "cmd": "jq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "json-envelope",
            "audit-report",
            "status-report",
            "ndjson-stream"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "jq '{tool, verdict, summary}'",
          "role_ko": "핵심 판정·요약 JSON 압축 추출"
        },
        {
          "id": "s3:yq-sink",
          "cmd": "yq",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "json-envelope",
            "audit-report",
            "status-report"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "yq -P",
          "role_ko": "최종 보고서 YAML 변환 출력"
        },
        {
          "id": "s3:bat-view",
          "cmd": "bat",
          "kind": "oss",
          "stage": 3,
          "in_types": [
            "json-envelope",
            "yaml-doc",
            "audit-report",
            "status-report",
            "markdown-doc",
            "shell-script"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "bat --style plain",
          "role_ko": "구문 강조 터미널 뷰어 출력"
        },
        {
          "id": "s3:wc-count",
          "cmd": "wc",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "ndjson-stream",
            "markdown-path-list",
            "source-path-list",
            "diagram-path-list",
            "exec-tool-list",
            "task-list",
            "text-lines",
            "json-envelope",
            "audit-report"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "wc -l",
          "role_ko": "결과 건수·줄 수 정량 집계"
        },
        {
          "id": "s3:head-preview",
          "cmd": "head",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "ndjson-stream",
            "markdown-path-list",
            "source-path-list",
            "exec-tool-list",
            "task-list",
            "text-lines",
            "json-envelope",
            "audit-report"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "head -n 20",
          "role_ko": "컨텍스트 윈도우 보호용 앞부분 미리보기"
        },
        {
          "id": "s3:tail-latest",
          "cmd": "tail",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "ndjson-stream",
            "markdown-path-list",
            "source-path-list",
            "text-lines",
            "audit-report"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "tail -n 20",
          "role_ko": "최근 끝부분 레코드 추출"
        },
        {
          "id": "s3:uniq-freq",
          "cmd": "uniq",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "markdown-path-list",
            "source-path-list",
            "exec-tool-list",
            "task-list",
            "text-lines"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "uniq -c",
          "role_ko": "항목 빈도 집계"
        },
        {
          "id": "s3:python3-gate",
          "cmd": "python3",
          "kind": "builtin",
          "stage": 3,
          "in_types": [
            "json-envelope",
            "audit-report",
            "status-report",
            "ndjson-stream"
          ],
          "out_types": [],
          "heavy": false,
          "weight_category": "light",
          "snippet": "python3 -c 'import json,sys; ...'",
          "role_ko": "맞춤 합격 게이트 판정(exit 0/1)"
        }
      ],
      "adjacency": {
        "s0:cli-catalog": [
          {
            "to": "s1:jq-tools",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "exec-tool-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "exec-tool-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:dev-toolchain-tools": [
          {
            "to": "s1:cli-catalog-show",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:jq-tools",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "json-envelope"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:dev-toolchain-ws": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:work-order": [
          {
            "to": "s1:jq-tasks",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "ndjson-stream",
              "task-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream",
              "task-list"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "task-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "task-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:source-header-md": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:source-header-src": [
          {
            "to": "s1:jq-src-paths",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:eng-standards": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:troubleshooting": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:upkeep-runbooks": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:upkeep-scripts": [
          {
            "to": "s1:jq-src-paths",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:upkeep-status": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:ck": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream",
              "status-report"
            ]
          }
        ],
        "s0:central-docs-find": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:central-docs-collect": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:krayctl-proto": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:krayctl-trace": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "ndjson-stream",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "ndjson-stream",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "ndjson-stream",
              "status-report"
            ]
          }
        ],
        "s0:git-commit-tool": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:agile-hooks-install": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:dev-toolchain-uninstall": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:build-diagrams-dry": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "diagram-path-list",
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "diagram-path-list",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s0:rg-md": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          }
        ],
        "s0:rg-src": [
          {
            "to": "s1:jq-src-paths",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          }
        ],
        "s0:backlog": [
          {
            "to": "s1:jq-tasks",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "task-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "task-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "task-list",
              "text-lines"
            ]
          }
        ],
        "s0:tokei": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:gh": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope"
            ]
          }
        ],
        "s0:trivy": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s0:gitleaks": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s0:checkov": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s0:terraform-plan": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:infracost": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:hyperfine": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:k6": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "ndjson-stream",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "ndjson-stream",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "ndjson-stream",
              "status-report"
            ]
          }
        ],
        "s0:tflint": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s0:terraform-docs": [
          {
            "to": "s1:sed",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s0:podman": [
          {
            "to": "s1:yq-yaml",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s1:python3-filter",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s0:find-md": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          }
        ],
        "s0:find-src": [
          {
            "to": "s1:jq-src-paths",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          }
        ],
        "s0:find-dia": [
          {
            "to": "s1:grep",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "diagram-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s0:git-diff": [
          {
            "to": "s1:jq-md-paths",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s1:jq-src-paths",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s1:sed",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "markdown-path-list",
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "markdown-path-list",
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list",
              "source-path-list",
              "text-lines"
            ]
          }
        ],
        "s0:cat-md": [
          {
            "to": "s1:sed",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s0:cat-sh": [
          {
            "to": "s2:shellcheck-stdin",
            "types": [
              "shell-script"
            ]
          },
          {
            "to": "s2:shfmt-stdin",
            "types": [
              "shell-script"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "shell-script"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s0:cat-py": [
          {
            "to": "s2:ruff-stdin",
            "types": [
              "python-source"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s0:cat-yml": [
          {
            "to": "s2:conftest",
            "types": [
              "yaml-doc"
            ]
          },
          {
            "to": "s2:actionlint",
            "types": [
              "yaml-doc"
            ]
          },
          {
            "to": "s2:kubeconform",
            "types": [
              "yaml-doc"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "yaml-doc"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s0:ls-bin": [
          {
            "to": "s1:cli-catalog-show",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:jq-tools",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "text-lines"
            ]
          }
        ],
        "s0:printf-tools": [
          {
            "to": "s1:cli-catalog-show",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:jq-tools",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s1:jq-tasks",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s1:fzf-pick",
            "types": [
              "exec-tool-list",
              "task-list"
            ]
          },
          {
            "to": "s1:grep",
            "types": [
              "exec-tool-list",
              "task-list"
            ]
          },
          {
            "to": "s1:sort",
            "types": [
              "exec-tool-list",
              "task-list"
            ]
          },
          {
            "to": "s1:awk",
            "types": [
              "exec-tool-list",
              "task-list"
            ]
          },
          {
            "to": "s1:head",
            "types": [
              "exec-tool-list",
              "task-list"
            ]
          },
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "task-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "task-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "task-list",
              "text-lines"
            ]
          }
        ],
        "s1:cli-catalog-show": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s1:jq-md-paths": [
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list",
              "text-lines"
            ]
          }
        ],
        "s1:jq-src-paths": [
          {
            "to": "s2:source-header-lint",
            "types": [
              "source-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "source-path-list",
              "text-lines"
            ]
          }
        ],
        "s1:jq-tools": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "text-lines"
            ]
          }
        ],
        "s1:jq-tasks": [
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "task-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "task-list",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "task-list",
              "text-lines"
            ]
          }
        ],
        "s1:yq-yaml": [
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope",
              "yaml-doc"
            ]
          },
          {
            "to": "s2:actionlint",
            "types": [
              "yaml-doc"
            ]
          },
          {
            "to": "s2:kubeconform",
            "types": [
              "yaml-doc"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "yaml-doc"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope"
            ]
          }
        ],
        "s1:fzf-pick": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          }
        ],
        "s1:grep": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "diagram-path-list",
              "exec-tool-list",
              "markdown-path-list",
              "ndjson-stream",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "ndjson-stream",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "ndjson-stream"
            ]
          }
        ],
        "s1:sort": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s2:build-diagrams-dry",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s2:build-diagrams-render",
            "types": [
              "diagram-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "diagram-path-list",
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          }
        ],
        "s1:sed": [
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-doc",
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "markdown-doc"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          }
        ],
        "s1:awk": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          }
        ],
        "s1:head": [
          {
            "to": "s2:cli-audit",
            "types": [
              "exec-tool-list"
            ]
          },
          {
            "to": "s2:agent-orchestrator-plan",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s2:req-lint",
            "types": [
              "markdown-path-list"
            ]
          },
          {
            "to": "s2:source-header-lint",
            "types": [
              "markdown-path-list",
              "source-path-list"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "ndjson-stream",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "markdown-path-list",
              "ndjson-stream",
              "source-path-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "exec-tool-list",
              "markdown-path-list",
              "source-path-list",
              "task-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "ndjson-stream"
            ]
          }
        ],
        "s1:python3-filter": [
          {
            "to": "s2:conftest",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          }
        ],
        "s2:cli-audit": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:agent-orchestrator-plan": [
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope",
              "status-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "json-envelope",
              "task-list"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "task-list"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "task-list"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "status-report"
            ]
          }
        ],
        "s2:req-lint": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:source-header-lint": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:build-diagrams-dry": [
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "diagram-path-list",
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "ndjson-stream"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope",
              "ndjson-stream"
            ]
          }
        ],
        "s2:build-diagrams-render": [
          {
            "to": "s3:jq-summary",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "diagram-path-list",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "json-envelope"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "json-envelope"
            ]
          }
        ],
        "s2:conftest": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:actionlint": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report",
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report"
            ]
          }
        ],
        "s2:kubeconform": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:ruff-stdin": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:shellcheck-stdin": [
          {
            "to": "s3:jq-summary",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:yq-sink",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:bat-view",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "audit-report"
            ]
          },
          {
            "to": "s3:python3-gate",
            "types": [
              "audit-report",
              "json-envelope"
            ]
          }
        ],
        "s2:shfmt-stdin": [
          {
            "to": "s3:bat-view",
            "types": [
              "shell-script"
            ]
          },
          {
            "to": "s3:wc-count",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:head-preview",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:tail-latest",
            "types": [
              "text-lines"
            ]
          },
          {
            "to": "s3:uniq-freq",
            "types": [
              "text-lines"
            ]
          }
        ],
        "s3:jq-summary": [],
        "s3:yq-sink": [],
        "s3:bat-view": [],
        "s3:wc-count": [],
        "s3:head-preview": [],
        "s3:tail-latest": [],
        "s3:uniq-freq": [],
        "s3:python3-gate": []
      }
    }
  },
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
