#!/usr/bin/env python3
# ---
# title: pipe-dp
# description: 전선 포맷·시맨틱 타입 보존 4단계 단방향 비순환 그래프(DAG) 비트마스크 동적 계획법(DP) 파이프 경로 산출 엔진
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] 단순 문자열이나 느슨한 도메인 라벨만으로는 다중 줄 JSON에 grep/sort를 붙이거나 일반 문서를 요구사항 린터에 넘기는
#   형식 불일치 경로와 다형성 필터(grep/sort/head)의 타입 밀수 오류를 막을 수 없다. 전선 직렬화 포맷(:json/:ndjson/:lines 등)과
#   도메인을 결합한 타입 보존 전이 규칙 위에서 층별 상향식 비트마스크 동적 계획법으로 유효 파이프 경로만 정확히 산출한다.
#   참고 표준: engineering-baselines 03-unified-help-and-io-spec.md, ISO/IEC/IEEE 29148, SWEBOK V4.0a Ch 04.
# [동작] 입력: 전선 포맷·전이 맵이 선언된 4단계 명령 정점 목록 →
#   처리: 다단계 출현 명령 비트마스크 할당 → (정점, 활성 타입 집합, 명령 비트마스크, 계층 3비트, 무게 1비트, 길이) 상향식 동적 계획법
#   테이블 누적 및 독립 경로 전개 대조 → 출력: 계층·길이·무게별 정확 가짓수, 자체 단독 전수 경로, 미모델링 도구 목록, 압축 DAG.
# [확인] tests/test_cli_showcase.py(동적 계획법 테이블과 독립 전수 전개 100% 일치·중복 0건·실전 무캐시 파이프 실행 검증),
#   ruff check, arch-fitness.py --strict, source-header lint --strict.
# [한계] 같은 명령을 2회 이상 호출하는 순환 조합과 대화형 편집기·멀티플렉서·셸 상태 변경 내장 명령은 별도 분류로 분리한다.

"""Wire-format-typed, type-preserving Bottom-Up Bitmask DP engine for CLI pipelines."""

from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from typing import Any

TIER_BIT: dict[str, int] = {"self": 1, "oss": 2, "builtin": 4}
MASK_NAMES: dict[int, str] = {
    1: "self",
    3: "self+oss",
    5: "self+builtin",
    7: "self+oss+builtin",
    2: "oss",
    4: "builtin",
    6: "oss+builtin",
}
SELF_ANCHORED_MASKS: tuple[str, ...] = ("self", "self+oss", "self+builtin", "self+oss+builtin")
STAGE_LABELS: dict[str, str] = {
    "0": "Stage 0 · 원천 생성 (Source)",
    "1": "Stage 1 · 필터·추출·변환 (Transform)",
    "2": "Stage 2 · 검증·계획·빌드 (Verify / Plan / Build)",
    "3": "Stage 3 · 집계·요약·표시 (Sink / Aggregate)",
}

# Catalog commands intentionally excluded from stateless pipe composition (59 modeled + 21 excluded = 80).
UNMODELED_NON_PIPE_COMMANDS: tuple[dict[str, str], ...] = (
    {"cmd": "asdf", "kind": "oss", "reason": "언어 런타임 버전 환경 관리기(표준 스트림 파이프 비대상)"},
    {"cmd": "bats", "kind": "oss", "reason": "셸 테스트 파일 실행기(테스트 러너)"},
    {"cmd": "btop", "kind": "oss", "reason": "전체 화면 대화형 터미널 리소스 모니터(TUI)"},
    {"cmd": "docker-compose", "kind": "oss", "reason": "다중 컨테이너 오케스트레이션 실행기"},
    {"cmd": "fzf-tmux", "kind": "oss", "reason": "tmux 팝업 대화형 래퍼(fzf 정점으로 통합 모델링)"},
    {"cmd": "k3d", "kind": "oss", "reason": "로컬 Kubernetes 클러스터 생명주기 관리기"},
    {"cmd": "nvim", "kind": "oss", "reason": "대화형 터미널 편집기(TUI)"},
    {"cmd": "shellspec", "kind": "oss", "reason": "POSIX 셸 BDD 테스트 파일 실행기"},
    {"cmd": "sqlfluff", "kind": "oss", "reason": "SQL 전용 린터(현재 워크스페이스 표준 SQL 픽스처 없음)"},
    {"cmd": "tig", "kind": "oss", "reason": "대화형 Git 이력 TUI 브라우저"},
    {"cmd": "tldr", "kind": "oss", "reason": "사람 읽기용 명령 예시 사전"},
    {"cmd": "tmux", "kind": "oss", "reason": "터미널 멀티플렉서 세션 관리기"},
    {"cmd": "tmuxinator", "kind": "oss", "reason": "tmux 레이아웃 실행기"},
    {"cmd": "vim", "kind": "oss", "reason": "대화형 터미널 편집기(TUI)"},
    {"cmd": "cd", "kind": "builtin", "reason": "셸 작업 디렉터리 변경 내장 명령"},
    {"cmd": "echo", "kind": "builtin", "reason": "POSIX 이식성 제약으로 printf 정점으로 표준화"},
    {"cmd": "export", "kind": "builtin", "reason": "셸 환경 변수 설정 내장 명령"},
    {"cmd": "ls", "kind": "builtin", "reason": "비심볼릭 파일(README/LICENSE) 혼입 위험으로 find 심볼릭 탐색으로 대체"},
    {"cmd": "pwd", "kind": "builtin", "reason": "단일 작업 경로 조회 내장 명령"},
    {"cmd": "read", "kind": "builtin", "reason": "셸 변수 대입 내장 명령(무거운 실행 예시에서 단일 인자 바인딩에 사용)"},
    {"cmd": "test", "kind": "builtin", "reason": "셸 조건식 평가 내장 명령(무거운 실행 예시에서 빈 값 가드에 사용)"},
)

_LINE_PASSTHROUGH_TYPES: tuple[str, ...] = (
    "self-tool-list:lines",
    "all-tool-list:lines",
    "task-list:lines",
    "srs-path:lines",
    "header-path:lines",
    "dia-path:lines",
    "text-report:lines",
)
_SORTABLE_LINE_TYPES: tuple[str, ...] = _LINE_PASSTHROUGH_TYPES + ("text-findings:lines",)
_SORTED_LINE_TYPES: tuple[str, ...] = (
    "self-tool-list:lines-sorted",
    "all-tool-list:lines-sorted",
    "task-list:lines-sorted",
    "srs-path:lines-sorted",
    "header-path:lines-sorted",
    "dia-path:lines-sorted",
    "text-report:lines-sorted",
    "text-findings:lines-sorted",
)
_NDJSON_PASSTHROUGH_TYPES: tuple[str, ...] = (
    "self-tool-list:ndjson",
    "task-list:ndjson",
    "srs-path:ndjson",
    "header-path:ndjson",
    "dia-path:ndjson",
    "turn-snapshot:ndjson",
    "ae01-record:ndjson",
    "oss-stream:ndjson",
)
_PATH_LINE_TYPES: tuple[str, ...] = ("srs-path:lines", "header-path:lines", "dia-path:lines")


