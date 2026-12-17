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
#   카탈로그 불일치·로컬 홈 경로 유출·누락되거나 잘린 움직이는 이미지·OWASP ASVS 정적 보안 우회를 결정론적으로 차단한다.
#   참고 표준: ISO/IEC/IEEE 29148(SRS/RTM), OWASP ASVS v5.0.0, engineering-baselines 02/03 CLI 표준.
# [동작] 입력: bin-cli-catalog.json 사전 · 캡처된 실측 JSON 샘플 · docs/ 파일 목록 →
#   처리: 로컬 사용자 경로 살균(`/Users/<user>` -> `~`), 3계층 도구 정규화, 비트마스크 동적 계획법 파이프 집계,
#   HTML5 중복 속성·엄격 CSP 화이트리스트·CSS 이스케이프 해제·GIF89a 블록 스트림 검증 → 출력: 결정론적 데이터 사전 및 검증 Finding 목록.
# [확인] tests/test_cli_showcase.py, tests/test_pipe_dp_and_runtime.py, ruff check, arch-fitness.py --strict, source-header lint --strict.
# [한계] 정적 소스·DOM 배선·GIF89a 블록 구조 및 JavaScript 런타임 동치를 검증하며 픽셀 단위 렌더링 비교는 별도 브라우저 감사가 수행한다.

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
_SECRET_LEAK_PATTERN = re.compile(
    r"-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----"
    r"|\bghp_[A-Za-z0-9]{20,}\b"
    r"|\bgithub_pat_[A-Za-z0-9_]{20,}\b"
    r"|\bAKIA[0-9A-Z]{16}\b"
    r"|\bsk-[A-Za-z0-9]{20,}\b"
)
_CONTROL_WHITESPACE_PATTERN = re.compile(r"[\x00-\x20]+")
_EXTERNAL_URL_PATTERN = re.compile(r"^(?:https?:)?//", re.IGNORECASE)
_ANY_URI_SCHEME_PATTERN = re.compile(r"^[a-z][a-z0-9+.-]*:", re.IGNORECASE)
_CSS_COMMENT_PATTERN = re.compile(r"/\*.*?\*/", re.DOTALL)
_CSS_BACKSLASH_NEWLINE_PATTERN = re.compile(r"\\\r?\n")
_CSS_HEX_ESCAPE_PATTERN = re.compile(r"\\([0-9a-fA-F]{1,6})\s?")
_CSS_SIMPLE_ESCAPE_PATTERN = re.compile(r"\\([^0-9a-fA-F\r\n])")
_CSS_CALL_PATTERN = re.compile(r"\b(?:url|image-set)\s*\(([^)]*)\)", re.IGNORECASE)
_CSS_IMPORT_PATTERN = re.compile(r"@import\s+(?:url\(\s*)?([^;)\n]+)", re.IGNORECASE)
_CSS_STRING_TOKEN_PATTERN = re.compile(r"""["']([^"']*)["']|([^\s,"'()]+)""")
_UNSAFE_JS_PATTERN = re.compile(
    r"\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.writeln?|createContextualFragment|"
    r"setHTMLUnsafe|parseHTMLUnsafe|eval|DOMParser|srcdoc|Function|Reflect|"
    r"XMLHttpRequest|sendBeacon|WebSocket|EventSource)\b"
    r"|\.constructor\b"
    r"|\[\s*['\"`][^'\"`]*['\"`]\s*\+\s*['\"`][^'\"`]*['\"`]\s*\]"
    r"|\b(?:setTimeout|setInterval)\s*\(\s*['\"`]"
    r"|\blocation(?:\.(?:href|assign|replace))?\s*(?:=|\()"
    r"|\.setAttribute\s*\(\s*['\"`]\s*(?i:on[a-z]+|style|srcdoc)['\"`]"
    r"|\bimport\s*(?:\(|[\w*{])"
)
_JS_FETCH_TOKEN_PATTERN = re.compile(r"\bfetch\b")
_JS_EXACT_ALLOWED_FETCH_PATTERN = re.compile(r"""fetch\s*\(\s*(?:"\./data\.json"|'\./data\.json')\s*\)""")
_JS_DOM_ID_PATTERN = re.compile(
    r"""(?:document\.getElementById\(\s*["']([a-z][a-z0-9-]+)["']\s*\)|\[\s*["']([a-z]+-[a-z0-9-]+)["']\s*,)"""
)
_REQUIRED_EXACT_CSP_DIRECTIVES: dict[str, tuple[str, ...]] = {
    "default-src": ("'self'",),
    "connect-src": ("'self'",),
    "img-src": ("'self'",),
    "style-src": ("'self'",),
    "script-src": ("'self'",),
    "object-src": ("'none'",),
    "frame-src": ("'none'",),
    "media-src": ("'none'",),
    "worker-src": ("'none'",),
    "manifest-src": ("'none'",),
    "base-uri": ("'none'",),
    "form-action": ("'none'",),
}
_ALLOWED_CSP_TOKENS: frozenset[str] = frozenset({"'self'", "'none'"})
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
_ALLOWED_DOCS_CODE_FILES: frozenset[str] = frozenset({"index.html", "app.js", "styles.css", "data.js"})
_EXPECTED_DATASET_KEYS: frozenset[str] = frozenset({
    "schema_version",
    "catalog_version",
    "counts",
    "scenarios",
    "dp",
    "pipe_recipes",
    "pipe_matrix",
    "commands",
})


