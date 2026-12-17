# ---
# title: test-cli-showcase
# description: cli-showcase 요구사항 TEST-001~TEST-010 단위·통합·OWASP ASVS 정적 보안·결함 주입 반증 테스트
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] specs/SRS.md와 specs/RTM.md에 선언된 ASM-001~NFR-005(TEST-001~TEST-010)를 거짓 통과(False Green) 없는
#   결정론적 자동 테스트로 검증하고, 결함 주입 시 검증기가 실제로 exit 1로 실패함을 반증한다.
#   참고 표준: ISO/IEC/IEEE 29119-3, ISTQB CTFL v4.0.1, OWASP ASVS v5.0.0.
# [동작] 준비: 임시 디렉터리·모의 카탈로그·실제 docs/ → 실행: site_data 및 build_site.py 서브프로세스 →
#   단언: 종료 코드(0/1/2/141), 결정론적 바이트 동치, 경로 살균, HTMLParser CSP/XSS 결함 차단, 결함 주입 실패 판정.
# [확인] python3 -B -m unittest discover -s tests -p "test_*.py" -v, ruff check, source-header lint --strict.
# [한계] 동적 계획법·JavaScriptCore 런타임 동치·실전 파이프 검증은 tests/test_pipe_dp_and_runtime.py가 담당한다.

"""Zero-False-Green unit, integration, security, and fault-injection tests for cli-showcase."""

from __future__ import annotations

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
import site_data

MINIMAL_VALID_GIF = b"GIF89a" + (b"\x00" * 2048)