@dataclass(frozen=True)
class PipeVertex:
    """Wire-format-typed vertex with explicit type-preserving transition mapping."""

    vertex_id: str
    command_name: str
    kind: str
    stage: int
    in_types: tuple[str, ...]
    out_types: tuple[str, ...]
    heavy: bool
    weight_category: str
    snippet: str
    role_ko: str
    preserves_type: bool = False
    type_map: tuple[tuple[str, tuple[str, ...]], ...] = ()

    def transition(self, active_types: frozenset[str]) -> frozenset[str] | None:
        """Return resulting active stream types, empty frozenset for terminal sinks, or None if incompatible."""
        if not active_types:
            return None
        if self.type_map:
            mapping = dict(self.type_map)
            matched = active_types & set(mapping)
            if not matched:
                return None
            produced: set[str] = set()
            for stream_type in matched:
                produced.update(mapping[stream_type])
            return frozenset(produced)
        matched = active_types & set(self.in_types)
        if not matched:
            return None
        if self.preserves_type:
            return frozenset(matched)
        return frozenset(self.out_types)

    def to_dict(self) -> dict[str, Any]:
        """Serialize vertex metadata including type-preserving transition rules for client JS."""
        payload: dict[str, Any] = {
            "id": self.vertex_id,
            "cmd": self.command_name,
            "kind": self.kind,
            "stage": self.stage,
            "in_types": list(self.in_types),
            "out_types": list(self.out_types),
            "heavy": self.heavy,
            "weight_category": self.weight_category,
            "snippet": self.snippet,
            "role_ko": self.role_ko,
            "preserves_type": self.preserves_type,
        }
        if self.type_map:
            payload["type_map"] = {key: list(values) for key, values in self.type_map}
        return payload


def _stage0_self_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s0:cli-catalog-json", "cli-catalog", "self", 0, (), ("self-tool-list:ae01-json", "ae01-envelope:json"), False, "light", "cli-catalog list --kind self --json", "자체 제작 도구 카탈로그 JSON 조회"),
        PipeVertex("s0:cli-catalog-ndjson", "cli-catalog", "self", 0, (), ("self-tool-list:ndjson", "ae01-record:ndjson"), False, "light", "cli-catalog list --kind self --format ndjson", "자체 제작 도구 카탈로그 줄바꿈 구분 JSON 스트리밍"),
        PipeVertex("s0:cli-matrix-capture", "cli-matrix", "self", 0, (), ("turn-snapshot:ndjson", "ae01-record:ndjson"), False, "light", "cli-matrix capture --record-cmd 'cli-catalog list --kind self --json | jq .' --format ndjson", "매 턴 명령어 실행 스냅샷 NDJSON 캡처"),
        PipeVertex("s0:dev-toolchain-tools", "dev-toolchain", "self", 0, (), ("all-tool-list:ae01-json", "ae01-envelope:json"), False, "light", "dev-toolchain workspace tools status --json", "bin 심볼릭 링크 도구 상태 조회"),
        PipeVertex("s0:dev-toolchain-ws", "dev-toolchain", "self", 0, (), ("ae01-envelope:json",), False, "light", "dev-toolchain workspace status --json", "워크스페이스 저장소 배치·담당 상태 점검"),
        PipeVertex("s0:work-order-json", "work-order", "self", 0, (), ("task-list:ae01-json", "ae01-envelope:json"), False, "light", "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks", "백로그 의존 그래프 위상 정렬 JSON 산출"),
        PipeVertex("s0:work-order-ndjson", "work-order", "self", 0, (), ("task-list:ndjson", "ae01-record:ndjson"), False, "light", "work-order --dry-run --format ndjson coralstay-software-factory/components/claude-code-agile-hooks", "백로그 의존 그래프 위상 정렬 NDJSON 스트리밍"),
        PipeVertex("s0:source-header-srs", "source-header", "self", 0, (), ("srs-path:ndjson", "ae01-record:ndjson"), False, "light", "source-header status --format ndjson cli-showcase/specs/SRS.md", "요구사항 명세서(SRS) 머리말 상태 스트리밍"),
        PipeVertex("s0:source-header-src", "source-header", "self", 0, (), ("header-path:ndjson", "ae01-record:ndjson"), False, "light", "source-header status --format ndjson cli-showcase/scripts", "소스 코드 머리말 상태 스트리밍"),
        PipeVertex("s0:eng-standards-list", "eng-standards", "self", 0, (), ("header-path:ndjson", "ae01-record:ndjson"), False, "light", "eng-standards list --format ndjson", "공학 표준 문서 목록 NDJSON 스트리밍"),
        PipeVertex("s0:eng-standards-verify", "eng-standards", "self", 0, (), ("ae01-envelope:json",), False, "light", "eng-standards verify --strict --json", "공학 표준 문서 정합성 검증 JSON 보고"),
        PipeVertex("s0:troubleshooting-search", "troubleshooting", "self", 0, (), ("header-path:ndjson", "ae01-record:ndjson"), False, "light", "troubleshooting search 'short read' --format ndjson", "근본 원인 분석 기록 검색 NDJSON 스트리밍"),
        PipeVertex("s0:troubleshooting-list", "troubleshooting", "self", 0, (), ("ae01-envelope:json",), False, "light", "troubleshooting list --json", "근본 원인 분석 기록 전체 목록 JSON 조회"),
        PipeVertex("s0:upkeep-runbooks", "upkeep", "self", 0, (), ("header-path:ndjson", "ae01-record:ndjson"), False, "light", "upkeep runbooks --format ndjson", "운영 런북 목록 NDJSON 스트리밍"),
        PipeVertex("s0:upkeep-scripts", "upkeep", "self", 0, (), ("header-path:ndjson", "ae01-record:ndjson"), False, "light", "upkeep scripts --format ndjson", "운영 스크립트 목록 NDJSON 스트리밍"),
        PipeVertex("s0:upkeep-status", "upkeep", "self", 0, (), ("ae01-envelope:json",), False, "light", "upkeep status --json", "운영 규칙 동기화·보안 점검 JSON 보고"),
        PipeVertex("s0:ck-ls", "ck", "self", 0, (), ("ae01-envelope:json",), False, "light", "ck ls --json", "전 저장소 세션 체크포인트 JSON 조회"),
        PipeVertex("s0:central-docs-status", "central-docs", "self", 0, (), ("ae01-envelope:json",), False, "light", "central-docs --launchd-status --json", "중앙 문서 수집 데몬 설치 상태 JSON 점검"),
        PipeVertex("s0:central-docs-collect", "central-docs", "self", 0, (), ("ae01-envelope:json",), True, "scan", "central-docs --json", "전 워크스페이스 문서·프롬프트 일괄 수집"),
        PipeVertex("s0:krayctl-proto-json", "krayctl", "self", 0, (), ("ae01-envelope:json",), False, "light", "krayctl proto list --json", "eBPF 22종 프로토콜 분석기 목록 JSON 조회"),
        PipeVertex("s0:krayctl-proto-ndjson", "krayctl", "self", 0, (), ("ae01-record:ndjson",), False, "light", "krayctl proto list --format ndjson", "eBPF 22종 프로토콜 분석기 NDJSON 스트리밍"),
        PipeVertex("s0:krayctl-trace", "krayctl", "self", 0, (), ("oss-stream:ndjson",), True, "kernel", "krayctl trace --json", "실커널 eBPF 패킷·함수 나노초 지연 추적"),
        PipeVertex("s0:git-commit-tool", "git-commit-tool", "self", 0, (), ("ae01-envelope:json",), False, "light", "git-commit-tool status --json cli-showcase", "커밋 훅 설치 상태 JSON 점검"),
        PipeVertex("s0:agile-hooks-json", "agile-hooks-install", "self", 0, (), ("ae01-envelope:json",), False, "light", "agile-hooks-install --doctor --json", "애자일·TDD 훅 진단 상태 JSON 점검"),
        PipeVertex("s0:agile-hooks-ndjson", "agile-hooks-install", "self", 0, (), ("ae01-record:ndjson",), False, "light", "agile-hooks-install --doctor --format ndjson", "애자일·TDD 훅 진단 항목 NDJSON 스트리밍"),
        PipeVertex("s0:dev-toolchain-uninstall", "dev-toolchain-uninstall", "self", 0, (), ("ae01-envelope:json",), True, "write", "dev-toolchain-uninstall --dry-run --yes --json", "런타임 제거 시뮬레이션 미리보기"),
        PipeVertex("s0:build-diagrams-dry", "build-diagrams", "self", 0, (), ("dia-path:ndjson", "ae01-record:ndjson"), False, "light", "build-diagrams --dry-run --format ndjson", "다이어그램 빌드 대상 NDJSON 미리보기"),
        PipeVertex("s0:docsync-check", "docsync", "self", 0, (), ("ae01-envelope:json",), False, "light", "docsync check cli-showcase --strict --json", "프로젝트 문서 매트릭스·README 5절 정합성 엄격 검증 JSON 보고"),
        PipeVertex("s0:docsync-status", "docsync", "self", 0, (), ("ae01-envelope:json",), False, "light", "docsync status cli-showcase --json", "저장소 문서 매트릭스·수집기·배지 현황 JSON 조회"),
        PipeVertex("s0:refactor-mech-catalog", "refactoring-mechanical", "self", 0, (), ("ae01-envelope:json",), False, "light", "refactoring-mechanical catalog --json", "기계적 리팩토링 13언어·8프레임워크·27전략 카탈로그 JSON 조회"),
        PipeVertex("s0:refactor-mech-scan", "refactoring-mechanical", "self", 0, (), ("ae01-envelope:json",), False, "light", "refactoring-mechanical scan cli-showcase --stateless --json", "저장소 테스트 준비도(L0~L3) 및 기계적 리팩토링 사전 스캔 JSON 보고"),
        PipeVertex("s0:refactor-domain-evolve", "refactoring-domain", "self", 0, (), ("ae01-envelope:json",), False, "light", "refactoring-domain evolve dev-tools/refactoring-domain/corpus --strict --json", "도메인 리팩토링 이중 진화 루프 코퍼스 회귀 검증 JSON 보고"),
        PipeVertex("s0:refactor-domain-probe", "refactoring-domain", "self", 0, (), ("ae01-envelope:json",), False, "light", "refactoring-domain probe cli-showcase --json", "도메인 코어 비결정성 5요소 및 시간 결합도 정적 진단 JSON 보고"),
    ]


