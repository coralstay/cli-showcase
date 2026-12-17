# ---
# title: test-cli-showcase
# description: cli-showcase 요구사항 TEST-001~TEST-010 단위·통합·OWASP ASVS 정적 보안·결함 주입 반증 테스트
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] specs/SRS.md와 specs/RTM.md에 선언된 ASM-001~NFR-005(TEST-001~TEST-010)를 결정론적 자동 테스트로
#   검증하고, 누락된 GIF·로컬 경로 유출·innerHTML 주입 시 검증기가 실제로 실패(Red)함을 반증한다(False Green 차단).
#   참고 표준: ISO/IEC/IEEE 29119-3, ISTQB CTFL v4.0.1, OWASP ASVS v5.0.0.
# [동작] 준비: 임시 디렉터리·모의 카탈로그·실제 docs/ → 실행: site_data 및 build_site.py 서브프로세스 →
#   단언: 종료 코드(0/1/2/141), 결정론적 바이트 동치, 경로 살균, CSP/XSS 무결성, 결함 주입 실패 판정.
# [확인] python3 -m unittest discover -s tests -p "test_*.py" -v, ruff check, source-header lint --strict.
# [한계] 브라우저 실렌더링 픽셀 비교는 범위 밖이며 DOM 소스 정적 분석과 데이터 계약을 검증한다.

"""Deterministic unit, integration, security, and fault-injection tests for cli-showcase."""

from __future__ import annotations

import ast
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import unittest
from contextlib import redirect_stdout
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import build_site
import pipe_dp
import site_data

MINIMAL_VALID_GIF = b"GIF89a" + (b"\x00" * 2048)


def _collect_top_level_imports(script_path: Path) -> set[str]:
    tree = ast.parse(script_path.read_text(encoding="utf-8"))
    found: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            found.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            found.add(node.module.split(".")[0])
    return found