class TestCliShowcaseContracts(unittest.TestCase):
    """Cover TEST-001 and TEST-003 through TEST-010 mapped in specs/RTM.md."""

    def test_001_invalid_catalog_and_boolean_version_rejected_with_exit_2(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            bad_catalog = Path(temp_dir) / "broken.json"
            bad_catalog.write_text("{not valid json", encoding="utf-8")
            with self.assertRaises(ValueError):
                site_data.load_catalog_json(bad_catalog)
            bool_version = Path(temp_dir) / "bool.json"
            bool_version.write_text(
                json.dumps({"schema_version": True, "commands": [], "oss_commands": [], "builtin_commands": [], "pipe_recipes": []}),
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                site_data.load_catalog_json(bool_version)
            wrong_version = Path(temp_dir) / "v2.json"
            wrong_version.write_text(json.dumps({"schema_version": 2}), encoding="utf-8")
            self.assertEqual(build_site.main(["--catalog", str(wrong_version), "--dry-run"]), 2)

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
        self.assertEqual(parsed["counts"]["dp_modeled_commands"] + parsed["counts"]["dp_unmodeled_commands"], parsed["counts"]["total"])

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

    def test_005_live_docs_pass_strict_integrity_check_within_2000ms(self) -> None:
        start_time = time.monotonic()
        buffer = io.StringIO()
        with redirect_stdout(buffer):
            exit_code = build_site.main(["--check", "--strict", "--json"])
        elapsed_ms = (time.monotonic() - start_time) * 1000.0
        self.assertEqual(exit_code, 0, buffer.getvalue())
        self.assertLess(elapsed_ms, 2000.0)
        payload = json.loads(buffer.getvalue())
        self.assertEqual(payload["verdict"], "PASS")
        self.assertTrue(payload["summary"]["strict"])
        self.assertEqual(payload["summary"]["findings"], 0)

    def test_006_fault_injection_fails_cli_exit_1_for_gif_leak_drift_and_malformed_json(self) -> None:
        catalog = site_data.load_catalog_json(build_site.DEFAULT_CATALOG_PATH)
        with tempfile.TemporaryDirectory() as temp_dir:
            docs_dir = Path(temp_dir) / "docs"
            shutil.copytree(REPO_ROOT / "docs", docs_dir)
            first_gif = docs_dir / "assets" / "gifs" / "01-catalog-audit.gif"
            first_gif.unlink()
            buffer = io.StringIO()
            with redirect_stdout(buffer):
                exit_code = build_site.main(["--docs-dir", str(docs_dir), "--check", "--strict", "--json"])
            self.assertEqual(exit_code, 1)
            self.assertIn("MISSING_GIF", {item["code"] for item in json.loads(buffer.getvalue())["items"]})

            first_gif.write_bytes(b"NOT_A_GIF")
            bad_gif_codes = {item["code"] for item in site_data.verify_site_artifacts(docs_dir, catalog)}
            self.assertTrue({"INVALID_GIF_HEADER", "GIF_SIZE_OUT_OF_RANGE"}.issubset(bad_gif_codes))

            first_gif.write_bytes(MINIMAL_VALID_GIF)
            data_path = docs_dir / "data.json"
            leaked = json.loads(data_path.read_text(encoding="utf-8"))
            leaked["scenarios"][0]["sample_output"] = "/Users/leaked_tester/githubs/secret"
            data_path.write_text(json.dumps(leaked), encoding="utf-8")
            leak_codes = {item["code"] for item in site_data.verify_site_artifacts(docs_dir, catalog, strict=True)}
            self.assertTrue({"LOCAL_HOME_PATH_LEAK", "DATA_JS_DRIFT"}.issubset(leak_codes))

            data_path.write_text("{corrupt", encoding="utf-8")
            corrupt_output = io.StringIO()
            with redirect_stdout(corrupt_output):
                corrupt_exit_code = build_site.main(["--docs-dir", str(docs_dir), "--check", "--json"])
            self.assertEqual(corrupt_exit_code, 1)
            self.assertIn("INVALID_DATA_JSON", {item["code"] for item in json.loads(corrupt_output.getvalue())["items"]})

    def test_007_sanitize_public_text_redacts_home_paths(self) -> None:
        sample = "path=/Users/alice_dev/githubs/bin and /home/bob/work"
        cleaned = site_data.sanitize_public_text(sample)
        self.assertEqual(cleaned, "path=~/githubs/bin and ~/work")

    def test_008_static_page_contains_required_sections_and_dynamic_bindings(self) -> None:
        html_text = (REPO_ROOT / "docs" / "index.html").read_text(encoding="utf-8")
        for marker in ('id="scenarios"', 'id="dp-explorer"', 'id="catalog"', 'id="pipe-matrix"', 'id="standards"', 'id="gif-lightbox"', 'class="skip-link"', 'id="nav-dp-total"'):
            self.assertIn(marker, html_text)
        self.assertIn('<script src="data.js" defer></script>', html_text)
        dataset = json.loads((REPO_ROOT / "docs" / "data.json").read_text(encoding="utf-8"))
        self.assertEqual(len(dataset["scenarios"]), 16)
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

    def test_010_owasp_asvs_html_parser_blocks_fake_csp_and_all_sinks(self) -> None:
        self.assertEqual(site_data._check_static_web_security(REPO_ROOT / "docs"), [])
        with tempfile.TemporaryDirectory() as temp_dir:
            bad_docs = Path(temp_dir) / "docs"
            bad_docs.mkdir()
            (bad_docs / "index.html").write_text(
                '<body><p>Content-Security-Policy prose only</p>'
                '<script src="//cdn.example/x.js"></script>'
                '<script>alert(1)</script>'
                '<a href="javascript:void(0)" onclick="x()">x</a></body>',
                encoding="utf-8",
            )
            (bad_docs / "styles.css").write_text('body { background: url(https://evil.example/bg.png); }', encoding="utf-8")
            (bad_docs / "app.js").write_text('eval("1"); node.innerHTML = x;', encoding="utf-8")
            bad_codes = {item["code"] for item in site_data._check_static_web_security(bad_docs)}
            self.assertEqual(
                bad_codes,
                {"MISSING_CSP", "EXTERNAL_RESOURCE", "INLINE_HANDLER", "INLINE_SCRIPT", "UNSAFE_HTML_SINK", "EXTERNAL_CSS_RESOURCE", "UNSAFE_DOM_SINK"},
            )


if __name__ == "__main__":
    unittest.main()