def _stage0_external_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s0:rg-srs", "rg", "oss", 0, (), ("srs-path:lines",), False, "light", "rg -l --glob 'SRS.md' 'FR-001' cli-showcase/specs", "정규식 일치 요구사항 명세서 경로 검색"),
        PipeVertex("s0:rg-src", "rg", "oss", 0, (), ("header-path:lines",), False, "light", "rg -l --glob '*.py' 'def ' cli-showcase/scripts", "정규식 일치 Python 소스 경로 검색"),
        PipeVertex("s0:backlog-plain", "backlog", "oss", 0, (), ("text-report:lines",), False, "light", "BACKLOG_CWD=coralstay-software-factory/components/claude-code-agile-hooks backlog task list --plain --limit 10", "백로그 태스크 텍스트 목록 조회"),
        PipeVertex("s0:tokei", "tokei", "oss", 0, (), ("oss-obj:json",), False, "light", "tokei --output json cli-showcase/scripts", "언어별 코드 줄 수 JSON 객체 집계"),
        PipeVertex("s0:vulture", "vulture", "oss", 0, (), ("text-findings:lines",), False, "light", "vulture --min-confidence 80 cli-showcase/scripts", "Python 미사용 데드코드 정적 탐지"),
        PipeVertex("s0:gh", "gh", "oss", 0, (), ("oss-arr:json",), True, "network", "gh repo list --json name,url", "GitHub 원격 저장소 JSON 배열 조회"),
        PipeVertex("s0:trivy", "trivy", "oss", 0, (), ("oss-obj:json",), True, "scan", "trivy fs --format json cli-showcase", "취약점·설정 오류·SBOM 보안 스캔"),
        PipeVertex("s0:gitleaks", "gitleaks", "oss", 0, (), ("oss-arr:json",), True, "scan", "gitleaks detect --no-git --source cli-showcase --report-format json --report-path -", "비밀정보 유출 정적 스캔 JSON 배열"),
        PipeVertex("s0:checkov", "checkov", "oss", 0, (), ("oss-obj:json",), True, "scan", "checkov -d . --framework terraform -o json", "인프라 코드(IaC) 보안 정적 분석"),
        PipeVertex("s0:terraform-plan", "terraform", "oss", 0, (), ("oss-obj:json",), True, "build", "terraform show -json tfplan", "Terraform 실행 계획 JSON 객체 추출"),
        PipeVertex("s0:infracost", "infracost", "oss", 0, (), ("oss-obj:json",), True, "network", "infracost scan . --json", "클라우드 월간 비용 예측 JSON 산출"),
        PipeVertex("s0:hyperfine", "hyperfine", "oss", 0, (), ("oss-obj:json",), True, "build", "hyperfine --style none --export-json - 'cli-catalog list --kind self --json'", "명령줄 실행 시간 통계 벤치마크"),
        PipeVertex("s0:k6", "k6", "oss", 0, (), ("oss-stream:ndjson",), True, "build", "k6 run --quiet --summary-mode=disabled --out json=- script.js", "부하 테스트 지표 NDJSON 스트리밍"),
        PipeVertex("s0:tflint", "tflint", "oss", 0, (), ("oss-obj:json",), True, "scan", "tflint --format json", "Terraform 정적 린트 JSON 객체"),
        PipeVertex("s0:terraform-docs", "terraform-docs", "oss", 0, (), ("text-report:lines",), True, "build", "terraform-docs markdown .", "Terraform 모듈 마크다운 문서 생성"),
        PipeVertex("s0:podman", "podman", "oss", 0, (), ("oss-arr:json",), True, "build", "podman ps --format json", "OCI 컨테이너 런타임 JSON 배열 조회"),
        PipeVertex("s0:find-bin-links", "find", "builtin", 0, (), ("all-tool-list:lines",), False, "light", "find ~/githubs/bin -maxdepth 1 -type l -exec basename {} \\;", "bin 심볼릭 링크 명령 이름 탐색"),
        PipeVertex("s0:find-srs", "find", "builtin", 0, (), ("srs-path:lines",), False, "light", "find cli-showcase/specs -name 'SRS.md'", "요구사항 명세서(SRS) 파일 경로 탐색"),
        PipeVertex("s0:find-src", "find", "builtin", 0, (), ("header-path:lines",), False, "light", "find cli-showcase/scripts -name '*.py'", "Python 소스 파일 경로 트리 탐색"),
        PipeVertex("s0:find-dia", "find", "builtin", 0, (), ("dia-path:lines",), False, "light", "find coralstay-software-factory/design -name '*.dot'", "다이어그램 원본(.dot) 경로 탐색"),
        PipeVertex("s0:git-log", "git", "builtin", 0, (), ("text-report:lines",), False, "light", "git -c log.mailmap=false -C cli-showcase log -n 10 --oneline", "최근 커밋 이력 요약 스트림 조회"),
        PipeVertex("s0:cat-srs", "cat", "builtin", 0, (), ("srs-doc:md",), False, "light", "cat cli-showcase/specs/SRS.md", "요구사항 명세서 원문 스트리밍"),
        PipeVertex("s0:cat-py", "cat", "builtin", 0, (), ("py-src:text",), False, "light", "cat cli-showcase/scripts/build_site.py", "Python 소스 원문 스트리밍"),
        PipeVertex("s0:cat-sh", "cat", "builtin", 0, (), ("sh-src:text",), False, "light", "cat dev-tools/dev-toolchain/install.sh", "POSIX 셸 스크립트 원문 스트리밍"),
        PipeVertex("s0:cat-gha", "cat", "builtin", 0, (), ("gha-doc:yaml",), True, "build", "cat .github/workflows/ci.yml", "GitHub Actions 워크플로 YAML 원문 스트리밍"),
        PipeVertex("s0:cat-k8s", "cat", "builtin", 0, (), ("k8s-doc:yaml",), True, "build", "cat deploy/k8s/deployment.yaml", "Kubernetes 매니페스트 YAML 원문 스트리밍"),
        PipeVertex("s0:printf-tools", "printf", "builtin", 0, (), ("self-tool-list:lines",), False, "light", "printf '%s\\n' cli-catalog cli-audit", "감사 대상 자체 명령 이름 직접 주입"),
        PipeVertex("s0:printf-tasks", "printf", "builtin", 0, (), ("task-list:lines",), False, "light", "printf '%s\\n' AO-1 AO-2", "실행 계획 대상 태스크 식별자 직접 주입"),
    ]


