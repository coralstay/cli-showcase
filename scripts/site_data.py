#!/usr/bin/env python3
# ---
# title: site-data
# description: 단일 정본 카탈로그에서 정적 쇼케이스 데이터 조립 · 경로 살균 · 자산 및 OWASP ASVS 보안 무결성 검증 순수 코어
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
#   처리: 로컬 사용자 경로 살균(`/Users/<user>` -> `~`), 3계층 도구 정규화, 비트마스크 동적 계획법 파이프 집계,
#   HTMLParser 기반 보안 정책 검증, data.json/data.js/카탈로그 정합성 대조 → 출력: 결정론적 데이터 사전 및 검증 Finding 목록.
# [확인] tests/test_cli_showcase.py(TEST-001~TEST-012), ruff check, arch-fitness.py --strict, source-header lint --strict.
# [한계] 정적 소스·DOM 정책·파일 메타데이터(GIF89a 매직 바이트·크기)와 JavaScript 런타임 동치를 검증하며 픽셀 회귀는 제외한다.

"""Pure functional core for cli-showcase dataset assembly, sanitization, and verification."""

from __future__ import annotations

import json
import re
from collections.abc import Mapping, Sequence
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

from pipe_dp import build_semantic_dag_vertices, compute_exact_pipeline_summary
from scenarios import SCENARIO_DEFINITIONS

SCHEMA_VERSION = 1
MAX_GIF_BYTES = 4 * 1024 * 1024
MIN_GIF_BYTES = 1024
DATA_JS_PREFIX = '"use strict";\nwindow.CLI_SHOWCASE_DATA = '
_HOME_PATH_PATTERN = re.compile(r"/(?:Users|home)/[A-Za-z0-9][A-Za-z0-9._-]*")
_CONTROL_WHITESPACE_PATTERN = re.compile(r"[\x00-\x20]+")
_EXTERNAL_URL_PATTERN = re.compile(r"^(?:https?:)?//", re.IGNORECASE)
_UNSAFE_URI_SCHEME_PATTERN = re.compile(r"^(?:javascript|vbscript|data):", re.IGNORECASE)
_CSS_COMMENT_PATTERN = re.compile(r"/\*.*?\*/", re.DOTALL)
_EXTERNAL_CSS_PATTERN = re.compile(
    r"""(?:@import\s*(?:url\(\s*)?|(?:url|image-set)\(\s*)["']?(?:(?:https?:)?//|data:)""",
    re.IGNORECASE,
)
_UNSAFE_JS_PATTERN = re.compile(
    r"\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.writeln?|createContextualFragment|"
    r"setHTMLUnsafe|parseHTMLUnsafe|eval|DOMParser|srcdoc)\b"
    r"|\b(?:new\s+)?Function\s*\("
    r"|\b(?:setTimeout|setInterval)\s*\(\s*['\"`]"
    r"|\blocation(?:\.href)?\s*=\s*['\"`]\s*(?i:javascript|data):"
    r"|\b(?:fetch|import)\s*\(\s*['\"`](?i:https?:)?//",
)
_REQUIRED_CSP_DIRECTIVES: dict[str, tuple[str, ...]] = {
    "default-src": ("'self'",),
    "script-src": ("'self'",),
    "style-src": ("'self'",),
    "object-src": ("'none'",),
    "base-uri": ("'none'",),
    "form-action": ("'none'",),
}
_FORBIDDEN_CSP_TOKENS: frozenset[str] = frozenset({
    "'unsafe-inline'",
    "'unsafe-eval'",
    "'unsafe-hashes'",
    "'strict-dynamic'",
    "'wasm-unsafe-eval'",
    "*",
    "http:",
    "https:",
    "data:",
    "blob:",
    "ws:",
    "wss:",
})
_FORBIDDEN_CSP_PREFIXES: tuple[str, ...] = ("http://", "https://", "//", "data:", "blob:", "ws:", "wss:")
_URL_ATTRIBUTES: frozenset[str] = frozenset({
    "src",
    "href",
    "action",
    "formaction",
    "poster",
    "data",
    "ping",
    "xlink:href",
    "background",
})


