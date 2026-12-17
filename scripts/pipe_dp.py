#!/usr/bin/env python3
# ---
# title: pipe-dp
# description: 76종 명령줄 도구 11종 시맨틱 타입 기반 4단계 DAG 비트마스크 다이나믹 프로그래밍 파이프 경로 산출 엔진
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] 수작업 시나리오 6종만으로는 자체 제작 17종·외부 고정 39종·운영체제 기본 20종이 이루는 실제 조합 공간과
#   무거운 빌드·스캔 파이프라인 경계를 객관적으로 파악할 수 없다. 정밀 11종 타입을 가진 4단계 단방향 비순환 그래프
#   (DAG) 위에서 비트마스크 다이나믹 프로그래밍으로 모든 유효 파이프 경로 수를 결정론적으로 산출한다.
#   참고 표준: engineering-baselines 03-unified-help-and-io-spec.md, ISO/IEC/IEEE 29148, SWEBOK V4.0a Ch 04.
# [동작] 입력: 정적 타입 부여된 4단계 명령 정점 목록 →
#   처리: 타입 교집합 간선 생성 → 중복 명령 금지 단순 경로 집계 및 비트마스크 DP(self/oss/builtin 3비트) 계산 →
#   출력: 계층 조합별·길이별·경량/무거움별 정확 가짓수 표, 자체 단독 전수 경로, 무거운 빌드 대표 예시, 압축 DAG 그래프.
# [확인] tests/test_cli_showcase.py(DP 합계와 전수 전개 건수 일치 불변식), ruff check, arch-fitness.py --strict,
#   source-header lint --strict로 검증한다.
# [한계] 같은 명령을 2회 이상 반복 호출하는 순환 조합(예: grep | sort | grep)은 무의미한 폭발을 막기 위해 제외한다.

"""Bitmask Stage-DAG Dynamic Programming engine for typed CLI pipe path enumeration."""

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
STAGE_LABELS: dict[int, str] = {
    0: "Stage 0 · 원천 생성 (Source)",
    1: "Stage 1 · 필터·추출·변환 (Transform)",
    2: "Stage 2 · 검증·계획·빌드 (Verify / Plan / Build)",
    3: "Stage 3 · 집계·요약·표시 (Sink / Aggregate)",
}


@dataclass(frozen=True)
class PipeVertex:
    """Typed, stage-assigned command vertex in the 4-stage pipe DAG."""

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

    def to_dict(self) -> dict[str, Any]:
        """Serialize vertex metadata for compact client-side pipeline exploration."""
        return {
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
        }