def _stage1_self_and_oss_vertices() -> list[PipeVertex]:
    catalog_show_map = (
        ("self-tool-list:lines", ("self-tool-list:ae01-json", "ae01-envelope:json")),
        ("all-tool-list:ae01-json", ("all-tool-list:ae01-json", "ae01-envelope:json")),
        ("all-tool-list:lines", ("all-tool-list:ae01-json", "ae01-envelope:json")),
    )
    jq_path_map = (("srs-path:ndjson", ("srs-path:lines",)), ("header-path:ndjson", ("header-path:lines",)), ("dia-path:ndjson", ("dia-path:lines",)))
    jq_tool_map = (
        ("self-tool-list:ae01-json", ("self-tool-list:lines",)),
        ("self-tool-list:ndjson", ("self-tool-list:lines",)),
        ("all-tool-list:ae01-json", ("all-tool-list:lines",)),
    )
    jq_task_map = (("task-list:ae01-json", ("task-list:lines",)), ("task-list:ndjson", ("task-list:lines",)))
    fzf_types = ("self-tool-list:lines", "all-tool-list:lines", "task-list:lines", "srs-path:lines", "header-path:lines", "dia-path:lines")
    return [
        PipeVertex("s1:cli-catalog-show", "cli-catalog", "self", 1, tuple(key for key, _ in catalog_show_map), ("self-tool-list:ae01-json", "all-tool-list:ae01-json", "ae01-envelope:json"), False, "light", "cli-catalog show --from-stdin --json", "명령별 규격·파이프 메타데이터 보강", type_map=catalog_show_map),
        PipeVertex("s1:jq-extract-paths", "jq", "oss", 1, ("srs-path:ndjson", "header-path:ndjson", "dia-path:ndjson"), _PATH_LINE_TYPES, False, "light", "jq -r '.source // .path // empty'", "NDJSON 레코드에서 파일 경로 줄 추출", type_map=jq_path_map),
        PipeVertex("s1:jq-extract-tools", "jq", "oss", 1, ("self-tool-list:ae01-json", "self-tool-list:ndjson", "all-tool-list:ae01-json"), ("self-tool-list:lines", "all-tool-list:lines"), False, "light", "jq -r '(.items[]? | select(.provider != \"prereq\") | (.cmd // .name)) // .cmd // empty'", "JSON/NDJSON에서 명령 이름 줄 추출", type_map=jq_tool_map),
        PipeVertex("s1:jq-extract-tasks", "jq", "oss", 1, ("task-list:ae01-json", "task-list:ndjson"), ("task-list:lines",), False, "light", "jq -r '.items[]?.id // .id // empty'", "JSON/NDJSON에서 태스크 식별자 줄 추출", type_map=jq_task_map),
        PipeVertex("s1:yq-yaml", "yq", "oss", 1, ("ae01-envelope:json", "oss-obj:json", "oss-arr:json"), ("generic-doc:yaml",), False, "light", "yq -P", "단일 JSON 문서를 읽기 전용 YAML로 변환"),
        PipeVertex("s1:fzf-pick", "fzf", "oss", 1, fzf_types, fzf_types, True, "interactive", "fzf --multi", "대화형 퍼지 필터로 대상 선별", preserves_type=True),
    ]