def _normalize_uri_token(raw_value: str) -> str:
    stripped = _CONTROL_WHITESPACE_PATTERN.sub("", raw_value)
    return stripped.replace("\\", "/")


def _decode_css_hex_escape(match: re.Match[str]) -> str:
    code_point = int(match.group(1), 16)
    if 0 < code_point <= 0x10FFFF:
        return chr(code_point)
    return ""


def _unescape_css_text(css_text: str) -> str:
    no_comments = _CSS_COMMENT_PATTERN.sub("", css_text)
    joined = _CSS_BACKSLASH_NEWLINE_PATTERN.sub("", no_comments)
    decoded_hex = _CSS_HEX_ESCAPE_PATTERN.sub(_decode_css_hex_escape, joined)
    return _CSS_SIMPLE_ESCAPE_PATTERN.sub(r"\1", decoded_hex)


def _is_unsafe_css_url_token(token: str) -> bool:
    normalized = _normalize_uri_token(token)
    if not normalized:
        return False
    return bool(_EXTERNAL_URL_PATTERN.match(normalized) or _ANY_URI_SCHEME_PATTERN.match(normalized))


def _has_unsafe_css_resource(css_text: str) -> bool:
    unescaped = _unescape_css_text(css_text)
    candidates: list[str] = []
    for match in _CSS_CALL_PATTERN.finditer(unescaped):
        candidates.append(match.group(1))
    for match in _CSS_IMPORT_PATTERN.finditer(unescaped):
        candidates.append(match.group(1))
    for raw_argument in candidates:
        for token_match in _CSS_STRING_TOKEN_PATTERN.finditer(raw_argument):
            token = token_match.group(1) if token_match.group(1) is not None else token_match.group(2)
            if token and _is_unsafe_css_url_token(token):
                return True
    return False


def _has_unsafe_js_sink(script_text: str) -> bool:
    if _UNSAFE_JS_PATTERN.search(script_text):
        return True
    for token_match in _JS_FETCH_TOKEN_PATTERN.finditer(script_text):
        if _JS_EXACT_ALLOWED_FETCH_PATTERN.match(script_text, token_match.start()) is None:
            return True
    return False