def _stage0_self_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s0:cli-catalog", "cli-catalog", "self", 0, (), ("exec-tool-list", "json-envelope", "ndjson-stream"), False, "light", "cli-catalog list --kind self --json", "자체 제작 도구 카탈로그 조회"),
        PipeVertex("s0:dev-toolchain-tools", "dev-toolchain", "self", 0, (), ("exec-tool-list", "status-report", "json-envelope"), False, "light", "dev-toolchain tools status --json", "bin 심볼릭 링크 도구 상태 조회"),
        PipeVertex("s0:dev-toolchain-ws", "dev-toolchain", "self", 0, (), ("repo-path-list", "status-report", "json-envelope"), False, "light", "dev-toolchain workspace status --json", "워크스페이스 저장소 배치·담당 조회"),
        PipeVertex("s0:work-order", "work-order", "self", 0, (), ("task-list", "json-envelope", "ndjson-stream"), False, "light", "work-order --dry-run --json <repo>", "백로그 의존 그래프 위상 정렬"),
        PipeVertex("s0:source-header-md", "source-header", "self", 0, (), ("markdown-path-list", "ndjson-stream", "json-envelope"), False, "light", "source-header status --format ndjson <docs-dir>", "문서 파일 머리말 상태 스트리밍"),
        PipeVertex("s0:source-header-src", "source-header", "self", 0, (), ("source-path-list", "ndjson-stream", "json-envelope"), False, "light", "source-header status --format ndjson <src-dir>", "소스 파일 머리말 상태 스트리밍"),
        PipeVertex("s0:eng-standards", "eng-standards", "self", 0, (), ("markdown-path-list", "audit-report", "ndjson-stream", "json-envelope"), False, "light", "eng-standards list --format ndjson", "공학 표준 문서 목록 조회"),
        PipeVertex("s0:troubleshooting", "troubleshooting", "self", 0, (), ("markdown-path-list", "audit-report", "ndjson-stream", "json-envelope"), False, "light", "troubleshooting search '<query>' --format ndjson", "근본 원인 분석 기록 검색"),
        PipeVertex("s0:upkeep-runbooks", "upkeep", "self", 0, (), ("markdown-path-list", "ndjson-stream", "json-envelope"), False, "light", "upkeep runbooks --format ndjson", "운영 런북 목록 조회"),
        PipeVertex("s0:upkeep-scripts", "upkeep", "self", 0, (), ("source-path-list", "ndjson-stream", "json-envelope"), False, "light", "upkeep scripts --format ndjson", "운영 스크립트 목록 조회"),
        PipeVertex("s0:upkeep-status", "upkeep", "self", 0, (), ("status-report", "audit-report", "json-envelope"), False, "light", "upkeep status --json", "운영 규칙 동기화·보안 점검"),
        PipeVertex("s0:ck", "ck", "self", 0, (), ("repo-path-list", "status-report", "json-envelope", "ndjson-stream"), False, "light", "ck ls --json", "전 저장소 세션 체크포인트 조회"),
        PipeVertex("s0:central-docs-find", "central-docs", "self", 0, (), ("markdown-path-list", "status-report", "json-envelope"), False, "light", "central-docs --find '<keyword>' --json", "중앙 문서 아카이브 키워드 검색"),
        PipeVertex("s0:central-docs-collect", "central-docs", "self", 0, (), ("markdown-path-list", "status-report", "json-envelope"), True, "scan", "central-docs --json", "전 워크스페이스 문서·프롬프트 일괄 수집"),
        PipeVertex("s0:krayctl-proto", "krayctl", "self", 0, (), ("status-report", "json-envelope"), False, "light", "krayctl proto list --json", "eBPF 22종 프로토콜 분석기 목록 조회"),
        PipeVertex("s0:krayctl-trace", "krayctl", "self", 0, (), ("ndjson-stream", "status-report"), True, "kernel", "krayctl trace --format ndjson", "실커널 eBPF 패킷·함수 실시간 추적"),
        PipeVertex("s0:git-commit-tool", "git-commit-tool", "self", 0, (), ("status-report", "json-envelope"), False, "light", "git-commit-tool status --json <repo>", "커밋 훅 설치 상태 점검"),
        PipeVertex("s0:agile-hooks-install", "agile-hooks-install", "self", 0, (), ("status-report", "json-envelope"), False, "light", "agile-hooks-install status --json", "애자일·TDD 훅 설치 상태 점검"),
        PipeVertex("s0:dev-toolchain-uninstall", "dev-toolchain-uninstall", "self", 0, (), ("status-report", "json-envelope"), True, "write", "dev-toolchain-uninstall --dry-run --yes --json", "런타임 제거 시뮬레이션 미리보기"),
        PipeVertex("s0:build-diagrams-dry", "build-diagrams", "self", 0, (), ("diagram-path-list", "json-envelope", "ndjson-stream"), False, "light", "build-diagrams --dry-run --format ndjson", "다이어그램 빌드 대상 미리보기"),
    ]