def _stage1_builtin_vertices() -> list[PipeVertex]:
    sort_map = tuple(zip(_SORTABLE_LINE_TYPES, ((target,) for target in _SORTED_LINE_TYPES)))
    stream_lines = _LINE_PASSTHROUGH_TYPES + _NDJSON_PASSTHROUGH_TYPES
    head_lines = _SORTABLE_LINE_TYPES + _NDJSON_PASSTHROUGH_TYPES
    py_project = "python3 -c 'import json,sys; d=json.load(sys.stdin); print(json.dumps({\"tool\":d.get(\"tool\"),\"verdict\":d.get(\"verdict\"),\"summary\":d.get(\"summary\")}))'"
    return [
        PipeVertex("s1:grep-lines", "grep", "builtin", 1, stream_lines, stream_lines, False, "light", "grep -v '^$'", "빈 줄 제거 및 정규식 조건 일치 행 필터링", preserves_type=True),
        PipeVertex("s1:sort-lines", "sort", "builtin", 1, _SORTABLE_LINE_TYPES, _SORTED_LINE_TYPES, False, "light", "sort", "결정론적 사전순 정렬(uniq 연계 보장)", type_map=sort_map),
        PipeVertex("s1:sed-clean-path", "sed", "builtin", 1, _PATH_LINE_TYPES, _PATH_LINE_TYPES, False, "light", "sed 's|^\\./||'", "경로 앞 상대 접두(./) 정규화", preserves_type=True),
        PipeVertex("s1:awk-col1", "awk", "builtin", 1, ("text-report:lines", "text-findings:lines"), ("text-report:lines", "text-findings:lines"), False, "light", "awk '{print $1}'", "공백 구분 텍스트 첫 열(커밋 해시 등) 추출", preserves_type=True),
        PipeVertex("s1:head-slice", "head", "builtin", 1, head_lines, head_lines, False, "light", "head -n 10", "상위 10건 슬라이싱(SIGPIPE 조기 종료)", preserves_type=True),
        PipeVertex("s1:python3-project", "python3", "builtin", 1, ("ae01-envelope:json",), ("oss-obj:json",), False, "light", py_project, "표준 라이브러리 맞춤 JSON 요약 투영"),
    ]


def _stage2_self_vertices() -> list[PipeVertex]:
    header_inputs = ("header-path:ndjson", "header-path:lines", "header-path:lines-sorted", "srs-path:lines", "srs-path:lines-sorted")
    return [
        PipeVertex("s2:cli-audit", "cli-audit", "self", 2, ("self-tool-list:ae01-json", "self-tool-list:ndjson", "self-tool-list:lines", "self-tool-list:lines-sorted"), ("ae01-envelope:json",), False, "light", "cli-audit --from-stdin --jobs 4 --timeout 15 --help-contract --broken-pipe --strict --json", "자체 21종 CLI-01~CLI-09 병렬 블랙박스 계약 감사"),
        PipeVertex("s2:cli-matrix-report", "cli-matrix", "self", 2, ("turn-snapshot:ndjson",), ("ae01-envelope:json",), False, "light", "cli-matrix report --from-stdin --json", "매 턴 스냅샷에서 Turn x Tool 실행 매트릭스 집계"),
        PipeVertex("s2:cli-matrix-rubric", "cli-matrix", "self", 2, ("turn-snapshot:ndjson",), ("ae01-envelope:json",), False, "light", "cli-matrix rubric --from-stdin --strict --json", "매 턴 스냅샷 기반 실험 1·2 루브릭 자동 채점"),
        PipeVertex("s2:agent-orchestrator-plan", "agent-orchestrator", "self", 2, ("task-list:ae01-json", "task-list:ndjson", "task-list:lines", "task-list:lines-sorted"), ("task-list:ae01-json", "ae01-envelope:json"), False, "light", "agent-orchestrator plan --from-stdin --json", "Java 25 오케스트레이터 실행 계획 산출"),
        PipeVertex("s2:req-lint-paths", "req-lint", "self", 2, ("srs-path:ndjson", "srs-path:lines", "srs-path:lines-sorted"), ("ae01-envelope:json",), False, "light", "req-lint check --from-stdin --strict --json", "ISO/IEC/IEEE 29148 EARS 요구사항 경로 일괄 린트"),
        PipeVertex("s2:req-lint-doc", "req-lint", "self", 2, ("srs-doc:md",), ("ae01-envelope:json",), False, "light", "req-lint check - --strict --json", "표준 입력 요구사항 마크다운 원문 직접 린트"),
        PipeVertex("s2:source-header-status", "source-header", "self", 2, header_inputs, ("ae01-envelope:json",), False, "light", "source-header status --from-stdin --json", "YAML 머리말 메타데이터·파일 건수 집계"),
        PipeVertex("s2:source-header-lint", "source-header", "self", 2, header_inputs, ("ae01-envelope:json",), False, "light", "source-header lint --from-stdin --json", "YAML 머리말 및 4절 주석 규격 검사"),
        PipeVertex("s2:build-diagrams-dry", "build-diagrams", "self", 2, ("dia-path:lines", "dia-path:lines-sorted"), ("ae01-envelope:json",), False, "light", "build-diagrams --from-stdin --dry-run --json", "다이어그램 렌더링 계획 미리보기"),
        PipeVertex("s2:build-diagrams-render", "build-diagrams", "self", 2, ("dia-path:lines", "dia-path:lines-sorted"), ("ae01-envelope:json",), True, "build", "build-diagrams --from-stdin --json", "Graphviz/Mermaid SVG 실제 렌더링 빌드"),
    ]


def _stage2_oss_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s2:conftest", "conftest", "oss", 2, ("ae01-envelope:json", "oss-obj:json", "gha-doc:yaml", "k8s-doc:yaml"), ("oss-arr:json",), True, "scan", 'conftest test -p "$POLICY_DIR" - --output json', "OPA/Rego 정책 디렉터리 기반 JSON·YAML 게이트"),
        PipeVertex("s2:actionlint", "actionlint", "oss", 2, ("gha-doc:yaml",), ("text-report:lines",), False, "light", "actionlint -", "GitHub Actions 워크플로 정적 검사"),
        PipeVertex("s2:kubeconform", "kubeconform", "oss", 2, ("k8s-doc:yaml",), ("oss-obj:json",), False, "light", "kubeconform -output json", "Kubernetes 매니페스트 스키마 검증"),
        PipeVertex("s2:ruff-stdin", "ruff", "oss", 2, ("py-src:text",), ("oss-arr:json",), False, "light", "ruff check --output-format json -", "Python 정적 린트 JSON 배열 판정"),
        PipeVertex("s2:shellcheck-stdin", "shellcheck", "oss", 2, ("sh-src:text",), ("oss-arr:json",), False, "light", "shellcheck -f json -", "POSIX 셸 정적 분석 JSON 배열 판정"),
        PipeVertex("s2:shfmt-stdin", "shfmt", "oss", 2, ("sh-src:text",), ("text-report:lines",), False, "light", "shfmt -d -", "셸 스크립트 포맷 차이 통합 diff 검사"),
    ]


