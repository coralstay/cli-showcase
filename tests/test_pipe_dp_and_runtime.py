# ---
# title: test-pipe-dp-and-runtime
# description: cli-showcase TEST-011~TEST-012 비트마스크 동적 계획법 동치·JavaScriptCore 런타임 동치·실전 무캐시 파이프 검증
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] 상향식 비트마스크 동적 계획법 테이블, 독립 경로 전개, 실제 브라우저 배포 JavaScript(docs/app.js)가
#   모두 동일한 유효 경로 집합을 산출하고 중복·타입 밀수·실전 파이프 크래시가 0건임을 무캐시로 검증한다.
#   참고 표준: ISO/IEC/IEEE 29119-3, ISTQB CTFL v4.0.1, engineering-baselines 03-unified-help-and-io-spec.md.
# [동작] 준비: 카탈로그 76종 및 배포 docs/{data.js,app.js} → 실행: pipe_dp 상향식 테이블·독립 전개·osascript
#   JavaScriptCore·실전 bash pipefail 파이프 → 단언: 3자 완전 동치, 76종 무누락 분할, 중복 0건, 실전 PASS 판정.
# [확인] python3 -B -m unittest discover -s tests -p "test_*.py" -v, ruff check, arch-fitness.py --strict.
# [한계] Java 25 런타임이 필요한 오케스트레이터 실행은 별도 통합 실행에서 검증하며 본 스위트는 샌드박스 무캐시 파이프를 검증한다.

"""Bitmask DP parity, JavaScriptCore runtime parity, and live zero-cache pipe tests."""

from __future__ import annotations

import ast
import importlib.util
import json
import os
import subprocess
import sys
import sysconfig
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import build_site
import pipe_dp
import site_data


def _run_javascript_core_parity(data_script_path: Path, app_script_path: Path) -> dict[str, object]:
    harness = (
        "ObjC.import('Foundation');\n"
        "function readUtf8(path) {\n"
        "  return ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null));\n"
        "}\n"
        "var window = {};\n"
        f"eval(readUtf8({json.dumps(str(data_script_path))}));\n"
        f"eval(readUtf8({json.dumps(str(app_script_path))}));\n"
        "var paths = window.__CLI_SHOWCASE_INTERNAL__.enumerateAllDpPaths(window.CLI_SHOWCASE_DATA.dp.graph);\n"
        "JSON.stringify({total: paths.length, pipelines: paths.map(function (item) { return item.pipeline; })});\n"
    )
    completed = subprocess.run(
        ["/usr/bin/osascript", "-l", "JavaScript", "-e", harness],
        capture_output=True,
        text=True,
        timeout=15,
        check=True,
    )
    return json.loads(completed.stdout)


def _count_tiers(enumerated: list[dict[str, object]], heavy_filter: bool | None = None) -> dict[str, int]:
    totals = {mask: 0 for mask in pipe_dp.MASK_NAMES.values()}
    for item in enumerated:
        if heavy_filter is not None and bool(item["heavy"]) is not heavy_filter:
            continue
        totals[str(item["tier"])] += 1
    return totals


def _assert_no_type_smuggling_in_pipelines(test_case: unittest.TestCase, enumerated: list[dict[str, object]]) -> None:
    for item in enumerated:
        pipeline = str(item["pipeline"])
        if "find cli-showcase/scripts" in pipeline:
            test_case.assertNotIn("agent-orchestrator", pipeline)
            test_case.assertNotIn("req-lint", pipeline)
        test_case.assertNotIn("cli-catalog list --kind self --json | grep ", pipeline)
        test_case.assertNotIn("cli-catalog list --kind self --json | sort", pipeline)
        test_case.assertNotIn("cli-catalog list --kind self --json | head ", pipeline)


def _collect_top_level_imports(script_path: Path) -> set[str]:
    tree = ast.parse(script_path.read_text(encoding="utf-8"))
    found: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            found.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            found.add(node.module.split(".")[0])
    return found


def _is_stdlib_or_local_module(module_name: str, local_modules: set[str]) -> bool:
    if module_name in local_modules or module_name in sys.builtin_module_names:
        return True
    stdlib_names = getattr(sys, "stdlib_module_names", None)
    if stdlib_names is not None and module_name in stdlib_names:
        return True
    spec = importlib.util.find_spec(module_name)
    if spec is None or not spec.origin:
        return False
    stdlib_path = Path(sysconfig.get_paths()["stdlib"]).resolve()
    origin_path = Path(spec.origin).resolve()
    return stdlib_path in origin_path.parents and "site-packages" not in origin_path.parts