def _stage0_external_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s0:rg-md", "rg", "oss", 0, (), ("markdown-path-list", "text-lines"), False, "light", "rg -l --glob '*.md' '<pattern>' <dir>", "정규식 일치 마크다운 경로 초고속 검색"),
        PipeVertex("s0:rg-src", "rg", "oss", 0, (), ("source-path-list", "text-lines"), False, "light", "rg -l --glob '*.py' '<pattern>' <dir>", "정규식 일치 소스 경로 초고속 검색"),
        PipeVertex("s0:backlog", "backlog", "oss", 0, (), ("task-list", "text-lines"), False, "light", "backlog task list --plain", "백로그 태스크 목록 조회"),
        PipeVertex("s0:tokei", "tokei", "oss", 0, (), ("json-envelope", "status-report"), False, "light", "tokei --output json <dir>", "언어별 코드 줄 수 JSON 집계"),
        PipeVertex("s0:gh", "gh", "oss", 0, (), ("json-envelope", "text-lines"), True, "network", "gh repo list --json name,url", "GitHub 원격 저장소·PR 목록 조회"),
        PipeVertex("s0:trivy", "trivy", "oss", 0, (), ("json-envelope", "audit-report"), True, "scan", "trivy fs --format json <dir>", "취약점·설정 오류·SBOM 보안 스캔"),
        PipeVertex("s0:gitleaks", "gitleaks", "oss", 0, (), ("json-envelope", "audit-report"), True, "scan", "gitleaks detect --report-format json --report-path -", "Git 이력 비밀정보 유출 스캔"),
        PipeVertex("s0:checkov", "checkov", "oss", 0, (), ("json-envelope", "audit-report"), True, "scan", "checkov -d <dir> -o json", "인프라 코드(IaC) 보안 정적 분석"),
        PipeVertex("s0:terraform-plan", "terraform", "oss", 0, (), ("json-envelope", "status-report"), True, "build", "terraform show -json tfplan", "Terraform 실행 계획 JSON 추출"),
        PipeVertex("s0:infracost", "infracost", "oss", 0, (), ("json-envelope", "status-report"), True, "network", "infracost breakdown --path <dir> --format json", "클라우드 비용 예측 JSON 산출"),
        PipeVertex("s0:hyperfine", "hyperfine", "oss", 0, (), ("json-envelope", "status-report"), True, "build", "hyperfine --export-json - '<cmd>'", "명령줄 실행 시간 통계 벤치마크"),
        PipeVertex("s0:k6", "k6", "oss", 0, (), ("ndjson-stream", "status-report"), True, "build", "k6 run --out json=- script.js", "부하 테스트 지표 스트리밍"),
        PipeVertex("s0:tflint", "tflint", "oss", 0, (), ("json-envelope", "audit-report"), True, "scan", "tflint --format json", "Terraform 정적 린트"),
        PipeVertex("s0:terraform-docs", "terraform-docs", "oss", 0, (), ("markdown-doc", "text-lines"), True, "build", "terraform-docs markdown <dir>", "Terraform 모듈 마크다운 생성"),
        PipeVertex("s0:podman", "podman", "oss", 0, (), ("json-envelope", "status-report"), True, "build", "podman ps --format json", "OCI 컨테이너 런타임 상태 조회"),
        PipeVertex("s0:find-md", "find", "builtin", 0, (), ("markdown-path-list", "text-lines"), False, "light", "find <dir> -name '*.md'", "마크다운 파일 경로 트리 탐색"),
        PipeVertex("s0:find-src", "find", "builtin", 0, (), ("source-path-list", "text-lines"), False, "light", "find <dir> -name '*.py'", "소스 파일 경로 트리 탐색"),
        PipeVertex("s0:find-dia", "find", "builtin", 0, (), ("diagram-path-list", "text-lines"), False, "light", "find <dir> -name '*.dot' -o -name '*.mmd'", "다이어그램 원본 파일 탐색"),
        PipeVertex("s0:git-diff", "git", "builtin", 0, (), ("source-path-list", "markdown-path-list", "text-lines"), False, "light", "git diff --name-only HEAD~1", "최근 변경 파일 경로 목록 추출"),
        PipeVertex("s0:cat-md", "cat", "builtin", 0, (), ("markdown-doc", "text-lines"), False, "light", "cat specs/SRS.md", "마크다운 요구사항 원문 스트리밍"),
        PipeVertex("s0:cat-sh", "cat", "builtin", 0, (), ("shell-script", "text-lines"), False, "light", "cat install.sh", "셸 스크립트 원문 스트리밍"),
        PipeVertex("s0:cat-py", "cat", "builtin", 0, (), ("python-source", "text-lines"), False, "light", "cat scripts/build_site.py", "Python 소스 원문 스트리밍"),
        PipeVertex("s0:cat-yml", "cat", "builtin", 0, (), ("yaml-doc", "text-lines"), False, "light", "cat .github/workflows/ci.yml", "YAML 설정 원문 스트리밍"),
        PipeVertex("s0:ls-bin", "ls", "builtin", 0, (), ("exec-tool-list", "text-lines"), False, "light", "ls ~/githubs/bin", "등록 명령줄 도구 목록 조회"),
        PipeVertex("s0:printf-tools", "printf", "builtin", 0, (), ("exec-tool-list", "task-list", "text-lines"), False, "light", "printf '%s\\n' req-lint source-header", "명령·태스크 식별자 직접 주입"),
    ]