class TestCliShowcaseContracts(unittest.TestCase):
    """Cover TEST-001 through TEST-010 mapped in specs/RTM.md."""

    def test_001_invalid_catalog_rejected_with_exit_2(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            bad_catalog = Path(temp_dir) / "broken.json"
            bad_catalog.write_text("{not valid json", encoding="utf-8")
            with self.assertRaises(ValueError):
                site_data.load_catalog_json(bad_catalog)
            wrong_version = Path(temp_dir) / "v2.json"
            wrong_version.write_text(json.dumps({"schema_version": 2}), encoding="utf-8")
            self.assertEqual(build_site.main(["--catalog", str(wrong_version), "--dry-run"]), 2)

    def test_002_python_stdlib_only_zero_third_party_imports(self) -> None:
        allowed = set(getattr(sys, "stdlib_module_names", ())) | {"site_data", "build_site", "pipe_dp"}
        for script_path in (SCRIPTS_DIR / "site_data.py", SCRIPTS_DIR / "build_site.py", SCRIPTS_DIR / "pipe_dp.py"):
            unexpected = _collect_top_level_imports(script_path) - allowed
            self.assertEqual(unexpected, set(), f"Unexpected imports in {script_path.name}: {unexpected}")

    def test_003_deterministic_dataset_assembly_byte_identical(self) -> None:
        catalog = site_data.load_catalog_json(build_site.DEFAULT_CATALOG_PATH)
        samples = {"01-catalog-audit": '{"verdict": "PASS"}'}
        first = json.dumps(site_data.build_showcase_dataset(catalog, samples), ensure_ascii=False, indent=2)
        second = json.dumps(site_data.build_showcase_dataset(catalog, samples), ensure_ascii=False, indent=2)
        self.assertEqual(first, second)
        parsed = json.loads(first)
        self.assertEqual(parsed["counts"]["self"], len(catalog["commands"]))
        self.assertEqual(parsed["counts"]["oss"], len(catalog["oss_commands"]))
        self.assertEqual(parsed["counts"]["builtin"], len(catalog["builtin_commands"]))

    def test_004_dry_run_emits_canonical_json_without_writing_disk(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            docs_dir = Path(temp_dir) / "docs"
            buffer = io.StringIO()
            with redirect_stdout(buffer):
                exit_code = build_site.main(["--docs-dir", str(docs_dir), "--dry-run", "--json"])
            self.assertEqual(exit_code, 0)
            self.assertFalse((docs_dir / "data.json").exists())
            payload = json.loads(buffer.getvalue())
            self.assertEqual((payload["schema_version"], payload["tool"], payload["verdict"]), (1, "build-site", "PASS"))
            self.assertTrue(payload["summary"]["dry_run"])

    def test_005_live_docs_pass_integrity_check_within_2000ms(self) -> None:
        start_time = time.monotonic()
        buffer = io.StringIO()
        with redirect_stdout(buffer):
            exit_code = build_site.main(["--check", "--strict", "--json"])
        elapsed_ms = (time.monotonic() - start_time) * 1000.0
        self.assertEqual(exit_code, 0, buffer.getvalue())
        self.assertLess(elapsed_ms, 2000.0)
        payload = json.loads(buffer.getvalue())
        self.assertEqual(payload["verdict"], "PASS")
        self.assertEqual(payload["summary"]["findings"], 0)

    def test_006_fault_injection_catches_missing_gif_and_home_leak(self) -> None:
        catalog = site_data.load_catalog_json(build_site.DEFAULT_CATALOG_PATH)
        with tempfile.TemporaryDirectory() as temp_dir:
            docs_dir = Path(temp_dir) / "docs"
            shutil.copytree(REPO_ROOT / "docs", docs_dir)
            first_gif = docs_dir / "assets" / "gifs" / "01-catalog-audit.gif"
            if first_gif.exists():
                first_gif.unlink()
            data_path = docs_dir / "data.json"
            data_path.write_text(data_path.read_text(encoding="utf-8") + "\n", encoding="utf-8")
            findings = site_data.verify_site_artifacts(docs_dir, catalog)
            codes = {item["code"] for item in findings}
            self.assertIn("MISSING_GIF", codes)

            first_gif.write_bytes(MINIMAL_VALID_GIF)
            leaked = json.loads(data_path.read_text(encoding="utf-8"))
            leaked["scenarios"][0]["sample_output"] = "/Users/leaked_tester/githubs/secret"
            data_path.write_text(json.dumps(leaked), encoding="utf-8")
            leak_findings = site_data.verify_site_artifacts(docs_dir, catalog)
            self.assertIn("LOCAL_HOME_PATH_LEAK", {item["code"] for item in leak_findings})

    def test_007_sanitize_public_text_redacts_home_paths(self) -> None:
        sample = "path=/Users/alice_dev/githubs/bin and /home/bob/work"
        cleaned = site_data.sanitize_public_text(sample)
        self.assertEqual(cleaned, "path=~/githubs/bin and ~/work")

    def test_008_static_page_contains_all_required_sections(self) -> None:
        html_text = (REPO_ROOT / "docs" / "index.html").read_text(encoding="utf-8")
        for section_id in ('id="scenarios"', 'id="catalog"', 'id="pipe-matrix"', 'id="standards"', 'id="gif-lightbox"'):
            self.assertIn(section_id, html_text)
        self.assertIn('<script src="data.js" defer></script>', html_text)
        data_js = (REPO_ROOT / "docs" / "data.js").read_text(encoding="utf-8")
        self.assertTrue(data_js.startswith('"use strict";\nwindow.CLI_SHOWCASE_DATA = '))
        dataset = json.loads((REPO_ROOT / "docs" / "data.json").read_text(encoding="utf-8"))
        self.assertEqual(len(dataset["scenarios"]), 6)
        self.assertGreaterEqual(len(dataset["pipe_matrix"]), 4)

    def test_009_closed_pipe_exits_141_without_stderr_traceback(self) -> None:
        read_fd, write_fd = os.pipe()
        os.close(read_fd)
        try:
            completed = subprocess.run(
                [sys.executable, str(SCRIPTS_DIR / "build_site.py"), "--help"],
                stdout=write_fd,
                stderr=subprocess.PIPE,
                timeout=10,
                check=False,
            )
        finally:
            os.close(write_fd)
        self.assertEqual(completed.returncode, 141)
        self.assertEqual(completed.stderr, b"")

    def test_010_owasp_asvs_csp_and_zero_unsafe_dom_sinks(self) -> None:
        findings = site_data._check_static_web_security(REPO_ROOT / "docs")
        self.assertEqual(findings, [])
        with tempfile.TemporaryDirectory() as temp_dir:
            bad_docs = Path(temp_dir) / "docs"
            bad_docs.mkdir()
            (bad_docs / "index.html").write_text('<script src="https://cdn.example/x.js"></script><button onclick="x()"></button>', encoding="utf-8")
            (bad_docs / "app.js").write_text('node.innerHTML = untrusted;', encoding="utf-8")
            bad_codes = {item["code"] for item in site_data._check_static_web_security(bad_docs)}
            self.assertEqual(bad_codes, {"MISSING_CSP", "EXTERNAL_RESOURCE", "INLINE_HANDLER", "UNSAFE_DOM_SINK"})

    def test_011_dynamic_programming_exact_counts_and_invariants(self) -> None:
        summary = pipe_dp.compute_exact_pipeline_summary(pipe_dp.build_semantic_dag_vertices())
        self.assertEqual(summary["total_all"], summary["total_light"] + summary["total_heavy"])
        self.assertEqual(summary["total_all"], sum(summary["by_mask"].values()))
        self.assertEqual(
            summary["total_self_anchored"],
            summary["total_self_anchored_light"] + summary["total_self_anchored_heavy"],
        )
        self.assertEqual(summary["by_mask"]["self"], len(summary["self_only_paths"]))
        self.assertGreaterEqual(summary["total_self_anchored"], 5000)
        self.assertEqual(len(summary["heavy_examples"]), 6)
        for length_totals in summary["by_length_and_mask"].values():
            self.assertGreater(sum(length_totals.values()), 0)
        self.assertEqual(
            sum(sum(bucket.values()) for bucket in summary["by_length_and_mask"].values()),
            summary["total_all"],
        )


if __name__ == "__main__":
    unittest.main()