class _StaticSecurityHtmlParser(HTMLParser):
    """Inspect real HTML tags/attributes for duplicate attrs, strict CSP, sinks, scripts, and IDs."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.csp_contents: list[str] = []
        self.external_urls: list[str] = []
        self.inline_handlers: list[str] = []
        self.javascript_uris: list[str] = []
        self.unsafe_attributes: list[str] = []
        self.duplicate_attributes: list[str] = []
        self.forbidden_tags: list[str] = []
        self.script_srcs: list[str] = []
        self.element_ids: set[str] = set()
        self.inline_scripts: int = 0
        self.inline_styles: int = 0
        self._in_script = False
        self._script_has_src = False
        self._in_head = False
        self._inert_depth = 0

    def _inspect_url_value(self, tag: str, attr_name: str, candidate: str) -> None:
        normalized = _normalize_uri_token(candidate)
        if not normalized or normalized.startswith("#"):
            return
        if _EXTERNAL_URL_PATTERN.match(normalized):
            self.external_urls.append(f"<{tag} {attr_name}={normalized}>")
        elif _ANY_URI_SCHEME_PATTERN.match(normalized):
            self.javascript_uris.append(f"<{tag} {attr_name}={normalized}>")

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

    def _collect_first_attributes(self, tag: str, attrs: list[tuple[str, str | None]]) -> dict[str, str]:
        first_attrs: dict[str, str] = {}
        for raw_name, raw_value in attrs:
            attr_name = raw_name.lower()
            value = raw_value or ""
            if attr_name in first_attrs:
                self.duplicate_attributes.append(f"<{tag} {attr_name}>")
            else:
                first_attrs[attr_name] = value
            self._inspect_attribute(tag, attr_name, value)
        return first_attrs

    def _handle_meta_tag(self, first_attrs: dict[str, str]) -> None:
        http_equiv = first_attrs.get("http-equiv", "").strip().lower()
        if http_equiv == "content-security-policy" and self._in_head and self._inert_depth == 0:
            self.csp_contents.append(first_attrs.get("content", ""))
        elif http_equiv == "refresh":
            self.unsafe_attributes.append("<meta http-equiv=refresh>")

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        lowered_tag = tag.lower()
        if lowered_tag == "head":
            self._in_head = True
        elif lowered_tag in ("template", "noscript", "svg"):
            self._inert_depth += 1
        elif lowered_tag in ("base", "form"):
            self.forbidden_tags.append(f"<{lowered_tag}>")
        first_attrs = self._collect_first_attributes(lowered_tag, attrs)
        element_id = first_attrs.get("id", "").strip()
        if element_id:
            self.element_ids.add(element_id)
        if lowered_tag == "meta":
            self._handle_meta_tag(first_attrs)
        elif lowered_tag == "script":
            self._in_script = True
            self._script_has_src = "src" in first_attrs
            if self._script_has_src:
                self.script_srcs.append(first_attrs["src"].strip())
        elif lowered_tag == "style":
            self.inline_styles += 1

    def handle_data(self, data: str) -> None:
        if self._in_script and not self._script_has_src and data.strip():
            self.inline_scripts += 1

    def handle_endtag(self, tag: str) -> None:
        lowered_tag = tag.lower()
        if lowered_tag == "script":
            self._in_script = False
            self._script_has_src = False
        elif lowered_tag == "head":
            self._in_head = False
        elif lowered_tag in ("template", "noscript", "svg") and self._inert_depth > 0:
            self._inert_depth -= 1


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


def _skip_gif_sub_blocks(raw_bytes: bytes, offset: int) -> int | None:
    total = len(raw_bytes)
    while offset < total:
        block_size = raw_bytes[offset]
        offset += 1
        if block_size == 0:
            return offset
        offset += block_size
        if offset > total:
            return None
    return None


def _parse_gif_image_block(raw_bytes: bytes, offset: int) -> int | None:
    total = len(raw_bytes)
    if offset + 9 >= total:
        return None
    local_packed = raw_bytes[offset + 8]
    offset += 9
    if local_packed & 0x80:
        offset += 3 * (1 << ((local_packed & 0x07) + 1))
    if offset >= total or not (2 <= raw_bytes[offset] <= 12):
        return None
    return _skip_gif_sub_blocks(raw_bytes, offset + 1)


def _gif_header_end_offset(raw_bytes: bytes) -> int | None:
    if len(raw_bytes) < 14 or not raw_bytes.startswith((b"GIF89a", b"GIF87a")):
        return None
    width = int.from_bytes(raw_bytes[6:8], "little")
    height = int.from_bytes(raw_bytes[8:10], "little")
    if width <= 0 or height <= 0:
        return None
    packed = raw_bytes[10]
    return 13 + (3 * (1 << ((packed & 0x07) + 1)) if (packed & 0x80) else 0)


def _has_valid_gif_structure(raw_bytes: bytes) -> bool:
    """Walk GIF87a/89a binary block stream ensuring >=1 intact frame and exact 0x3B trailer at EOF."""
    offset = _gif_header_end_offset(raw_bytes)
    if offset is None:
        return False
    total = len(raw_bytes)
    frame_count = 0
    while offset < total:
        marker = raw_bytes[offset]
        offset += 1
        if marker == 0x3B:
            return frame_count >= 1 and offset == total
        if marker == 0x21:
            next_offset = _skip_gif_sub_blocks(raw_bytes, offset + 1) if offset < total else None
        elif marker == 0x2C:
            next_offset = _parse_gif_image_block(raw_bytes, offset)
            frame_count += 1
        else:
            return False
        if next_offset is None:
            return False
        offset = next_offset
    return False


def _check_gif_and_tape_assets(docs_dir: Path, scenarios: Sequence[Mapping[str, Any]]) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    repo_root = docs_dir.parent
    has_tapes_dir = (repo_root / "tapes").is_dir()
    for scenario in scenarios:
        relative_gif = str(scenario.get("gif_path", ""))
        gif_file = docs_dir / relative_gif
        if not gif_file.is_file():
            findings.append({"code": "MISSING_GIF", "path": str(gif_file), "message": f"GIF asset missing: {relative_gif}"})
        else:
            raw_bytes = gif_file.read_bytes()
            if not _has_valid_gif_structure(raw_bytes):
                findings.append({"code": "INVALID_GIF_HEADER", "path": str(gif_file), "message": f"Invalid GIF header or block stream: {relative_gif}"})
            if len(raw_bytes) < MIN_GIF_BYTES or len(raw_bytes) > MAX_GIF_BYTES:
                findings.append({"code": "GIF_SIZE_OUT_OF_RANGE", "path": str(gif_file), "message": f"GIF size {len(raw_bytes)}B out of bounds [{MIN_GIF_BYTES}, {MAX_GIF_BYTES}]"})
        relative_tape = str(scenario.get("tape_path", ""))
        if has_tapes_dir and relative_tape:
            tape_file = repo_root / relative_tape
            if not tape_file.is_file() or tape_file.stat().st_size == 0:
                findings.append({"code": "MISSING_TAPE", "path": str(tape_file), "message": f"Declared tape file missing or empty: {relative_tape}"})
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


def _validate_csp_directive_tokens(directives: Mapping[str, list[str]], index_path: Path) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    for directive, required_tokens in _REQUIRED_EXACT_CSP_DIRECTIVES.items():
        if directives.get(directive) != list(required_tokens):
            findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"CSP directive '{directive}' must exactly equal {list(required_tokens)}"})
    for directive_name, values in directives.items():
        if not values or any(token not in _ALLOWED_CSP_TOKENS for token in values):
            findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"CSP directive '{directive_name}' contains non-allowlisted token: {values}"})
        elif "'none'" in values and values != ["'none'"]:
            findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"CSP directive '{directive_name}' dilutes 'none': {values}"})
    return findings


def _validate_csp_policy(csp_contents: Sequence[str], index_path: Path) -> list[dict[str, str]]:
    if not csp_contents:
        return [{"code": "MISSING_CSP", "path": str(index_path), "message": "Missing <meta http-equiv='Content-Security-Policy'> tag inside <head>"}]
    findings: list[dict[str, str]] = []
    if len(csp_contents) != 1:
        findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"Expected exactly 1 CSP meta tag, found {len(csp_contents)}"})
    if "," in csp_contents[0]:
        findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": "Comma-separated multi-policy CSP smuggling is forbidden"})
    directives, duplicates = _parse_single_csp_policy(csp_contents[0])
    for duplicate_name in duplicates:
        findings.append({"code": "WEAK_CSP", "path": str(index_path), "message": f"Duplicate CSP directive detected: {duplicate_name}"})
    findings.extend(_validate_csp_directive_tokens(directives, index_path))
    return findings


def _check_docs_inventory_and_wiring(
    docs_dir: Path,
    parser: _StaticSecurityHtmlParser,
    script_text: str,
) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    index_path = docs_dir / "index.html"
    for candidate in sorted(docs_dir.rglob("*")):
        if candidate.is_file() and candidate.suffix.lower() in (".html", ".htm", ".js", ".mjs", ".css"):
            relative_name = str(candidate.relative_to(docs_dir))
            if relative_name not in _ALLOWED_DOCS_CODE_FILES:
                findings.append({"code": "UNEXPECTED_DOCS_FILE", "path": str(candidate), "message": f"Unexpected static web asset under docs/: {relative_name}"})
    for required_script in ("data.js", "app.js"):
        if required_script not in parser.script_srcs:
            findings.append({"code": "MISSING_SCRIPT_TAG", "path": str(index_path), "message": f"Missing required <script src='{required_script}'> tag in docs/index.html"})
    referenced_ids = {
        match.group(1) or match.group(2)
        for match in _JS_DOM_ID_PATTERN.finditer(script_text)
        if (match.group(1) or match.group(2))
    }
    for missing_id in sorted(referenced_ids - parser.element_ids):
        findings.append({"code": "MISSING_DOM_ID", "path": str(index_path), "message": f"DOM id '{missing_id}' referenced by docs/app.js is missing from docs/index.html"})
    return findings


def _collect_html_security_findings(parser: _StaticSecurityHtmlParser, index_path: Path) -> list[dict[str, str]]:
    checks: tuple[tuple[bool, str, str], ...] = (
        (bool(parser.duplicate_attributes), "DUPLICATE_HTML_ATTRIBUTE", f"Duplicate HTML attribute detected: {parser.duplicate_attributes[0] if parser.duplicate_attributes else ''}"),
        (bool(parser.forbidden_tags), "UNSAFE_HTML_SINK", f"Forbidden HTML tag detected: {parser.forbidden_tags[0] if parser.forbidden_tags else ''}"),
        (bool(parser.external_urls), "EXTERNAL_RESOURCE", f"External URL in HTML: {parser.external_urls[0] if parser.external_urls else ''}"),
        (bool(parser.inline_handlers), "INLINE_HANDLER", f"Inline event handler in HTML: {parser.inline_handlers[0] if parser.inline_handlers else ''}"),
        (bool(parser.inline_scripts), "INLINE_SCRIPT", "Inline <script> block detected in HTML"),
        (bool(parser.inline_styles), "INLINE_STYLE", "Inline <style> block detected in HTML"),
        (bool(parser.javascript_uris or parser.unsafe_attributes), "UNSAFE_HTML_SINK", "Unsafe URI scheme, refresh meta, inline style, or srcdoc detected"),
    )
    return [{"code": code, "path": str(index_path), "message": message} for triggered, code, message in checks if triggered]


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
    findings.extend(_collect_html_security_findings(parser, index_path))
    if styles_path.is_file() and _has_unsafe_css_resource(styles_path.read_text(encoding="utf-8")):
        findings.append({"code": "EXTERNAL_CSS_RESOURCE", "path": str(styles_path), "message": "External HTTP(S) or scheme resource detected in styles.css"})
    if not script_path.is_file():
        findings.append({"code": "MISSING_SCRIPT", "path": str(script_path), "message": "docs/app.js is missing"})
        return findings
    script_text = script_path.read_text(encoding="utf-8")
    if _has_unsafe_js_sink(script_text):
        findings.append({"code": "UNSAFE_DOM_SINK", "path": str(script_path), "message": "Unsafe DOM/eval/network sink detected in docs/app.js"})
    findings.extend(_check_docs_inventory_and_wiring(docs_dir, parser, script_text))
    return findings


def _iter_json_strings(value: Any) -> list[str]:
    if isinstance(value, str):
        return [value]
    if isinstance(value, list):
        return [item for element in value for item in _iter_json_strings(element)]
    if isinstance(value, dict):
        return [item for entry in value.values() for item in _iter_json_strings(entry)]
    return []


def _scan_text_for_leaks(file_path: Path, raw_text: str) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    if _HOME_PATH_PATTERN.search(raw_text):
        findings.append({"code": "LOCAL_HOME_PATH_LEAK", "path": str(file_path), "message": f"Local home path leaked in {file_path.name}"})
    if _SECRET_LEAK_PATTERN.search(raw_text):
        findings.append({"code": "SECRET_LEAK", "path": str(file_path), "message": f"Potential secret token or private key leaked in {file_path.name}"})
    return findings


def _collect_leak_scan_targets(docs_dir: Path, strict: bool) -> list[Path]:
    repo_root = docs_dir.parent
    targets = [docs_dir / name for name in ("index.html", "app.js", "styles.css", "data.json", "data.js")]
    if not strict:
        return targets
    if (repo_root / "specs").is_dir():
        targets.extend(sorted((repo_root / "specs").glob("*.md")))
        targets.append(repo_root / "specs" / "captured-samples.json")
    if (repo_root / "tapes").is_dir():
        targets.extend(sorted((repo_root / "tapes").glob("*.tape")))
    if (repo_root / "README.md").is_file():
        targets.append(repo_root / "README.md")
    return targets


def _check_decoded_dataset_leaks(
    data_path: Path,
    dataset: Mapping[str, Any],
    existing_findings: Sequence[Mapping[str, str]],
) -> list[dict[str, str]]:
    existing_pairs = {(item["code"], item["path"]) for item in existing_findings}
    decoded_blob = "\n".join(_iter_json_strings(dataset))
    extra: list[dict[str, str]] = []
    if _HOME_PATH_PATTERN.search(decoded_blob) and ("LOCAL_HOME_PATH_LEAK", str(data_path)) not in existing_pairs:
        extra.append({"code": "LOCAL_HOME_PATH_LEAK", "path": str(data_path), "message": "JSON-escaped local home path leaked in data.json"})
    if _SECRET_LEAK_PATTERN.search(decoded_blob) and ("SECRET_LEAK", str(data_path)) not in existing_pairs:
        extra.append({"code": "SECRET_LEAK", "path": str(data_path), "message": "JSON-escaped secret token leaked in data.json"})
    return extra


def _check_home_path_and_secret_leaks(docs_dir: Path, strict: bool, dataset: Mapping[str, Any] | None) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    for file_path in _collect_leak_scan_targets(docs_dir, strict):
        if file_path.is_file():
            findings.extend(_scan_text_for_leaks(file_path, file_path.read_text(encoding="utf-8")))
    if dataset is not None:
        findings.extend(_check_decoded_dataset_leaks(docs_dir / "data.json", dataset, findings))
    return findings


def _strip_scenario_samples(scenarios: object) -> list[dict[str, Any]] | None:
    if not isinstance(scenarios, list) or not all(isinstance(entry, dict) for entry in scenarios):
        return None
    return [{key: value for key, value in entry.items() if key != "sample_output"} for entry in scenarios]


def _check_captured_samples_parity(docs_dir: Path, dataset: Mapping[str, Any]) -> list[dict[str, str]]:
    samples_path = docs_dir.parent / "specs" / "captured-samples.json"
    if not samples_path.is_file():
        return []
    try:
        captured = json.loads(samples_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as decode_error:
        return [{"code": "INVALID_SAMPLES_JSON", "path": str(samples_path), "message": f"Malformed captured-samples.json: {decode_error.msg}"}]
    if not isinstance(captured, dict):
        return [{"code": "INVALID_SAMPLES_JSON", "path": str(samples_path), "message": "captured-samples.json root must be an object"}]
    findings: list[dict[str, str]] = []
    scenarios = dataset.get("scenarios")
    if not isinstance(scenarios, list):
        return findings
    for entry in scenarios:
        if not isinstance(entry, dict):
            continue
        scenario_id = str(entry.get("id", ""))
        expected_sample = sanitize_public_text(str(captured.get(scenario_id, ""))).rstrip()
        actual_sample = str(entry.get("sample_output", ""))
        if not actual_sample or actual_sample != expected_sample:
            findings.append({"code": "SAMPLE_OUTPUT_DRIFT", "path": str(docs_dir / "data.json"), "message": f"Scenario '{scenario_id}' sample_output is empty or drifted from captured-samples.json"})
    return findings


def _check_dataset_parity(
    docs_dir: Path,
    dataset: Mapping[str, Any],
    rebuilt: Mapping[str, Any],
    strict: bool,
) -> list[dict[str, str]]:
    data_path = docs_dir / "data.json"
    findings: list[dict[str, str]] = []
    if (
        set(dataset.keys()) != _EXPECTED_DATASET_KEYS
        or dataset.get("schema_version") != rebuilt["schema_version"]
        or dataset.get("catalog_version") != rebuilt["catalog_version"]
    ):
        findings.append({"code": "DATASET_SCHEMA_DRIFT", "path": str(data_path), "message": "docs/data.json top-level keys, schema_version, or catalog_version drifted"})
    if dataset.get("counts") != rebuilt["counts"] or dataset.get("commands") != rebuilt["commands"]:
        findings.append({"code": "CATALOG_COUNT_DRIFT", "path": str(data_path), "message": "docs/data.json counts or commands drifted from SSOT catalog"})
    actual_scenarios = _strip_scenario_samples(dataset.get("scenarios"))
    expected_scenarios = _strip_scenario_samples(rebuilt["scenarios"])
    if actual_scenarios != expected_scenarios or dataset.get("pipe_matrix") != rebuilt["pipe_matrix"]:
        findings.append({"code": "SCENARIOS_DRIFT", "path": str(data_path), "message": "docs/data.json scenarios metadata or pipe_matrix drifted from source"})
    if dataset.get("dp") != rebuilt["dp"] or dataset.get("pipe_recipes") != rebuilt["pipe_recipes"]:
        findings.append({"code": "DATASET_DRIFT", "path": str(data_path), "message": "docs/data.json DP graph or pipe recipes drifted from current source"})
    if strict:
        findings.extend(_check_captured_samples_parity(docs_dir, dataset))
    return findings


def _check_data_js_parity(data_script_path: Path, dataset: Mapping[str, Any]) -> list[dict[str, str]]:
    if not data_script_path.is_file():
        return [{"code": "MISSING_DATA_JS", "path": str(data_script_path), "message": "docs/data.js is missing"}]
    raw_js = data_script_path.read_text(encoding="utf-8")
    if "</" in raw_js or "<!--" in raw_js:
        return [{"code": "UNSAFE_DATA_JS_BREAKOUT", "path": str(data_script_path), "message": "Unescaped '</' or '<!--' script breakout sequence detected in docs/data.js"}]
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
    """Verify data.json/data.js catalog+DP parity, privacy sanitization, GIF block stream, and ASVS checks."""
    findings = _check_static_web_security(docs_dir)
    findings.extend(_check_gif_and_tape_assets(docs_dir, SCENARIO_DEFINITIONS))
    data_path = docs_dir / "data.json"
    dataset: dict[str, Any] | None = None
    if not data_path.is_file():
        findings.append({"code": "MISSING_DATA_JSON", "path": str(data_path), "message": "docs/data.json is missing"})
        findings.extend(_check_home_path_and_secret_leaks(docs_dir, strict=strict, dataset=None))
        return findings
    try:
        loaded = json.loads(data_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as decode_error:
        findings.append({"code": "INVALID_DATA_JSON", "path": str(data_path), "message": f"Malformed docs/data.json: {decode_error.msg}"})
        findings.extend(_check_home_path_and_secret_leaks(docs_dir, strict=strict, dataset=None))
        return findings
    if not isinstance(loaded, dict):
        findings.append({"code": "INVALID_DATA_JSON", "path": str(data_path), "message": "docs/data.json root must be an object"})
        findings.extend(_check_home_path_and_secret_leaks(docs_dir, strict=strict, dataset=None))
        return findings
    dataset = loaded
    findings.extend(_check_home_path_and_secret_leaks(docs_dir, strict=strict, dataset=dataset))
    findings.extend(_check_data_js_parity(docs_dir / "data.js", dataset))
    rebuilt = build_showcase_dataset(catalog, {})
    findings.extend(_check_dataset_parity(docs_dir, dataset, rebuilt, strict=strict))
    return findings