def _stage1_transform_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s1:cli-catalog-show", "cli-catalog", "self", 1, ("exec-tool-list",), ("exec-tool-list", "json-envelope", "ndjson-stream"), False, "light", "cli-catalog show --from-stdin --json", "명령별 규격·파이프 메타데이터 보강"),
        PipeVertex("s1:jq-md-paths", "jq", "oss", 1, ("markdown-path-list",), ("markdown-path-list", "text-lines"), False, "light", "jq -r '.items[]?.path // .path // empty'", "JSON/NDJSON에서 문서 경로 추출"),
        PipeVertex("s1:jq-src-paths", "jq", "oss", 1, ("source-path-list",), ("source-path-list", "text-lines"), False, "light", "jq -r '.items[]?.path // .path // empty'", "JSON/NDJSON에서 소스 경로 추출"),
        PipeVertex("s1:jq-tools", "jq", "oss", 1, ("exec-tool-list",), ("exec-tool-list", "text-lines"), False, "light", "jq -r '.items[]?.cmd // .cmd // empty'", "JSON/NDJSON에서 명령 이름 추출"),
        PipeVertex("s1:jq-tasks", "jq", "oss", 1, ("task-list",), ("task-list", "text-lines"), False, "light", "jq -r '.items[]?.id // .id // empty'", "JSON/NDJSON에서 태스크 ID 추출"),
        PipeVertex("s1:yq-yaml", "yq", "oss", 1, ("json-envelope", "status-report", "audit-report"), ("yaml-doc", "json-envelope"), False, "light", "yq -P", "JSON 봉투를 YAML 문서로 변환"),
        PipeVertex("s1:fzf-pick", "fzf", "oss", 1, ("markdown-path-list", "source-path-list", "exec-tool-list", "task-list"), ("markdown-path-list", "source-path-list", "exec-tool-list", "task-list"), True, "interactive", "fzf --multi", "대화형 퍼지 필터로 대상 선별"),
        PipeVertex("s1:grep", "grep", "builtin", 1, ("markdown-path-list", "source-path-list", "diagram-path-list", "exec-tool-list", "task-list", "ndjson-stream"), ("markdown-path-list", "source-path-list", "diagram-path-list", "exec-tool-list", "task-list", "ndjson-stream"), False, "light", "grep -E '<pattern>'", "정규식 조건 일치 행 필터링"),
        PipeVertex("s1:sort", "sort", "builtin", 1, ("markdown-path-list", "source-path-list", "diagram-path-list", "exec-tool-list", "task-list"), ("markdown-path-list", "source-path-list", "diagram-path-list", "exec-tool-list", "task-list"), False, "light", "sort -u", "결정론적 사전순 정렬·중복 제거"),
        PipeVertex("s1:sed", "sed", "builtin", 1, ("markdown-path-list", "source-path-list", "markdown-doc"), ("markdown-path-list", "source-path-list", "markdown-doc"), False, "light", "sed 's|^./||'", "경로 접두·문자열 스트림 정제"),
        PipeVertex("s1:awk", "awk", "builtin", 1, ("exec-tool-list", "task-list", "source-path-list", "markdown-path-list"), ("exec-tool-list", "task-list", "source-path-list", "markdown-path-list"), False, "light", "awk '{print $1}'", "열 단위 식별자 추출"),
        PipeVertex("s1:head", "head", "builtin", 1, ("markdown-path-list", "source-path-list", "exec-tool-list", "task-list", "ndjson-stream"), ("markdown-path-list", "source-path-list", "exec-tool-list", "task-list", "ndjson-stream"), False, "light", "head -n 10", "상위 N건 슬라이싱(SIGPIPE 조기 종료)"),
        PipeVertex("s1:python3-filter", "python3", "builtin", 1, ("json-envelope", "ndjson-stream", "audit-report", "status-report"), ("json-envelope",), False, "light", "python3 -c 'import json,sys; ...'", "표준 라이브러리 맞춤 JSON 필터·가공"),
    ]


