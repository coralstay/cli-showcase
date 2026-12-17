#!/usr/bin/env python3
# ---
# title: site-data
# description: 단일 정본 카탈로그에서 정적 쇼케이스 데이터 조립 · 경로 살균 · 자산 및 보안 무결성 검증 순수 코어
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] 정적 웹사이트 데이터 생성 로직과 검증 규칙을 명령줄 셸 입출력에서 분리해(Functional Core, Imperative Shell),
#   카탈로그 불일치·로컬 홈 경로 유출·누락된 움직이는 이미지·OWASP ASVS 정적 보안 위반을 결정론적으로 검증한다.
#   참고 표준: ISO/IEC/IEEE 29148(SRS/RTM), OWASP ASVS v5.0.0, engineering-baselines 02/03 CLI 표준.
# [동작] 입력: bin-cli-catalog.json 사전 · 캡처된 실측 JSON 샘플 · docs/ 파일 목록 →
#   처리: 로컬 사용자 경로 살균(`/Users/<user>` -> `~`), 3계층 도구 정규화, 파이프 호환 매트릭스 계산, 자산·보안 검증 →
#   출력: 결정론적으로 정렬된 데이터 사전 및 검증 Finding 목록.
# [확인] tests/test_cli_showcase.py(TEST-001~TEST-010), ruff check, arch-fitness.py --strict, source-header lint --strict.
# [한계] 정적 소스 분석과 파일 메타데이터(GIF89a 매직 바이트·크기)를 검증하며 브라우저 시각 렌더링 픽셀은 검사하지 않는다.

"""Pure functional core for cli-showcase dataset assembly, sanitization, and verification."""

from __future__ import annotations

import json
import re
from collections.abc import Mapping, Sequence
from pathlib import Path
from typing import Any

from pipe_dp import build_semantic_dag_vertices, compute_exact_pipeline_summary

SCHEMA_VERSION = 1
MAX_GIF_BYTES = 4 * 1024 * 1024
MIN_GIF_BYTES = 1024
_HOME_PATH_PATTERN = re.compile(r"/(?:Users|home)/[A-Za-z0-9._-]+")
_EXTERNAL_RESOURCE_PATTERN = re.compile(
    r"""(?:src|href)\s*=\s*["']https?://""",
    re.IGNORECASE,
)
_INNER_HTML_PATTERN = re.compile(r"\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b")
_INLINE_HANDLER_PATTERN = re.compile(r"\son[a-z]+\s*=", re.IGNORECASE)