def _stage3_sink_vertices() -> list[PipeVertex]:
    all_lines = _SORTABLE_LINE_TYPES + _SORTED_LINE_TYPES + _NDJSON_PASSTHROUGH_TYPES
    bat_types = ("ae01-envelope:json", "oss-obj:json", "oss-arr:json", "generic-doc:yaml", "gha-doc:yaml", "k8s-doc:yaml", "srs-doc:md", "py-src:text", "sh-src:text", "text-report:lines", "text-findings:lines")
    doc_lines = all_lines + ("generic-doc:yaml", "srs-doc:md", "py-src:text", "sh-src:text")
    py_gate = "python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get(\"verdict\")); sys.exit(0 if d.get(\"verdict\")==\"PASS\" else 1)'"
    py_ndjson = "python3 -c 'import json,sys; rows=[json.loads(line) for line in sys.stdin if line.strip()]; print(len(rows))'"
    return [
        PipeVertex("s3:jq-ae01-summary", "jq", "oss", 3, ("ae01-envelope:json",), (), False, "light", "jq '{tool, verdict, summary}'", "AE-01 6키 봉투 핵심 판정·요약 추출"),
        PipeVertex("s3:jq-ndjson-brief", "jq", "oss", 3, ("ae01-record:ndjson",), (), False, "light", "jq '{tool, command, verdict}'", "AE-01 NDJSON 레코드별 판정 요약"),
        PipeVertex("s3:jq-obj-keys", "jq", "oss", 3, ("oss-obj:json",), (), False, "light", "jq 'keys'", "JSON 객체 최상위 키 목록 추출"),
        PipeVertex("s3:jq-arr-count", "jq", "oss", 3, ("oss-arr:json",), (), False, "light", "jq 'length'", "JSON 배열 항목 건수 집계"),
        PipeVertex("s3:jq-oss-stream", "jq", "oss", 3, ("oss-stream:ndjson",), (), False, "light", "jq -c '.'", "NDJSON 스트림 압축 포맷 검증"),
        PipeVertex("s3:yq-ae01-summary", "yq", "oss", 3, ("ae01-envelope:json",), (), False, "light", "yq -P '{\"tool\": .tool, \"verdict\": .verdict, \"summary\": .summary}'", "AE-01 핵심 판정·요약 YAML 출력"),
        PipeVertex("s3:bat-view", "bat", "oss", 3, bat_types, (), False, "light", "bat --style plain --paging never", "구문 강조 비대화형 터미널 출력"),
        PipeVertex("s3:wc-count", "wc", "builtin", 3, doc_lines, (), False, "light", "wc -l", "줄·레코드 수 정량 집계"),
        PipeVertex("s3:head-preview", "head", "builtin", 3, doc_lines, (), False, "light", "head -n 20", "컨텍스트 윈도우 보호용 상위 20줄 미리보기"),
        PipeVertex("s3:tail-latest", "tail", "builtin", 3, all_lines + ("generic-doc:yaml",), (), False, "light", "tail -n 20", "최근 끝부분 20줄 레코드 추출"),
        PipeVertex("s3:uniq-freq", "uniq", "builtin", 3, _SORTED_LINE_TYPES, (), False, "light", "uniq -c", "정렬된 스트림 항목 빈도 집계"),
        PipeVertex("s3:python3-verdict-gate", "python3", "builtin", 3, ("ae01-envelope:json",), (), False, "light", py_gate, "AE-01 판정(PASS) 자동 릴리스 게이트"),
        PipeVertex("s3:python3-ndjson-count", "python3", "builtin", 3, ("ae01-record:ndjson", "oss-stream:ndjson"), (), False, "light", py_ndjson, "NDJSON 레코드 파싱 및 건수 검증 게이트"),
    ]


def build_semantic_dag_vertices() -> list[PipeVertex]:
    """Return all wire-format-typed vertices across self, oss, and builtin tiers."""
    return (
        _stage0_self_vertices()
        + _stage0_external_vertices()
        + _stage1_self_and_oss_vertices()
        + _stage1_builtin_vertices()
        + _stage2_self_vertices()
        + _stage2_oss_vertices()
        + _stage3_sink_vertices()
    )


def shared_edge_types(source: PipeVertex, target: PipeVertex) -> tuple[str, ...]:
    """Return sorted shared wire-format types for a strictly forward, non-repeating edge."""
    if source.stage >= target.stage or source.command_name == target.command_name:
        return ()
    accepted = set(dict(target.type_map)) if target.type_map else set(target.in_types)
    return tuple(sorted(set(source.out_types) & accepted))