def _stage2_and_stage3_vertices() -> list[PipeVertex]:
    return [
        PipeVertex("s2:cli-audit", "cli-audit", "self", 2, ("exec-tool-list",), ("audit-report", "json-envelope"), False, "light", "cli-audit --from-stdin --help-contract --broken-pipe --strict --json", "CLI-01~CLI-09 블랙박스 계약 감사"),
        PipeVertex("s2:agent-orchestrator-plan", "agent-orchestrator", "self", 2, ("task-list",), ("task-list", "status-report", "json-envelope"), False, "light", "agent-orchestrator plan --from-stdin --json", "Java 25 오케스트레이터 실행 계획 산출"),
        PipeVertex("s2:req-lint", "req-lint", "self", 2, ("markdown-path-list", "markdown-doc"), ("audit-report", "json-envelope"), False, "light", "req-lint check --from-stdin --strict --json", "ISO/IEC/IEEE 29148 EARS 요구사항 린트"),
        PipeVertex("s2:source-header-lint", "source-header", "self", 2, ("source-path-list", "markdown-path-list"), ("audit-report", "json-envelope"), False, "light", "source-header lint --from-stdin --json", "YAML 머리말 및 4절 주석 규격 검사"),
        PipeVertex("s2:build-diagrams-dry", "build-diagrams", "self", 2, ("diagram-path-list",), ("diagram-path-list", "json-envelope", "ndjson-stream"), False, "light", "build-diagrams --from-stdin --dry-run --json", "다이어그램 렌더링 계획 미리보기"),
        PipeVertex("s2:build-diagrams-render", "build-diagrams", "self", 2, ("diagram-path-list",), ("diagram-path-list", "json-envelope"), True, "build", "build-diagrams --from-stdin --json", "Graphviz/Mermaid SVG 실제 렌더링 빌드"),
        PipeVertex("s2:conftest", "conftest", "oss", 2, ("json-envelope", "yaml-doc", "audit-report", "status-report"), ("audit-report", "json-envelope"), False, "light", "conftest test - --output json", "OPA/Rego 정책 기반 JSON·YAML 게이트"),
        PipeVertex("s2:actionlint", "actionlint", "oss", 2, ("yaml-doc",), ("audit-report", "text-lines"), False, "light", "actionlint -", "GitHub Actions 워크플로 정적 검사"),
        PipeVertex("s2:kubeconform", "kubeconform", "oss", 2, ("yaml-doc",), ("audit-report", "json-envelope"), False, "light", "kubeconform -output json", "Kubernetes 매니페스트 스키마 검증"),
        PipeVertex("s2:ruff-stdin", "ruff", "oss", 2, ("python-source",), ("audit-report", "json-envelope"), False, "light", "ruff check --output-format json -", "Python 정적 린트 JSON 판정"),
        PipeVertex("s2:shellcheck-stdin", "shellcheck", "oss", 2, ("shell-script",), ("audit-report", "json-envelope"), False, "light", "shellcheck -f json -", "POSIX 셸 정적 분석 JSON 판정"),
        PipeVertex("s2:shfmt-stdin", "shfmt", "oss", 2, ("shell-script",), ("shell-script", "text-lines"), False, "light", "shfmt -d -", "셸 스크립트 포맷 차이 검사"),
        PipeVertex("s3:jq-summary", "jq", "oss", 3, ("json-envelope", "audit-report", "status-report", "ndjson-stream"), (), False, "light", "jq '{tool, verdict, summary}'", "핵심 판정·요약 JSON 압축 추출"),
        PipeVertex("s3:yq-sink", "yq", "oss", 3, ("json-envelope", "audit-report", "status-report"), (), False, "light", "yq -P", "최종 보고서 YAML 변환 출력"),
        PipeVertex("s3:bat-view", "bat", "oss", 3, ("json-envelope", "yaml-doc", "audit-report", "status-report", "markdown-doc", "shell-script"), (), False, "light", "bat --style plain", "구문 강조 터미널 뷰어 출력"),
        PipeVertex("s3:wc-count", "wc", "builtin", 3, ("ndjson-stream", "markdown-path-list", "source-path-list", "diagram-path-list", "exec-tool-list", "task-list", "text-lines", "json-envelope", "audit-report"), (), False, "light", "wc -l", "결과 건수·줄 수 정량 집계"),
        PipeVertex("s3:head-preview", "head", "builtin", 3, ("ndjson-stream", "markdown-path-list", "source-path-list", "exec-tool-list", "task-list", "text-lines", "json-envelope", "audit-report"), (), False, "light", "head -n 20", "컨텍스트 윈도우 보호용 앞부분 미리보기"),
        PipeVertex("s3:tail-latest", "tail", "builtin", 3, ("ndjson-stream", "markdown-path-list", "source-path-list", "text-lines", "audit-report"), (), False, "light", "tail -n 20", "최근 끝부분 레코드 추출"),
        PipeVertex("s3:uniq-freq", "uniq", "builtin", 3, ("markdown-path-list", "source-path-list", "exec-tool-list", "task-list", "text-lines"), (), False, "light", "uniq -c", "항목 빈도 집계"),
        PipeVertex("s3:python3-gate", "python3", "builtin", 3, ("json-envelope", "audit-report", "status-report", "ndjson-stream"), (), False, "light", "python3 -c 'import json,sys; ...'", "맞춤 합격 게이트 판정(exit 0/1)"),
    ]