SCENARIO_DEFINITIONS: tuple[dict[str, Any], ...] = (
    {
        "id": "01-catalog-audit",
        "order": 1,
        "title": "단일 정본 도구 자가 탐색 및 9대 계약 전수 감사",
        "ai_capability": "인공지능 에이전트가 기억에 의존하지 않고 사용 가능한 도구를 조회한 뒤, 모든 자체 도구의 도움말·스키마·파이프 끊김 안전성을 블랙박스로 자동 검증합니다.",
        "command": "cli-catalog list --kind self --json | jq -r '.items[:5][].cmd' | cli-audit --from-stdin --jobs 4 --help-contract --broken-pipe --strict --json | jq '{tool, verdict, summary}'",
        "full_audit_command": "cli-audit --catalog --help-contract --strict --json",
        "tools": ["cli-catalog", "jq", "cli-audit"],
        "pipe_types": ["tool-list", "audit-report"],
        "gif_path": "assets/gifs/01-catalog-audit.gif",
        "tape_path": "tapes/01-catalog-audit.tape",
    },
    {
        "id": "02-work-order-plan",
        "order": 2,
        "title": "백로그 의존 그래프 위상 정렬 → 에이전트 실행 계획 자동 조립",
        "ai_capability": "열린 태스크의 선행 의존 관계를 위상 정렬한 뒤, 표준 파이프로 Java 25 오케스트레이터에 넘겨 병렬·순차 실행 계획을 즉시 산출합니다.",
        "command": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json | jq '{tool, command, verdict, summary, items: .items[:4]}'",
        "full_audit_command": "work-order --dry-run --json coralstay-software-factory/components/claude-code-agile-hooks | agent-orchestrator plan --from-stdin --json",
        "tools": ["work-order", "agent-orchestrator", "jq"],
        "pipe_types": ["task-list", "status-report"],
        "gif_path": "assets/gifs/02-work-order-plan.gif",
        "tape_path": "tapes/02-work-order-plan.tape",
    },
    {
        "id": "03-header-req-lint",
        "order": 3,
        "title": "소스 헤더 상태 스트리밍 → 요구사항 명세 및 추적성 린트",
        "ai_capability": "디렉토리 문서 경로를 줄바꿈 구분 JSON으로 스트리밍 방출해 요구사항 린터에 주입하고, 모호어·규범 동사·양방향 추적성 누락을 0건으로 고정합니다.",
        "command": "source-header status --format ndjson cli-showcase/specs/SRS.md | req-lint check --from-stdin --strict --json | jq '{tool, command, verdict, total: .summary.total_requirements, errors: .summary.errors, warnings: .summary.warnings}'",
        "full_audit_command": "req-lint check cli-showcase/specs/SRS.md --require-trace cli-showcase/specs/RTM.md --strict --json",
        "tools": ["source-header", "req-lint", "jq"],
        "pipe_types": ["path-list", "audit-report"],
        "gif_path": "assets/gifs/03-header-req-lint.gif",
        "tape_path": "tapes/03-header-req-lint.tape",
    },
    {
        "id": "04-standards-lint",
        "order": 4,
        "title": "공학 표준 문서 탐색 → 4절 머리말 규격 자동 검증",
        "ai_capability": "PMBOK 8판·SWEBOK V4·ISO 29119·OWASP ASVS 기준 문서를 조회해 바로 소스 헤더 린터로 연결하고, 문서 메타데이터와 라이선스 정합성을 확인합니다.",
        "command": "eng-standards list --format ndjson | source-header lint --from-stdin --json | jq '{tool, command, verdict, summary}'",
        "full_audit_command": "eng-standards verify --strict --json",
        "tools": ["eng-standards", "source-header", "jq"],
        "pipe_types": ["path-list", "audit-report"],
        "gif_path": "assets/gifs/04-standards-lint.gif",
        "tape_path": "tapes/04-standards-lint.tape",
    },
    {
        "id": "05-ops-rca-upkeep",
        "order": 5,
        "title": "근본 원인 분석 기록 검색 및 운영 런북·규칙 동기화 점검",
        "ai_capability": "과거 장애 재현 기록을 줄바꿈 구분 JSON으로 검색하고, 워크스페이스 운영 런북·규칙 동기화·민감 디렉토리 격리 여부를 1초 안에 점검합니다.",
        "command": "troubleshooting search 'short read' --format ndjson | jq '{tool, id, title, match_count, sample_line}'",
        "full_audit_command": "upkeep status --json",
        "tools": ["troubleshooting", "upkeep", "jq"],
        "pipe_types": ["path-list", "status-report"],
        "gif_path": "assets/gifs/05-ops-rca-upkeep.gif",
        "tape_path": "tapes/05-ops-rca-upkeep.tape",
    },
    {
        "id": "06-checkpoint-kray",
        "order": 6,
        "title": "세션 체크포인트 조회 및 eBPF 22종 프로토콜 프레임 검사",
        "ai_capability": "다중 저장소 작업 재개 상태(체크포인트)를 표준 JSON으로 집계하고, 커널-와이어 계층 22종 프로토콜 분석기를 조회해 장애 분석을 준비합니다.",
        "command": "krayctl proto list --json | jq '{tool, command, verdict, total: .summary.total, sample: [.items[:4][] | {id, name, osi}]}'",
        "full_audit_command": "ck ls --json | jq '{tool, command, verdict, summary}'",
        "tools": ["ck", "krayctl", "jq"],
        "pipe_types": ["path-list", "status-report"],
        "gif_path": "assets/gifs/06-checkpoint-kray.gif",
        "tape_path": "tapes/06-checkpoint-kray.tape",
    },
)


def sanitize_public_text(raw_text: str) -> str:
    """Replace local user home paths (/Users/<name> or /home/<name>) with ~ for public safety."""
    return _HOME_PATH_PATTERN.sub("~", raw_text)


def sanitize_public_value(value: Any) -> Any:
    """Recursively sanitize strings inside JSON-compatible values."""
    if isinstance(value, str):
        return sanitize_public_text(value)
    if isinstance(value, list):
        return [sanitize_public_value(element) for element in value]
    if isinstance(value, dict):
        return {str(key): sanitize_public_value(entry) for key, entry in value.items()}
    return value