def _normalize_uri_token(raw_value: str) -> str:
    return _CONTROL_WHITESPACE_PATTERN.sub("", raw_value)


def _has_unsafe_css_resource(css_text: str) -> bool:
    uncommented = _CSS_COMMENT_PATTERN.sub("", css_text)
    return bool(_EXTERNAL_CSS_PATTERN.search(uncommented))


class _StaticSecurityHtmlParser(HTMLParser):
    """Inspect real HTML tags/attributes for CSP meta, inline scripts/styles, external URLs, and handlers."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.csp_contents: list[str] = []
        self.external_urls: list[str] = []
        self.inline_handlers: list[str] = []
        self.javascript_uris: list[str] = []
        self.unsafe_attributes: list[str] = []
        self.inline_scripts: int = 0
        self.inline_styles: int = 0
        self._in_script = False
        self._script_has_src = False

    def _inspect_url_value(self, tag: str, attr_name: str, candidate: str) -> None:
        normalized = _normalize_uri_token(candidate)
        if _EXTERNAL_URL_PATTERN.match(normalized):
            self.external_urls.append(f"<{tag} {attr_name}={normalized}>")
        if _UNSAFE_URI_SCHEME_PATTERN.match(normalized):
            self.javascript_uris.append(f"<{tag} {attr_name}>")

    def _inspect_attribute(self, tag: str, attr_name: str, value: str) -> None:
        if attr_name.startswith("on"):
            self.inline_handlers.append(f"<{tag} {attr_name}>")
        if attr_name in ("srcdoc", "style"):
            self.unsafe_attributes.append(f"<{tag} {attr_name}>")
        if attr_name in _URL_ATTRIBUTES:
            self._inspect_url_value(tag, attr_name, value)
        elif attr_name == "srcset":
            for entry in value.split(","):
                tokens = entry.strip().split()
                if tokens:
                    self._inspect_url_value(tag, "srcset", tokens[0])

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        lowered_tag = tag.lower()
        attr_map = {name.lower(): (value or "") for name, value in attrs}
        http_equiv = attr_map.get("http-equiv", "").strip().lower()
        if lowered_tag == "meta" and http_equiv == "content-security-policy":
            self.csp_contents.append(attr_map.get("content", ""))
        elif lowered_tag == "meta" and http_equiv == "refresh":
            self.unsafe_attributes.append("<meta http-equiv=refresh>")
        if lowered_tag == "script":
            self._in_script = True
            self._script_has_src = "src" in attr_map
        elif lowered_tag == "style":
            self.inline_styles += 1
        for attr_name, value in attr_map.items():
            self._inspect_attribute(lowered_tag, attr_name, value)

    def handle_data(self, data: str) -> None:
        if self._in_script and not self._script_has_src and data.strip():
            self.inline_scripts += 1

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "script":
            self._in_script = False
            self._script_has_src = False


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
    schema_version = loaded.get("schema_version") if isinstance(loaded, dict) else None
    if type(schema_version) is not int or schema_version != SCHEMA_VERSION:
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
    for kind, key, default_origin, default_domain, language in (
        ("oss", "oss_commands", "oss-bundle", "oss", "external"),
        ("builtin", "builtin_commands", "os-builtin", "posix-core", "posix"),
    ):
        for entry in catalog[key]:
            normalized.append({
                "cmd": str(entry["cmd"]),
                "kind": kind,
                "origin": str(entry.get("origin", default_origin)),
                "domain": str(entry.get("domain", default_domain)),
                "language": language,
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
            if out_type != "none":
                by_type.setdefault(str(out_type), {"producers": [], "consumers": []})["producers"].append(command_name)
        for in_type in entry.get("stdin_types", []):
            if in_type != "none":
                by_type.setdefault(str(in_type), {"producers": [], "consumers": []})["consumers"].append(command_name)
    return [
        {
            "pipe_type": pipe_type,
            "producers": sorted(set(by_type[pipe_type]["producers"])),
            "consumers": sorted(set(by_type[pipe_type]["consumers"])),
        }
        for pipe_type in sorted(by_type)
    ]


def build_showcase_dataset(
    catalog: Mapping[str, Any],
    captured_outputs: Mapping[str, str],
) -> dict[str, Any]:
    """Assemble deterministic, sanitized showcase data.json payload from SSOT catalog."""
    commands = _normalize_command_entries(catalog)
    pipeline_summary = compute_exact_pipeline_summary(build_semantic_dag_vertices())
    self_count = sum(1 for item in commands if item["kind"] == "self")
    counts = {
        "self": self_count,
        "oss": sum(1 for item in commands if item["kind"] == "oss"),
        "builtin": sum(1 for item in commands if item["kind"] == "builtin"),
        "total": len(commands),
        "scenarios": len(SCENARIO_DEFINITIONS),
        "audit_rules": 9,
        "audit_checks_total": self_count * 9,
        "dp_total": pipeline_summary["total_all"],
        "dp_light": pipeline_summary["total_light"],
        "dp_heavy": pipeline_summary["total_heavy"],
        "dp_self_anchored": pipeline_summary["total_self_anchored"],
        "dp_self_light": pipeline_summary["total_self_anchored_light"],
        "dp_self_heavy": pipeline_summary["total_self_anchored_heavy"],
        "dp_modeled_commands": pipeline_summary["modeled_command_count"],
        "dp_unmodeled_commands": pipeline_summary["unmodeled_command_count"],
        "dp_wire_types": pipeline_summary["wire_type_count"],
    }
    scenarios = [
        {**definition, "sample_output": sanitize_public_text(captured_outputs.get(definition["id"], "")).rstrip()}
        for definition in SCENARIO_DEFINITIONS
    ]
    recipes = sorted((sanitize_public_value(recipe) for recipe in catalog["pipe_recipes"]), key=lambda item: str(item.get("id", "")))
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


def _has_valid_gif_structure(raw_bytes: bytes) -> bool:
    if len(raw_bytes) < 14 or not raw_bytes.startswith((b"GIF89a", b"GIF87a")):
        return False
    width = int.from_bytes(raw_bytes[6:8], "little")
    height = int.from_bytes(raw_bytes[8:10], "little")
    if width <= 0 or height <= 0:
        return False
    return (b"," in raw_bytes[13:]) and raw_bytes.endswith(b";")


def _check_gif_assets(docs_dir: Path, scenarios: Sequence[Mapping[str, Any]]) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    for scenario in scenarios:
        relative_gif = str(scenario.get("gif_path", ""))
        gif_file = docs_dir / relative_gif
        if not gif_file.is_file():
            findings.append({"code": "MISSING_GIF", "path": str(gif_file), "message": f"GIF asset missing: {relative_gif}"})
            continue
        raw_bytes = gif_file.read_bytes()
        if not _has_valid_gif_structure(raw_bytes):
            findings.append({"code": "INVALID_GIF_HEADER", "path": str(gif_file), "message": f"Invalid GIF header or frame structure: {relative_gif}"})
        if len(raw_bytes) < MIN_GIF_BYTES or len(raw_bytes) > MAX_GIF_BYTES:
            findings.append({"code": "GIF_SIZE_OUT_OF_RANGE", "path": str(gif_file), "message": f"GIF size {len(raw_bytes)}B out of bounds [{MIN_GIF_BYTES}, {MAX_GIF_BYTES}]"})
    return findings


def _parse_single_csp_policy(raw_policy: str) -> tuple[dict[str, list[str]], list[str]]:
    directives: dict[str, list[str]] = {}
    duplicates: list[str] = []
    for segment in raw_policy.split(";"):
        tokens = segment.strip().split()
        if not tokens:
            continue
        name = tokens[0].lower()
        if name in directives:
            duplicates.append(name)
        else:
            directives[name] = [token.lower() for token in tokens[1:]]
    return directives, duplicates


def _is_forbidden_csp_token(token: str) -> bool:
    if token in _FORBIDDEN_CSP_TOKENS or "*" in token:
        return True
    return token.startswith(_FORBIDDEN_CSP_PREFIXES)


def _validate_csp_policy(csp_contents: Sequence[str], index_path: Path) -> list[dict[str, str]]:
    if not csp_contents:
        return [{"code": "MISSING_CSP", "path": str(index_path), "message": "Missing <meta http-equiv='Content-Security-Policy'> tag"}]
    findings: list[dict[str, str]] = []
    if len(csp_contents) != 1:
        findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"Expected exactly 1 CSP meta tag, found {len(csp_contents)}"})
    directives, duplicates = _parse_single_csp_policy(csp_contents[0])
    for duplicate_name in duplicates:
        findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"Duplicate CSP directive detected: {duplicate_name}"})
    for directive, required_tokens in _REQUIRED_CSP_DIRECTIVES.items():
        actual = directives.get(directive, [])
        if not all(token in actual for token in required_tokens):
            findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"CSP directive '{directive}' missing required tokens {required_tokens}"})
    for values in directives.values():
        for token in values:
            if _is_forbidden_csp_token(token):
                findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"Forbidden CSP token or external origin detected: {token}"})
    return findings


def _check_static_web_security(docs_dir: Path) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    index_path = docs_dir / "index.html"
    script_path = docs_dir / "app.js"
    styles_path = docs_dir / "styles.css"
    if not index_path.is_file():
        return [{"code": "MISSING_INDEX", "path": str(index_path), "message": "docs/index.html is missing"}]
    parser = _StaticSecurityHtmlParser()
    parser.feed(index_path.read_text(encoding="utf-8"))
    findings.extend(_validate_csp_policy(parser.csp_contents, index_path))
    if parser.external_urls:
        findings.append({"code": "EXTERNAL_RESOURCE", "path": str(index_path), "message": f"External URL in HTML: {parser.external_urls[0]}"})
    if parser.inline_handlers:
        findings.append({"code": "INLINE_HANDLER", "path": str(index_path), "message": f"Inline event handler in HTML: {parser.inline_handlers[0]}"})
    if parser.inline_scripts:
        findings.append({"code": "INLINE_SCRIPT", "path": str(index_path), "message": "Inline <script> block detected in HTML"})
    if parser.inline_styles:
        findings.append({"code": "INLINE_STYLE", "path": str(index_path), "message": "Inline <style> block detected in HTML"})
    if parser.javascript_uris or parser.unsafe_attributes:
        findings.append({"code": "UNSAFE_HTML_SINK", "path": str(index_path), "message": "Unsafe URI scheme, refresh meta, inline style, or srcdoc detected"})
    if styles_path.is_file() and _has_unsafe_css_resource(styles_path.read_text(encoding="utf-8")):
        findings.append({"code": "EXTERNAL_CSS_RESOURCE", "path": str(styles_path), "message": "External HTTP(S) or data: resource detected in styles.css"})
    if not script_path.is_file():
        findings.append({"code": "MISSING_SCRIPT", "path": str(script_path), "message": "docs/app.js is missing"})
        return findings
    if _UNSAFE_JS_PATTERN.search(script_path.read_text(encoding="utf-8")):
        findings.append({"code": "UNSAFE_DOM_SINK", "path": str(script_path), "message": "Unsafe DOM/eval/network sink detected in docs/app.js"})
    return findings


def _check_home_path_leaks(docs_dir: Path, strict: bool) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    targets = [docs_dir / name for name in ("index.html", "app.js", "styles.css", "data.json", "data.js")]
    specs_dir = docs_dir.parent / "specs"
    if strict and specs_dir.is_dir():
        targets.extend(sorted(specs_dir.glob("*.md")))
        targets.append(specs_dir / "captured-samples.json")
    for file_path in targets:
        if file_path.is_file() and _HOME_PATH_PATTERN.search(file_path.read_text(encoding="utf-8")):
            findings.append({"code": "LOCAL_HOME_PATH_LEAK", "path": str(file_path), "message": f"Local home path leaked in {file_path.name}"})
    return findings


def _strip_scenario_samples(scenarios: object) -> list[dict[str, Any]] | None:
    if not isinstance(scenarios, list) or not all(isinstance(entry, dict) for entry in scenarios):
        return None
    return [{key: value for key, value in entry.items() if key != "sample_output"} for entry in scenarios]


def _check_dataset_parity(
    data_path: Path,
    dataset: Mapping[str, Any],
    rebuilt: Mapping[str, Any],
    strict: bool,
) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    if dataset.get("counts") != rebuilt["counts"] or dataset.get("commands") != rebuilt["commands"]:
        findings.append({"code": "CATALOG_COUNT_DRIFT", "path": str(data_path), "message": "docs/data.json counts or commands drifted from SSOT catalog"})
    actual_scenarios = _strip_scenario_samples(dataset.get("scenarios"))
    expected_scenarios = _strip_scenario_samples(rebuilt["scenarios"])
    if actual_scenarios != expected_scenarios or dataset.get("pipe_matrix") != rebuilt["pipe_matrix"]:
        findings.append({"code": "SCENARIOS_DRIFT", "path": str(data_path), "message": "docs/data.json scenarios metadata or pipe_matrix drifted from source"})
    if strict and (dataset.get("dp") != rebuilt["dp"] or dataset.get("pipe_recipes") != rebuilt["pipe_recipes"]):
        findings.append({"code": "DATASET_DRIFT", "path": str(data_path), "message": "docs/data.json DP graph or pipe recipes drifted from current source"})
    return findings


def _check_data_js_parity(data_script_path: Path, dataset: Mapping[str, Any]) -> list[dict[str, str]]:
    if not data_script_path.is_file():
        return [{"code": "MISSING_DATA_JS", "path": str(data_script_path), "message": "docs/data.js is missing"}]
    raw_js = data_script_path.read_text(encoding="utf-8")
    if not raw_js.startswith(DATA_JS_PREFIX) or not raw_js.rstrip().endswith(";"):
        return [{"code": "INVALID_DATA_JS", "path": str(data_script_path), "message": "docs/data.js wrapper format is invalid"}]
    embedded_json = raw_js[len(DATA_JS_PREFIX):].rstrip()[:-1].replace("<\\/", "</")
    try:
        parsed_js = json.loads(embedded_json)
    except json.JSONDecodeError as decode_error:
        return [{"code": "INVALID_DATA_JS", "path": str(data_script_path), "message": f"docs/data.js embedded JSON invalid: {decode_error.msg}"}]
    if parsed_js != dataset:
        return [{"code": "DATA_JS_DRIFT", "path": str(data_script_path), "message": "docs/data.js does not match docs/data.json"}]
    return []


def verify_site_artifacts(
    docs_dir: Path,
    catalog: Mapping[str, Any],
    *,
    strict: bool = False,
) -> list[dict[str, str]]:
    """Verify data.json/data.js catalog+DP parity, privacy sanitization, GIF integrity, and ASVS checks."""
    findings = _check_static_web_security(docs_dir)
    findings.extend(_check_home_path_leaks(docs_dir, strict=strict))
    findings.extend(_check_gif_assets(docs_dir, SCENARIO_DEFINITIONS))
    data_path = docs_dir / "data.json"
    if not data_path.is_file():
        findings.append({"code": "MISSING_DATA_JSON", "path": str(data_path), "message": "docs/data.json is missing"})
        return findings
    try:
        dataset = json.loads(data_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as decode_error:
        findings.append({"code": "INVALID_DATA_JSON", "path": str(data_path), "message": f"Malformed docs/data.json: {decode_error.msg}"})
        return findings
    if not isinstance(dataset, dict):
        findings.append({"code": "INVALID_DATA_JSON", "path": str(data_path), "message": "docs/data.json root must be an object"})
        return findings
    findings.extend(_check_data_js_parity(docs_dir / "data.js", dataset))
    rebuilt = build_showcase_dataset(catalog, {})
    findings.extend(_check_dataset_parity(data_path, dataset, rebuilt, strict=strict))
    return findings
