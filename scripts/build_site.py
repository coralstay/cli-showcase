#!/usr/bin/env python3
# ---
# title: build-site
# description: bin-cli-catalog.json 단일 정본과 실측 명령 출력으로 cli-showcase 정적 사이트 데이터 생성·검증 CLI
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] 정적 웹페이지의 도구 카탈로그·시나리오 실측 출력·자산 무결성이 수동 편집으로 드리프트하는 것을 막고,
#   AE-01~AE-09 및 CLI-01~CLI-09 계약을 지키는 결정론적 빌드·검증 명령줄 진입점을 제공한다.
#   참고 표준: POSIX.1-2024, clig.dev, engineering-baselines 01~03 CLI 표준, OWASP ASVS v5.0.0.
# [동작] 입력: --catalog 경로 · --docs-dir · --dry-run · --check · --strict · --capture-samples · --format →
#   처리: site_data 순수 코어 호출(선택적 pipefail 실측 샘플 수집) → mkstemp+fsync 원자적 기록 또는 무결성 검증 →
#   출력: 텍스트 요약 또는 표준 6키 JSON/줄바꿈 구분 JSON 봉투 및 표준 종료 코드(0/1/2/130/141).
# [확인] tests/test_cli_showcase.py, cli-audit scripts/build_site.py --help-contract --broken-pipe --strict,
#   ruff check, arch-fitness.py --strict, source-header lint --strict.
# [한계] GIF 녹화 자체는 별도 선언형 도구 `vhs tapes/*.tape`가 담당하며, 본 도구는 데이터 생성과 자산 검증을 수행한다.

"""Deterministic static-site data builder and verifier CLI for cli-showcase."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
from collections.abc import Sequence
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from site_data import (
    DATA_JS_PREFIX,
    SCENARIO_DEFINITIONS,
    SCHEMA_VERSION,
    build_showcase_dataset,
    load_catalog_json,
    sanitize_public_text,
    verify_site_artifacts,
)

CLI_VERSION = "1.1.0"
REPO_ROOT = SCRIPT_DIR.parent
DEFAULT_WORKSPACE_ROOT = REPO_ROOT.parent
DEFAULT_CATALOG_PATH = DEFAULT_WORKSPACE_ROOT / "dev-tools" / "engineering-baselines" / "catalog" / "bin-cli-catalog.json"
DEFAULT_DOCS_DIR = REPO_ROOT / "docs"
DEFAULT_SAMPLES_PATH = REPO_ROOT / "specs" / "captured-samples.json"
DEFAULT_CAPTURE_TIMEOUT = 25.0

_HELP_TEXT = """build-site — cli-showcase 정적 웹사이트 데이터 생성·실측 샘플 수집·무결성 검증기

Usage:
  build-site [options]

Examples:
  build-site --dry-run --json
  build-site --capture-samples --json
  build-site --check --strict --json | jq '.summary'

Options:
  -h, --help                 이 도움말을 출력하고 종료
  -V, --version              도구 이름과 버전(SemVer)을 한 줄로 출력
  --catalog PATH             bin-cli-catalog.json 단일 정본 경로 지정
  --docs-dir PATH            정적 웹페이지 출력 디렉터리 (기본값: docs)
  --samples PATH             캡처된 시나리오 실측 출력 JSON 캐시 파일
  --capture-samples          16개 시나리오 파이프를 실제 실행해 실측 출력을 갱신
  --dry-run                  파일을 쓰지 않고 생성 예정 요약만 출력
  --check                    docs/ 정적 사이트·GIF 자산·OWASP ASVS 보안 무결성 검증
  --strict                   명세 문서 경로 유출·DP 그래프 드리프트까지 엄격 검증
  --format text|json|ndjson  출력 형식 지정 (기본값: text)
  --json                     RFC 8259 JSON 파이프 봉투 출력 (--format json 단축)

Exit Codes:
  0    정상 완료 또는 검증 통과
  1    자산 누락 · 카탈로그 드리프트 · 보안 규칙 위반 · 실측 캡처 실패
  2    알 수 없는 옵션 · 손상된 카탈로그 입력 오류
  130  사용자 인터럽트(SIGINT)
  141  하류 파이프 조기 종료(SIGPIPE)

Environment:
  NO_COLOR   비어 있지 않은 값 설정 시 ANSI 제어문자 출력 금지