def build_semantic_dag_vertices() -> list[PipeVertex]:
    """Return all typed, stage-assigned vertices across self, oss, and builtin tiers."""
    return (
        _stage0_self_vertices()
        + _stage0_external_vertices()
        + _stage1_transform_vertices()
        + _stage2_and_stage3_vertices()
    )


def shared_edge_types(source: PipeVertex, target: PipeVertex) -> tuple[str, ...]:
    """Return sorted shared semantic pipe types for a strictly forward, non-repeating edge."""
    if source.stage >= target.stage or source.command_name == target.command_name:
        return ()
    return tuple(sorted(set(source.out_types) & set(target.in_types)))


HEAVY_SCENARIO_EXAMPLES: tuple[dict[str, Any], ...] = (
    {
        "id": "heavy-01-worktree-build-run",
        "category": "빌드 · 격리 실행",
        "tier_combo": "self+oss+builtin",
        "title": "백로그 위상 정렬 → Java 25 격리 워크트리 에이전트 실행 (`agent-orchestrator run`)",
        "why_heavy": "격리 git worktree 생성, Java 25 런타임 기동, AI 세션 스폰 및 태스크당 $1 비용 상한 가드가 동작하는 쓰기 작업입니다.",
        "command": "work-order --dry-run --json <repo> | jq -r '.items[0].id' | xargs -I{} agent-orchestrator run {}",
        "safety_guard": "실행 전 `agent-orchestrator plan --from-stdin --json`으로 순서 검증, 비용 상한 `$1`·타임아웃 30분 하드 게이트 적용",
    },
    {
        "id": "heavy-02-diagram-svg-render",
        "category": "빌드 · 그래픽 렌더링",
        "tier_combo": "self+builtin",
        "title": "변경된 다이어그램 원본 탐색 → Graphviz/Mermaid SVG 실제 렌더링 빌드",
        "why_heavy": "외부 Graphviz `dot`·헤드리스 브라우저(`mermaid-cli`)를 호출해 디스크의 `.svg` 아티팩트를 갱신합니다.",
        "command": "find coralstay-software-factory/design -name '*.dot' | sort -u | build-diagrams --from-stdin --json | jq '{verdict, summary}'",
        "safety_guard": "`--dry-run --json`으로 대상 파일과 예정 산출물을 먼저 미리보기 후 실제 렌더링 수행",
    },
    {
        "id": "heavy-03-central-docs-collect",
        "category": "대용량 수집 · 민감정보 정화",
        "tier_combo": "self+oss",
        "title": "전 워크스페이스 문서·프롬프트 일괄 수집 → 요구사항·헤더 연쇄 감사",
        "why_heavy": "31개 저장소와 글로벌 AI 세션 기록을 전부 스캔해 정화·인덱싱하므로 실행 시간과 디스크 쓰기 비용이 큽니다.",
        "command": "central-docs --json | jq -r '.items[].path' | source-header lint --from-stdin --json | jq '{verdict, summary}'",
        "safety_guard": "사전 자가 테스트 실패 시 수집 중단, 배타 파일 잠금(flock) 및 원자적 스냅샷 교체 적용",
    },
    {
        "id": "heavy-04-security-opa-gate",
        "category": "보안 스캔 · 정책 게이트",
        "tier_combo": "self+oss+builtin",
        "title": "취약점·비밀정보 스캔(`trivy` / `gitleaks`) → OPA 정책(`conftest`) → 파이썬 릴리스 차단",
        "why_heavy": "전체 Git 이력 및 패키지 취약점 DB를 전수 스캔하므로 네트워크·디스크 I/O가 큽니다.",
        "command": "trivy fs --format json . | conftest test - --output json | jq '{failures: length}'",
        "safety_guard": "읽기 전용 스캔이나 결과를 종료 코드 `1` 릴리스 차단 게이트로 연결해 비밀·CVE 유출 차단",
    },
    {
        "id": "heavy-05-iac-cost-policy",
        "category": "인프라 빌드 · 비용 예측",
        "tier_combo": "oss+builtin",
        "title": "Terraform 실행 계획 추출 → OPA 보안 정책 검증 및 클라우드 월간 비용 한도 검사",
        "why_heavy": "클라우드 프로바이더 플러그인 초기화·상태 비교 및 외부 가격 API 조회가 수반됩니다.",
        "command": "terraform show -json tfplan | conftest test - --output json | jq '.'",
        "safety_guard": "월 $30 비용 상한 초과 또는 보안 정책 위반 시 `terraform apply` 진입 전 자동 차단",
    },
    {
        "id": "heavy-06-ebpf-live-trace",
        "category": "실커널 eBPF 추적",
        "tier_combo": "self+oss+builtin",
        "title": "실커널 eBPF 네트워크·함수 실시간 추적(`krayctl`) → 줄바꿈 구분 JSON 스트리밍 필터",
        "why_heavy": "Linux 커널 BPF 프로브 부착(VM 권한)과 연속 스트림 출력이 발생하며 종료 시까지 무한 실행됩니다.",
        "command": "krayctl trace --format ndjson | grep -E 'HTTP|TLS' | head -n 50 | jq '{proto, latency_ms}'",
        "safety_guard": "건별 `flush=True` 스트리밍 + `head -n 50`으로 컨텍스트 예산 제한 시 `SIGPIPE(141)`로 즉시 회수",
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


def _record_dynamic_path(
    path_nodes: list[PipeVertex],
    mask: int,
    has_heavy: bool,
    buckets: dict[str, Any],
) -> None:
    length = len(path_nodes)
    mask_name = MASK_NAMES[mask]
    buckets["all_by_mask"][mask_name] += 1
    buckets["by_length_and_mask"][str(length)][mask_name] += 1
    target_bucket = buckets["heavy_by_mask"] if has_heavy else buckets["light_by_mask"]
    target_bucket[mask_name] += 1
    if mask == TIER_BIT["self"]:
        buckets["self_only_paths"].append({
            "length": length,
            "heavy": has_heavy,
            "commands": [node.command_name for node in path_nodes],
            "pipeline": " | ".join(node.snippet for node in path_nodes),
            "description": " -> ".join(node.role_ko for node in path_nodes),
        })


def _format_summary_payload(
    vertices: list[PipeVertex],
    adjacency: dict[str, list[dict[str, Any]]],
    buckets: dict[str, Any],
) -> dict[str, Any]:
    all_by_mask = buckets["all_by_mask"]
    light_by_mask = buckets["light_by_mask"]
    heavy_by_mask = buckets["heavy_by_mask"]
    self_only_paths = sorted(
        buckets["self_only_paths"],
        key=lambda item: (item["heavy"], item["length"], item["pipeline"]),
    )
    return {
        "vertex_count": len(vertices),
        "edge_count": sum(len(edges) for edges in adjacency.values()),
        "total_all": sum(all_by_mask.values()),
        "total_light": sum(light_by_mask.values()),
        "total_heavy": sum(heavy_by_mask.values()),
        "total_self_anchored": sum(all_by_mask[name] for name in SELF_ANCHORED_MASKS),
        "total_self_anchored_light": sum(light_by_mask[name] for name in SELF_ANCHORED_MASKS),
        "total_self_anchored_heavy": sum(heavy_by_mask[name] for name in SELF_ANCHORED_MASKS),
        "by_mask": {name: all_by_mask[name] for name in MASK_NAMES.values()},
        "light_by_mask": {name: light_by_mask[name] for name in MASK_NAMES.values()},
        "heavy_by_mask": {name: heavy_by_mask[name] for name in MASK_NAMES.values()},
        "by_length_and_mask": buckets["by_length_and_mask"],
        "self_only_paths": self_only_paths,
        "heavy_examples": list(HEAVY_SCENARIO_EXAMPLES),
        "graph": {
            "stages": STAGE_LABELS,
            "vertices": [vertex.to_dict() for vertex in vertices],
            "adjacency": adjacency,
        },
    }


def compute_exact_pipeline_summary(vertices: list[PipeVertex]) -> dict[str, Any]:
    """Compute exact simple-path counts by tier bitmask, pipe length, and light/heavy weight."""
    by_id = {vertex.vertex_id: vertex for vertex in vertices}
    adjacency = _compute_adjacency(vertices)
    buckets: dict[str, Any] = {
        "all_by_mask": defaultdict(int),
        "light_by_mask": defaultdict(int),
        "heavy_by_mask": defaultdict(int),
        "by_length_and_mask": {
            str(length): {name: 0 for name in MASK_NAMES.values()} for length in (2, 3, 4)
        },
        "self_only_paths": [],
    }

    def traverse(
        current: PipeVertex,
        used_commands: frozenset[str],
        path_nodes: list[PipeVertex],
        mask: int,
        has_heavy: bool,
    ) -> None:
        if len(path_nodes) >= 2:
            _record_dynamic_path(path_nodes, mask, has_heavy, buckets)
        for edge in adjacency[current.vertex_id]:
            next_vertex = by_id[edge["to"]]
            if next_vertex.command_name in used_commands:
                continue
            traverse(
                next_vertex,
                used_commands | {next_vertex.command_name},
                [*path_nodes, next_vertex],
                mask | TIER_BIT[next_vertex.kind],
                has_heavy or next_vertex.heavy,
            )

    for vertex in vertices:
        if vertex.stage == 0:
            traverse(vertex, frozenset({vertex.command_name}), [vertex], TIER_BIT[vertex.kind], vertex.heavy)
    return _format_summary_payload(vertices, adjacency, buckets)