class TestPipeDynamicProgrammingAndRuntime(unittest.TestCase):
    """Cover TEST-002, TEST-011, and TEST-012 mapped in specs/RTM.md."""

    def test_002_python_stdlib_only_zero_third_party_imports(self) -> None:
        local_modules = {"site_data", "build_site", "pipe_dp", "scenarios"}
        for script_path in (SCRIPTS_DIR / "site_data.py", SCRIPTS_DIR / "build_site.py", SCRIPTS_DIR / "pipe_dp.py", SCRIPTS_DIR / "scenarios.py"):
            imports = _collect_top_level_imports(script_path)
            unexpected = {name for name in imports if not _is_stdlib_or_local_module(name, local_modules)}
            self.assertEqual(unexpected, set(), f"Unexpected non-stdlib imports in {script_path.name}: {unexpected}")

    def test_011_bitmask_table_matches_enumeration_with_zero_duplicates(self) -> None:
        catalog = site_data.load_catalog_json(build_site.DEFAULT_CATALOG_PATH)
        catalog_commands = {entry["cmd"] for key in ("commands", "oss_commands", "builtin_commands") for entry in catalog[key]}
        vertices = pipe_dp.build_semantic_dag_vertices()
        summary = pipe_dp.compute_exact_pipeline_summary(vertices)
        enumerated = pipe_dp.enumerate_all_valid_pipelines(vertices)

        modeled = {vertex.command_name for vertex in vertices}
        unmodeled = {entry["cmd"] for entry in pipe_dp.UNMODELED_NON_PIPE_COMMANDS}
        self.assertEqual(modeled & unmodeled, set())
        self.assertEqual(modeled | unmodeled, catalog_commands)
        self.assertEqual(summary["total_all"], len(enumerated))
        self.assertEqual(len({item["pipeline"] for item in enumerated}), len(enumerated))
        self.assertEqual(summary["by_mask"], _count_tiers(enumerated))
        self.assertEqual(summary["light_by_mask"], _count_tiers(enumerated, heavy_filter=False))
        self.assertEqual(summary["heavy_by_mask"], _count_tiers(enumerated, heavy_filter=True))
        self.assertEqual(summary["by_mask"]["self"], len(summary["self_only_paths"]))
        covered_in_scenarios = {tool for item in site_data.SCENARIO_DEFINITIONS for tool in item["tools"]}
        self_commands = {entry["cmd"] for entry in catalog["commands"]}
        self.assertEqual(self_commands - covered_in_scenarios, set())
        _assert_no_type_smuggling_in_pipelines(self, enumerated)

    def test_012_javascript_runtime_parity_and_live_zero_cache_pipes(self) -> None:
        vertices = pipe_dp.build_semantic_dag_vertices()
        py_enumerated = pipe_dp.enumerate_all_valid_pipelines(vertices)
        js_result = _run_javascript_core_parity(REPO_ROOT / "docs" / "data.js", REPO_ROOT / "docs" / "app.js")
        self.assertEqual(js_result["total"], len(py_enumerated))
        self.assertEqual(js_result["pipelines"], [item["pipeline"] for item in py_enumerated])

        environment = dict(os.environ)
        environment["PATH"] = f"{build_site.DEFAULT_WORKSPACE_ROOT / 'bin'}:{environment.get('PATH', '')}"
        environment["NO_COLOR"] = "1"
        environment["PYTHONDONTWRITEBYTECODE"] = "1"
        live_cases = (
            ("source-header status --format ndjson cli-showcase/specs/SRS.md | req-lint check --from-stdin --strict --json", (0,)),
            ("eng-standards list --format ndjson | source-header status --from-stdin --json", (0,)),
            ("eng-standards list --format ndjson | source-header lint --from-stdin --strict --json", (0,)),
            ("dev-toolchain workspace tools status --json | cli-catalog show --from-stdin --json", (0, 1)),
            ("printf '%s\\n' cli-catalog cli-audit | cli-audit --from-stdin --jobs 2 --help-contract --broken-pipe --strict --json", (0,)),
        )
        for pipeline, allowed_codes in live_cases:
            completed = subprocess.run(
                ["/bin/bash", "-o", "pipefail", "-c", pipeline],
                cwd=str(build_site.DEFAULT_WORKSPACE_ROOT),
                env=environment,
                capture_output=True,
                text=True,
                timeout=20,
                check=False,
            )
            self.assertIn(completed.returncode, allowed_codes, f"Live pipe failed: {pipeline}\nstderr={completed.stderr}")
            parsed = json.loads(completed.stdout)
            self.assertEqual(parsed["verdict"], "PASS", f"Unexpected verdict for {pipeline}: {parsed}")


if __name__ == "__main__":
    unittest.main()