HEAVY_SCENARIO_EXAMPLES: tuple[dict[str, Any], ...] = (
    {
        "id": "heavy-01-worktree-build-run",
        "category": "빌드 · 격리 실행",
        "tier_combo": "self+oss+builtin",
        "title": "백로그 위상 정렬 → Java 25 격리 워크트리 에이전트 실행 (`agent-orchestrator run`)",
        "why_heavy": "격리 git worktree 생성, Java 25 런타임 기동, AI 세션 스폰 및 태스크당 $1 비용 상한 가드가 동작하는 쓰기 작업입니다.",
        "command": "set -o pipefail; tid=$(work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | jq -er 'select(.verdict == \"PASS\") | .items[0].id // empty') && [ -n \"$tid\" ] && (cd coralstay-software-factory/components/claude-code-agile-hooks && agent-orchestrator plan --json \"$tid\" >/dev/null && agent-orchestrator run \"$tid\")",
        "safety_guard": "`set -o pipefail` + 순차 명령 치환(`tid=$(...)`)으로 `work-order` 종료 코드 `0`·`verdict == PASS` 선확정 후에만 대상 저장소 내 `agent-orchestrator plan --json` 및 `run` 실행(비용 상한 `$1`·타임아웃 30분)",
    },
    {
        "id": "heavy-02-diagram-svg-render",
        "category": "빌드 · 그래픽 렌더링",
        "tier_combo": "self+oss+builtin",
        "title": "다이어그램 원본 탐색·정렬 → 계획 미리보기 후 Graphviz/Mermaid SVG 실제 렌더링 빌드",
        "why_heavy": "외부 Graphviz `dot`·헤드리스 렌더러를 호출해 디스크의 `.svg` 아티팩트를 갱신합니다.",
        "command": "set -o pipefail; find coralstay-software-factory/design -name '*.dot' | sort | build-diagrams --from-stdin --dry-run --json | jq -e 'select(.verdict == \"PASS\") | {verdict, summary}' && find coralstay-software-factory/design -name '*.dot' | sort | build-diagrams --from-stdin --json | jq -e 'select(.verdict == \"PASS\") | {verdict, summary}'",
        "safety_guard": "`set -o pipefail` + `--dry-run --json` 사전 계획 검증(`verdict == PASS`) 통과 후에만 실제 `.svg` 렌더링 수행",
    },
    {
        "id": "heavy-03-central-docs-collect",
        "category": "대용량 수집 · 민감정보 정화",
        "tier_combo": "self+oss+builtin",
        "title": "전 워크스페이스 문서·프롬프트 일괄 수집 → 경로 경계 필터 및 헤더 상태 집계",
        "why_heavy": "33개 저장소의 설계·결정 문서를 전부 스캔해 정화·인덱싱하므로 실행 시간과 디스크 쓰기 비용이 큽니다.",
        "command": "set -o pipefail; central-docs --no-global --json | jq -er 'select(.verdict == \"PASS\") | .items[]?.path // empty' | python3 -c 'import os,sys; root=os.path.realpath(\".\"); out=[p for raw in sys.stdin if raw.strip() and ((p:=os.path.realpath(os.path.expanduser(raw.strip())))==root or p.startswith(root+os.sep))]; sys.exit(1) if not out else print(\"\\n\".join(out))' | source-header status --from-stdin --json | jq -e 'select(.verdict == \"PASS\") | {verdict, summary}'",
        "safety_guard": "`set -o pipefail` + 사전 자가 테스트 실패 시 수집 중단 + 배타 파일 잠금(flock) + 원자적 쓰기(`mkstemp`+`os.replace`) 및 `os.path.realpath` 기반 워크스페이스 경계 검증(`..` 탈출·정규식 메타문자 차단)",
    },
    {
        "id": "heavy-04-security-opa-gate",
        "category": "보안 스캔 · 정책 게이트",
        "tier_combo": "oss+builtin",
        "title": "취약점 스캔(`trivy`) → OPA/Rego 정책(`conftest`) → 실패 닫힘(Fail-Closed) 릴리스 차단",
        "why_heavy": "전체 패키지 취약점 데이터베이스 조회와 파일시스템 전수 스캔이 수반되어 네트워크·디스크 I/O가 큽니다.",
        "command": "set -o pipefail; : \"${POLICY_DIR:?POLICY_DIR is required}\"; trivy fs --format json . | conftest test -p \"$POLICY_DIR\" - --output json | python3 -c 'import json,sys; docs=json.load(sys.stdin); assert isinstance(docs,list) and docs; fails=sum(len(d.get(\"failures\") or []) for d in docs); checks=fails+sum(int(d.get(\"successes\") or 0) for d in docs); sys.exit(0 if checks>0 and fails==0 else 1)'",
        "safety_guard": "`set -o pipefail` + `${POLICY_DIR:?}` 필수 검사 + 평가 규칙 0건·빈 입력·손상 JSON·위반 1건 이상 시 종료 코드 `1`로 즉시 차단(Fail-Closed)",
    },
    {
        "id": "heavy-05-iac-cost-policy",
        "category": "인프라 빌드 · 비용 예측",
        "tier_combo": "oss+builtin",
        "title": "Terraform 계획 정책 검증(`conftest`) 및 클라우드 월간 비용 한도(`infracost v2`) 검사",
        "why_heavy": "클라우드 프로바이더 상태 비교, OPA 정책 평가 및 외부 가격 API 조회가 수반됩니다.",
        "command": "set -o pipefail; : \"${POLICY_DIR:?POLICY_DIR is required}\"; terraform show -json tfplan | conftest test -p \"$POLICY_DIR\" - --output json | python3 -c 'import json,sys; docs=json.load(sys.stdin); assert isinstance(docs,list) and docs; fails=sum(len(d.get(\"failures\") or []) for d in docs); checks=fails+sum(int(d.get(\"successes\") or 0) for d in docs); sys.exit(0 if checks>0 and fails==0 else 1)' && infracost scan . --json | python3 -c 'import json,math,sys; raw=json.load(sys.stdin); val=raw.get(\"total_monthly_cost\"); assert not isinstance(val,bool); cost=float(val); assert math.isfinite(cost) and cost>=0; sys.exit(1 if cost>30 else 0)'",
        "safety_guard": "`set -o pipefail` + `${POLICY_DIR:?}` 필수 + OPA 평가 0건/위반 차단 + `infracost v2` `total_monthly_cost` 누락·`null`·`bool`·`NaN`·음수·월 `$30` 초과 시 즉시 차단(Fail-Closed, exit 1)",
    },
    {
        "id": "heavy-06-ebpf-live-trace",
        "category": "실커널 eBPF 추적",
        "tier_combo": "self+oss+builtin",
        "title": "실커널 eBPF 네트워크·함수 나노초 지연 추적(`krayctl`) → 선단 50건 절단 및 지연 상한 요약",
        "why_heavy": "Linux 커널 BPF 프로브 부착(VM 권한)과 L2 XDP~L7 Uprobe 실시간 계측이 수반됩니다.",
        "command": "set -o pipefail; (krayctl trace --json || [ $? -eq 141 ]) | head -n 50 | jq -se 'if length == 0 then empty else {spans: length, max_ns: ([.[].duration_ns // 0] | max // 0)} end'",
        "safety_guard": "읽기 전용 커널 프로브 추적 + `jq -s` 전단 `head -n 50` 조기 절단(`SIGPIPE 141` 회수) + 빈 스트림·비정상 크래시 차단",
    },
)


def _compute_adjacency(vertices: list[PipeVertex]) -> dict[str, list[dict[str, Any]]]:
    adjacency: dict[str, list[dict[str, Any]]] = {vertex.vertex_id: [] for vertex in vertices}
    for source in vertices:
        for target in vertices:
            shared = shared_edge_types(source, target)
            if shared:
                adjacency[source.vertex_id].append({"to": target.vertex_id, "types": list(shared)})
    return adjacency


def _repeated_command_bits(vertices: list[PipeVertex]) -> dict[str, int]:
    stages_by_command: dict[str, set[int]] = defaultdict(set)
    for vertex in vertices:
        stages_by_command[vertex.command_name].add(vertex.stage)
    repeated = sorted(name for name, stages in stages_by_command.items() if len(stages) >= 2)
    return {name: 1 << index for index, name in enumerate(repeated)}


def _expand_layer_state(
    state: tuple[str, frozenset[str], int, int, bool, int],
    count: int,
    by_id: dict[str, PipeVertex],
    adjacency: dict[str, list[dict[str, Any]]],
    command_bits: dict[str, int],
    layers: dict[int, dict[tuple[str, frozenset[str], int, int, bool, int], int]],
) -> None:
    vertex_id, active_types, command_mask, tier_mask, has_heavy, length = state
    for edge in adjacency[vertex_id]:
        next_vertex = by_id[edge["to"]]
        next_bit = command_bits.get(next_vertex.command_name, 0)
        if next_bit and (command_mask & next_bit):
            continue
        next_types = next_vertex.transition(active_types)
        if next_types is None:
            continue
        next_state = (
            next_vertex.vertex_id,
            next_types,
            command_mask | next_bit,
            tier_mask | TIER_BIT[next_vertex.kind],
            has_heavy or next_vertex.heavy,
            length + 1,
        )
        layers[next_vertex.stage][next_state] += count