"""


def _silence_broken_pipe_stdout() -> None:
    try:
        devnull_fd = os.open(os.devnull, os.O_WRONLY)
        try:
            os.dup2(devnull_fd, sys.stdout.fileno())
        finally:
            os.close(devnull_fd)
    except (OSError, ValueError, AttributeError):
        pass


def _emit_envelope(
    command: str,
    verdict: str,
    summary: dict[str, Any],
    items: list[dict[str, Any]],
    output_format: str,
) -> None:
    if output_format == "ndjson":
        records = items if items else [summary]
        for item in records:
            record = {
                "schema_version": SCHEMA_VERSION,
                "tool": "build-site",
                "command": command,
                "verdict": verdict,
                **item,
            }
            print(json.dumps(record, ensure_ascii=False), flush=True)
        return
    payload = {
        "schema_version": SCHEMA_VERSION,
        "tool": "build-site",
        "command": command,
        "verdict": verdict,
        "summary": summary,
        "items": items,
    }
    print(json.dumps(payload, ensure_ascii=False, indent=2))


def _atomic_write_text(target_path: Path, content: str) -> None:
    target_path.parent.mkdir(parents=True, exist_ok=True)
    temp_name = ""
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=str(target_path.parent),
            prefix=f".{target_path.name}.",
            suffix=".tmp",
            delete=False,
        ) as handle:
            temp_name = handle.name
            handle.write(content)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(temp_name, 0o644)
        os.replace(temp_name, target_path)
    except BaseException:
        if temp_name and os.path.exists(temp_name):
            os.unlink(temp_name)
        raise


def _build_capture_shell_script(command_text: str) -> str:
    return (
        f"{command_text}\n"
        '__pipe_statuses=("${PIPESTATUS[@]}")\n'
        '__last_index=$(( ${#__pipe_statuses[@]} - 1 ))\n'
        '__last_status="${__pipe_statuses[$__last_index]}"\n'
        'if [ "$__last_status" -ne 0 ]; then exit "$__last_status"; fi\n'
        'for __stage_status in "${__pipe_statuses[@]}"; do\n'
        '  if [ "$__stage_status" -ne 0 ] && [ "$__stage_status" -ne 141 ]; then exit "$__stage_status"; fi\n'
        "done\n"
        "exit 0\n"
    )


def _capture_live_samples(workspace_root: Path) -> dict[str, str]:
    environment = dict(os.environ)
    environment["PATH"] = f"{workspace_root / 'bin'}:{environment.get('PATH', '')}"
    environment["NO_COLOR"] = "1"
    environment["PYTHONDONTWRITEBYTECODE"] = "1"
    environment["LC_ALL"] = "C"
    environment["TZ"] = "UTC"
    environment["COLUMNS"] = "80"
    environment["PYTHONHASHSEED"] = "0"
    captured: dict[str, str] = {}
    for scenario in SCENARIO_DEFINITIONS:
        shell_script = _build_capture_shell_script(str(scenario["command"]))
        try:
            completed = subprocess.run(
                ["/bin/bash", "-c", shell_script],
                cwd=str(workspace_root),
                env=environment,
                capture_output=True,
                text=True,
                timeout=DEFAULT_CAPTURE_TIMEOUT,
                check=False,
            )
        except subprocess.TimeoutExpired as timeout_error:
            raise RuntimeError(f"Scenario {scenario['id']} capture timed out after {DEFAULT_CAPTURE_TIMEOUT}s") from timeout_error
        stdout_text = completed.stdout.rstrip()
        if completed.returncode != 0 or not stdout_text.strip() or completed.stderr.strip():
            detail = completed.stderr.strip() or "empty stdout"
            raise RuntimeError(f"Scenario {scenario['id']} capture failed (exit={completed.returncode}): {detail}")
        captured[str(scenario["id"])] = sanitize_public_text(stdout_text)
    return captured


def _load_or_capture_samples(samples_path: Path, capture_live: bool, dry_run: bool) -> dict[str, str]:
    if capture_live:
        captured = _capture_live_samples(DEFAULT_WORKSPACE_ROOT)
        if not dry_run:
            _atomic_write_text(samples_path, json.dumps(captured, ensure_ascii=False, indent=2, sort_keys=True) + "\n")
        return captured
    if samples_path.is_file():
        try:
            loaded = json.loads(samples_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as decode_error:
            raise ValueError(f"Invalid samples JSON: {decode_error.msg}") from decode_error
        if isinstance(loaded, dict):
            return {str(key): str(entry) for key, entry in loaded.items()}
    return {}


def build_parser() -> argparse.ArgumentParser:
    """Build POSIX/AE-01/CLI-08 compliant argument parser for build-site."""
    parser_kwargs: dict[str, Any] = {"color": False} if sys.version_info >= (3, 14) else {}
    parser = argparse.ArgumentParser(prog="build-site", add_help=False, **parser_kwargs)
    parser.add_argument("-h", "--help", action="store_true", dest="show_help")
    parser.add_argument("-V", "--version", action="version", version=f"build-site {CLI_VERSION}")
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG_PATH)
    parser.add_argument("--docs-dir", type=Path, default=DEFAULT_DOCS_DIR)
    parser.add_argument("--samples", type=Path, default=DEFAULT_SAMPLES_PATH)
    parser.add_argument("--capture-samples", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--strict", action="store_true")
    parser.add_argument("--format", choices=("text", "json", "ndjson"), default=None, dest="output_format")
    parser.add_argument("--json", action="store_true", dest="json_flag")
    return parser


def _resolve_output_format(parsed: argparse.Namespace) -> str:
    if parsed.json_flag and parsed.output_format is not None and parsed.output_format != "json":
        raise ValueError(f"Conflicting options: --json cannot be combined with --format {parsed.output_format}")
    if parsed.json_flag:
        return "json"
    return str(parsed.output_format) if parsed.output_format is not None else "text"


def _run_check(parsed: argparse.Namespace, output_format: str) -> int:
    catalog = load_catalog_json(parsed.catalog.expanduser().resolve())
    docs_dir = parsed.docs_dir.expanduser().resolve()
    findings = verify_site_artifacts(docs_dir, catalog, strict=bool(parsed.strict))
    verdict = "FAIL" if findings else "PASS"
    summary = {
        "docs_dir": sanitize_public_text(str(docs_dir)),
        "strict": bool(parsed.strict),
        "findings": len(findings),
    }
    items = [
        {"code": item["code"], "path": sanitize_public_text(item["path"]), "message": item["message"]}
        for item in findings
    ]
    if output_format in ("json", "ndjson"):
        _emit_envelope("check", verdict, summary, items, output_format)
    else:
        print(f"build-site check: {verdict} (findings={len(findings)})")
        for item in items:
            print(f"  [{item['code']}] {item['path']}: {item['message']}")
    return 1 if findings else 0


def _run_build(parsed: argparse.Namespace, output_format: str) -> int:
    catalog = load_catalog_json(parsed.catalog.expanduser().resolve())
    docs_dir = parsed.docs_dir.expanduser().resolve()
    samples = _load_or_capture_samples(parsed.samples.expanduser().resolve(), parsed.capture_samples, parsed.dry_run)
    dataset = build_showcase_dataset(catalog, samples)
    serialized = json.dumps(dataset, ensure_ascii=False, indent=2) + "\n"
    data_path = docs_dir / "data.json"
    data_script_path = docs_dir / "data.js"
    safe_js_json = serialized.replace("</", "<\\/")
    data_script_body = f"{DATA_JS_PREFIX}{safe_js_json.rstrip()};\n"
    if not parsed.dry_run:
        _atomic_write_text(data_path, serialized)
        _atomic_write_text(data_script_path, data_script_body)
    summary = {
        "dry_run": parsed.dry_run,
        "output_path": sanitize_public_text(str(data_path)),
        "bytes": len(serialized.encode("utf-8")),
        **dataset["counts"],
    }
    items = [{"id": scenario["id"], "gif_path": scenario["gif_path"], "tools": scenario["tools"]} for scenario in dataset["scenarios"]]
    if output_format in ("json", "ndjson"):
        _emit_envelope("build", "PASS", summary, items, output_format)
    else:
        verb = "Planned (dry-run)" if parsed.dry_run else "Built"
        print(f"{verb}: {summary['output_path']} ({summary['total']} commands, {summary['scenarios']} scenarios, {summary['bytes']} bytes)")
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    """Execute build-site with clean SIGPIPE(141)/SIGINT(130) handling."""
    parser = build_parser()
    try:
        parsed = parser.parse_args(argv)
        if parsed.show_help:
            print(_HELP_TEXT.rstrip())
            sys.stdout.flush()
            return 0
        output_format = _resolve_output_format(parsed)
        exit_code = _run_check(parsed, output_format) if parsed.check else _run_build(parsed, output_format)
        sys.stdout.flush()
        return exit_code
    except SystemExit as exit_signal:
        try:
            sys.stdout.flush()
        except BrokenPipeError:
            _silence_broken_pipe_stdout()
            return 141
        return exit_signal.code if isinstance(exit_signal.code, int) else 2
    except BrokenPipeError:
        _silence_broken_pipe_stdout()
        return 141
    except ValueError as input_error:
        print(f"build-site: error: {input_error}", file=sys.stderr)
        return 2
    except (OSError, RuntimeError) as runtime_error:
        print(f"build-site: error: {runtime_error}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