def load_catalog_json(catalog_path: Path) -> dict[str, Any]:
    """Load and validate minimal schema invariants of bin-cli-catalog.json."""
    if not catalog_path.is_file():
        raise ValueError(f"Catalog file not found: {catalog_path}")
    try:
        loaded = json.loads(catalog_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as decode_error:
        raise ValueError(f"Invalid catalog JSON: {decode_error.msg}") from decode_error
    if not isinstance(loaded, dict) or loaded.get("schema_version") != SCHEMA_VERSION:
        raise ValueError("Catalog schema_version must be integer 1")
    for required_key in ("commands", "oss_commands", "builtin_commands", "pipe_recipes"):
        if required_key not in loaded or type(loaded[required_key]) is not list:
            raise ValueError(f"Catalog missing required list field: {required_key}")
    return loaded


def _normalize_command_entries(catalog: Mapping[str, Any]) -> list[dict[str, Any]]:
    normalized: list[dict[str, Any]] = []
    for entry in catalog["commands"]:
        normalized.append({
            "cmd": str(entry["cmd"]),
            "kind": "self",
            "origin": "github-repo",
            "domain": str(entry.get("domain", "core")),
            "language": str(entry.get("language", "python")),
            "repo": str(entry.get("repo", "")),
            "summary": str(entry.get("summary", "")),
            "formats": list(entry.get("formats", [])),
            "stdin_flag": entry.get("stdin_flag"),
            "stdin_types": list(entry.get("stdin_types", [])),
            "stdout_types": list(entry.get("stdout_types", [])),
            "examples": [sanitize_public_text(str(item)) for item in entry.get("examples", [])],
        })
    for entry in catalog["oss_commands"]:
        normalized.append({
            "cmd": str(entry["cmd"]),
            "kind": "oss",
            "origin": str(entry.get("origin", "oss-bundle")),
            "domain": str(entry.get("domain", "oss")),
            "language": "external",
            "repo": "",
            "summary": str(entry.get("summary", "")),
            "formats": [],
            "stdin_flag": None,
            "stdin_types": [],
            "stdout_types": [],
            "examples": [],
        })
    for entry in catalog["builtin_commands"]:
        normalized.append({
            "cmd": str(entry["cmd"]),
            "kind": "builtin",
            "origin": str(entry.get("origin", "os-builtin")),
            "domain": str(entry.get("domain", "posix-core")),
            "language": "posix",
            "repo": "",
            "summary": str(entry.get("summary", "")),
            "formats": [],
            "stdin_flag": None,
            "stdin_types": [],
            "stdout_types": [],
            "examples": [],
        })
    normalized.sort(key=lambda item: (item["kind"], item["domain"], item["cmd"]))
    return normalized


def _build_pipe_matrix(catalog: Mapping[str, Any]) -> list[dict[str, Any]]:
    by_type: dict[str, dict[str, list[str]]] = {}
    for entry in catalog["commands"]:
        command_name = str(entry["cmd"])
        for out_type in entry.get("stdout_types", []):
            if out_type == "none":
                continue
            bucket = by_type.setdefault(str(out_type), {"producers": [], "consumers": []})
            bucket["producers"].append(command_name)
        for in_type in entry.get("stdin_types", []):
            if in_type == "none":
                continue
            bucket = by_type.setdefault(str(in_type), {"producers": [], "consumers": []})
            bucket["consumers"].append(command_name)
    matrix: list[dict[str, Any]] = []
    for pipe_type in sorted(by_type):
        matrix.append({
            "pipe_type": pipe_type,
            "producers": sorted(set(by_type[pipe_type]["producers"])),
            "consumers": sorted(set(by_type[pipe_type]["consumers"])),
        })
    return matrix


def build_showcase_dataset(
    catalog: Mapping[str, Any],
    captured_outputs: Mapping[str, str],
) -> dict[str, Any]:
    """Assemble deterministic, sanitized showcase data.json payload from SSOT catalog."""
    commands = _normalize_command_entries(catalog)
    pipeline_summary = compute_exact_pipeline_summary(build_semantic_dag_vertices())
    counts = {
        "self": sum(1 for item in commands if item["kind"] == "self"),
        "oss": sum(1 for item in commands if item["kind"] == "oss"),
        "builtin": sum(1 for item in commands if item["kind"] == "builtin"),
        "total": len(commands),
        "scenarios": len(SCENARIO_DEFINITIONS),
        "audit_rules": 9,
        "dp_total": pipeline_summary["total_all"],
        "dp_self_anchored": pipeline_summary["total_self_anchored"],
        "dp_self_light": pipeline_summary["total_self_anchored_light"],
        "dp_self_heavy": pipeline_summary["total_self_anchored_heavy"],
    }
    scenarios: list[dict[str, Any]] = []
    for definition in SCENARIO_DEFINITIONS:
        sample_output = sanitize_public_text(captured_outputs.get(definition["id"], "")).strip()
        scenarios.append({
            **definition,
            "sample_output": sample_output,
        })
    recipes = [sanitize_public_value(recipe) for recipe in catalog["pipe_recipes"]]
    recipes.sort(key=lambda item: str(item.get("id", "")))
    return {
        "schema_version": SCHEMA_VERSION,
        "catalog_version": str(catalog.get("catalog_version", "1.0.0")),
        "counts": counts,
        "scenarios": scenarios,
        "dp": pipeline_summary,
        "pipe_recipes": recipes,
        "pipe_matrix": _build_pipe_matrix(catalog),
        "commands": commands,
    }


def _check_gif_assets(docs_dir: Path, scenarios: Sequence[Mapping[str, Any]]) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    for scenario in scenarios:
        relative_gif = str(scenario.get("gif_path", ""))
        gif_file = docs_dir / relative_gif
        if not gif_file.is_file():
            findings.append({"code": "MISSING_GIF", "path": str(gif_file), "message": f"GIF asset missing: {relative_gif}"})
            continue
        raw_bytes = gif_file.read_bytes()
        if not raw_bytes.startswith((b"GIF89a", b"GIF87a")):
            findings.append({"code": "INVALID_GIF_HEADER", "path": str(gif_file), "message": f"Invalid GIF magic header: {relative_gif}"})
        if len(raw_bytes) < MIN_GIF_BYTES or len(raw_bytes) > MAX_GIF_BYTES:
            findings.append({"code": "GIF_SIZE_OUT_OF_RANGE", "path": str(gif_file), "message": f"GIF size {len(raw_bytes)}B out of bounds [{MIN_GIF_BYTES}, {MAX_GIF_BYTES}]"})
    return findings


def _check_static_web_security(docs_dir: Path) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    index_path = docs_dir / "index.html"
    script_path = docs_dir / "app.js"
    if not index_path.is_file():
        return [{"code": "MISSING_INDEX", "path": str(index_path), "message": "docs/index.html is missing"}]
    html_text = index_path.read_text(encoding="utf-8")
    if "Content-Security-Policy" not in html_text:
        findings.append({"code": "MISSING_CSP", "path": str(index_path), "message": "Content-Security-Policy meta tag missing"})
    if _EXTERNAL_RESOURCE_PATTERN.search(html_text):
        findings.append({"code": "EXTERNAL_RESOURCE", "path": str(index_path), "message": "External HTTP(S) src/href detected in index.html"})
    if _INLINE_HANDLER_PATTERN.search(html_text):
        findings.append({"code": "INLINE_HANDLER", "path": str(index_path), "message": "Inline event handler attribute detected in index.html"})
    if not script_path.is_file():
        findings.append({"code": "MISSING_SCRIPT", "path": str(script_path), "message": "docs/app.js is missing"})
        return findings
    script_text = script_path.read_text(encoding="utf-8")
    if _INNER_HTML_PATTERN.search(script_text):
        findings.append({"code": "UNSAFE_DOM_SINK", "path": str(script_path), "message": "Unsafe DOM HTML sink detected in docs/app.js"})
    return findings


def verify_site_artifacts(
    docs_dir: Path,
    catalog: Mapping[str, Any],
) -> list[dict[str, str]]:
    """Verify data.json catalog parity, privacy sanitization, GIF integrity, and OWASP ASVS checks."""
    findings = _check_static_web_security(docs_dir)
    data_path = docs_dir / "data.json"
    if not data_path.is_file():
        findings.append({"code": "MISSING_DATA_JSON", "path": str(data_path), "message": "docs/data.json is missing"})
        return findings
    raw_json_text = data_path.read_text(encoding="utf-8")
    if _HOME_PATH_PATTERN.search(raw_json_text):
        findings.append({"code": "LOCAL_HOME_PATH_LEAK", "path": str(data_path), "message": "Local home path (/Users/... or /home/...) leaked into docs/data.json"})
    data_script_path = docs_dir / "data.js"
    if not data_script_path.is_file():
        findings.append({"code": "MISSING_DATA_JS", "path": str(data_script_path), "message": "docs/data.js is missing"})
    elif _HOME_PATH_PATTERN.search(data_script_path.read_text(encoding="utf-8")):
        findings.append({"code": "LOCAL_HOME_PATH_LEAK", "path": str(data_script_path), "message": "Local home path leaked into docs/data.js"})
    dataset = json.loads(raw_json_text)
    expected_total = len(catalog["commands"]) + len(catalog["oss_commands"]) + len(catalog["builtin_commands"])
    actual_total = int(dataset.get("counts", {}).get("total", -1))
    if actual_total != expected_total:
        findings.append({"code": "CATALOG_COUNT_DRIFT", "path": str(data_path), "message": f"Expected {expected_total} commands, found {actual_total}"})
    findings.extend(_check_gif_assets(docs_dir, dataset.get("scenarios", [])))
    return findings