def _aggregate_dynamic_layers(
    layers: dict[int, dict[tuple[str, frozenset[str], int, int, bool, int], int]],
    bit_width: int,
) -> dict[str, Any]:
    all_by_mask: dict[str, int] = defaultdict(int)
    light_by_mask: dict[str, int] = defaultdict(int)
    heavy_by_mask: dict[str, int] = defaultdict(int)
    by_length_and_mask: dict[str, dict[str, int]] = {
        str(length): {name: 0 for name in MASK_NAMES.values()} for length in (2, 3, 4)
    }
    for stage in (1, 2, 3):
        for (_, _, _, tier_mask, has_heavy, length), count in layers[stage].items():
            mask_name = MASK_NAMES[tier_mask]
            all_by_mask[mask_name] += count
            by_length_and_mask[str(length)][mask_name] += count
            bucket = heavy_by_mask if has_heavy else light_by_mask
            bucket[mask_name] += count
    return {
        "all_by_mask": all_by_mask,
        "light_by_mask": light_by_mask,
        "heavy_by_mask": heavy_by_mask,
        "by_length_and_mask": by_length_and_mask,
        "dp_state_count": sum(len(layer) for layer in layers.values()),
        "repeated_command_bits": bit_width,
    }


def _compute_bottom_up_dynamic_table(
    vertices: list[PipeVertex],
    adjacency: dict[str, list[dict[str, Any]]],
) -> dict[str, Any]:
    """Run layer-by-layer bottom-up Bitmask Dynamic Programming over the 4-stage DAG."""
    by_id = {vertex.vertex_id: vertex for vertex in vertices}
    command_bits = _repeated_command_bits(vertices)
    layers: dict[int, dict[tuple[str, frozenset[str], int, int, bool, int], int]] = {
        stage: defaultdict(int) for stage in (0, 1, 2, 3)
    }
    for vertex in vertices:
        if vertex.stage == 0:
            initial_state = (
                vertex.vertex_id,
                frozenset(vertex.out_types),
                command_bits.get(vertex.command_name, 0),
                TIER_BIT[vertex.kind],
                vertex.heavy,
                1,
            )
            layers[0][initial_state] += 1
    for stage in (0, 1, 2):
        for state, count in layers[stage].items():
            _expand_layer_state(state, count, by_id, adjacency, command_bits, layers)
    return _aggregate_dynamic_layers(layers, len(command_bits))


def enumerate_all_valid_pipelines(vertices: list[PipeVertex]) -> list[dict[str, Any]]:
    """Independently enumerate every valid type-preserving pipeline for parity proof and live testing."""
    by_id = {vertex.vertex_id: vertex for vertex in vertices}
    adjacency = _compute_adjacency(vertices)
    collected: list[dict[str, Any]] = []

    def walk(
        current: PipeVertex,
        active_types: frozenset[str],
        used_commands: frozenset[str],
        nodes: list[PipeVertex],
        mask: int,
        has_heavy: bool,
    ) -> None:
        if len(nodes) >= 2:
            collected.append({
                "tier": MASK_NAMES[mask],
                "self_anchored": bool(mask & TIER_BIT["self"]),
                "length": len(nodes),
                "heavy": has_heavy,
                "commands": [node.command_name for node in nodes],
                "vertex_ids": [node.vertex_id for node in nodes],
                "pipeline": " | ".join(node.snippet for node in nodes),
                "description": " -> ".join(node.role_ko for node in nodes),
            })
        for edge in adjacency[current.vertex_id]:
            next_vertex = by_id[edge["to"]]
            if next_vertex.command_name in used_commands:
                continue
            next_types = next_vertex.transition(active_types)
            if next_types is None:
                continue
            walk(
                next_vertex,
                next_types,
                used_commands | {next_vertex.command_name},
                [*nodes, next_vertex],
                mask | TIER_BIT[next_vertex.kind],
                has_heavy or next_vertex.heavy,
            )

    for vertex in vertices:
        if vertex.stage == 0:
            walk(
                vertex,
                frozenset(vertex.out_types),
                frozenset({vertex.command_name}),
                [vertex],
                TIER_BIT[vertex.kind],
                vertex.heavy,
            )
    collected.sort(key=lambda item: (item["heavy"], item["length"], item["pipeline"]))
    return collected


def _extract_self_only_paths(enumerated: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [
        {
            "length": item["length"],
            "heavy": item["heavy"],
            "commands": item["commands"],
            "pipeline": item["pipeline"],
            "description": item["description"],
        }
        for item in enumerated
        if item["tier"] == "self"
    ]


def compute_exact_pipeline_summary(vertices: list[PipeVertex]) -> dict[str, Any]:
    """Compute exact pipeline counts via bottom-up Bitmask DP and assemble compact graph payload."""
    adjacency = _compute_adjacency(vertices)
    table_summary = _compute_bottom_up_dynamic_table(vertices, adjacency)
    all_by_mask = table_summary["all_by_mask"]
    light_by_mask = table_summary["light_by_mask"]
    heavy_by_mask = table_summary["heavy_by_mask"]
    enumerated = enumerate_all_valid_pipelines(vertices)
    modeled_commands = {vertex.command_name for vertex in vertices}
    wire_types = {stream_type for vertex in vertices for stream_type in (*vertex.in_types, *vertex.out_types)}
    return {
        "vertex_count": len(vertices),
        "edge_count": sum(len(edges) for edges in adjacency.values()),
        "modeled_command_count": len(modeled_commands),
        "unmodeled_command_count": len(UNMODELED_NON_PIPE_COMMANDS),
        "wire_type_count": len(wire_types),
        "dp_state_count": table_summary["dp_state_count"],
        "repeated_cmd_bit_width": table_summary["repeated_command_bits"],
        "total_all": sum(all_by_mask.values()),
        "total_light": sum(light_by_mask.values()),
        "total_heavy": sum(heavy_by_mask.values()),
        "total_self_anchored": sum(all_by_mask[name] for name in SELF_ANCHORED_MASKS),
        "total_self_anchored_light": sum(light_by_mask[name] for name in SELF_ANCHORED_MASKS),
        "total_self_anchored_heavy": sum(heavy_by_mask[name] for name in SELF_ANCHORED_MASKS),
        "by_mask": {name: all_by_mask[name] for name in MASK_NAMES.values()},
        "light_by_mask": {name: light_by_mask[name] for name in MASK_NAMES.values()},
        "heavy_by_mask": {name: heavy_by_mask[name] for name in MASK_NAMES.values()},
        "by_length_and_mask": table_summary["by_length_and_mask"],
        "self_only_paths": _extract_self_only_paths(enumerated),
        "heavy_examples": list(HEAVY_SCENARIO_EXAMPLES),
        "unmodeled_commands": list(UNMODELED_NON_PIPE_COMMANDS),
        "graph": {
            "stages": STAGE_LABELS,
            "vertices": [vertex.to_dict() for vertex in vertices],
            "adjacency": adjacency,
        },
    }
