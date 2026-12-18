# ---
# title: test-pipe-dp-and-runtime
# description: cli-showcase TEST-011~TEST-012 비트마스크 동적 계획법 동치·JavaScriptCore 런타임·DOM 렌더링·RTM 추적성·실전 무캐시 파이프 검증
# authors: [coralstay, ai-antigravity]
# license: AGPL-3.0-only
# status: draft
# created_date: '2026-12-17'
# updated_date: '2026-12-17'
# ---
# [왜] 상향식 비트마스크 동적 계획법 테이블, 독립 경로 전개, 실제 브라우저 배포 JavaScript(docs/app.js)의 경로 산출·DOM 렌더링·
#   프로토타입 오염 방어가 모두 일치하고, 무거운 6종 구문·RTM 양방향 추적성·실전 파이프가 결함 0건임을 무캐시로 검증한다.
#   참고 표준: ISO/IEC/IEEE 29119-3, ISTQB CTFL v4.0.1, engineering-baselines 03-unified-help-and-io-spec.md.
# [동작] 준비: 카탈로그 76종 및 배포 docs/{data.js,app.js} → 실행: pipe_dp 상향식 테이블·독립 전개·osascript
#   JavaScriptCore(프로토타입·DOM 렌더링·페이지네이션 포함)·bash -n·req-lint --require-trace·실전 파이프 → 단언: 완전 동치 및 PASS.
# [확인] python3 -B -m unittest discover -s tests -p "test_*.py" -v, ruff check, arch-fitness.py --strict ..
# [한계] Java 25 런타임이 필요한 오케스트레이터 실행은 별도 통합 실행에서 검증하며 본 스위트는 샌드박스 무캐시 파이프를 검증한다.

"""Bitmask DP parity, JavaScriptCore DOM/prototype runtime parity, RTM trace, and live pipe tests."""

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


def _build_mock_dom_script() -> str:
    return (
        "function makeNode(tag) {\n"
        "  var node = {\n"
        "    tagName: String(tag || 'DIV').toUpperCase(),\n"
        "    className: '', textContent: '', children: [], attrs: {},\n"
        "    classList: { toggle: function () {}, add: function () {}, remove: function () {} },\n"
        "    setAttribute: function (k, v) { this.attrs[k] = String(v); },\n"
        "    getAttribute: function (k) { return this.attrs[k] || null; },\n"
        "    removeAttribute: function (k) { delete this.attrs[k]; },\n"
        "    addEventListener: function () {},\n"
        "    querySelector: function () { return null; },\n"
        "    appendChild: function (child) { this.children.push(child); return child; },\n"
        "    removeChild: function (child) { var idx = this.children.indexOf(child); if (idx >= 0) this.children.splice(idx, 1); }\n"
        "  };\n"
        "  Object.defineProperty(node, 'firstChild', { get: function () { return this.children[0] || null; } });\n"
        "  return node;\n"
        "}\n"
        "var domById = {};\n"
        "['scenario-grid','scenario-match-status','dp-summary-tbody','dp-unmodeled-list','heavy-grid',\n"
        " 'dp-path-list','dp-match-status','dp-page-indicator','dp-prev-page','dp-next-page',\n"
        " 'dp-match-status-bottom','dp-page-indicator-bottom','dp-prev-page-bottom','dp-next-page-bottom',\n"
        " 'catalog-tbody','catalog-status','matrix-grid','recipe-list','kpi-self','kpi-dp-total','arch-dp-total'\n"
        "].forEach(function (id) { domById[id] = makeNode('div'); });\n"
        "var document = {\n"
        "  getElementById: function (id) { return domById[id] || null; },\n"
        "  createElement: function (tag) { return makeNode(tag); },\n"
        "  createTextNode: function (txt) { return { textContent: String(txt) }; },\n"
        "  querySelectorAll: function () { return []; },\n"
        "  addEventListener: function () {}\n"
        "};\n"
    )


def _run_javascript_core_parity(data_script_path: Path, app_script_path: Path) -> dict[str, object]:
    harness = (
        "ObjC.import('Foundation');\n"
        "function readUtf8(path) {\n"
        "  return ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null));\n"
        "}\n"
        "var window = {};\n"
        + _build_mock_dom_script()
        + f"eval(readUtf8({json.dumps(str(data_script_path))}));\n"
        + f"eval(readUtf8({json.dumps(str(app_script_path))}));\n"
        + "var api = window.__CLI_SHOWCASE_INTERNAL__;\n"
        + "var paths = api.enumerateAllDpPaths(window.CLI_SHOWCASE_DATA.dp.graph);\n"
        + "var protoGraph = {\n"
        + "  vertices: [\n"
        + "    {id: 'constructor', cmd: 'a', kind: 'self', stage: 0, in_types: [], out_types: ['t'], heavy: false, snippet: 'a', role_ko: 'r', preserves_type: false},\n"
        + "    {id: 'v2', cmd: 'toString', kind: 'oss', stage: 1, in_types: ['t'], out_types: [], heavy: false, snippet: 'b', role_ko: 'r', preserves_type: false}\n"
        + "  ],\n"
        + "  adjacency: {constructor: [{to: 'v2'}]}\n"
        + "};\n"
        + "var protoCmdCount = api.enumerateAllDpPaths(protoGraph).length;\n"
        + "var protoTypeSmuggle = api.transitionTypes({in_types: ['safe'], out_types: ['pwned'], preserves_type: false}, ['toString']);\n"
        + "var nullGuard = api.transitionTypes(null, ['t']);\n"
        + "api.renderAll(window.CLI_SHOWCASE_DATA);\n"
        + "var firstRank = domById['dp-path-list'].children[0].children[0].children[0].children[0].textContent;\n"
        + "JSON.stringify({\n"
        + "  total: paths.length,\n"
        + "  records: paths.map(function (item) {\n"
        + "    return {tier: item.tier, self_anchored: item.selfAnchored, length: item.length, heavy: item.heavy, commands: item.commands, pipeline: item.pipeline};\n"
        + "  }),\n"
        + "  protoCmdCount: protoCmdCount,\n"
        + "  protoTypeSmuggle: protoTypeSmuggle,\n"
        + "  nullGuard: nullGuard,\n"
        + "  gifAllow: api.isSafeGifPath('assets/gifs/01-catalog-audit.gif'),\n"
        + "  gifBlock: api.isSafeGifPath('https://evil.example/a.gif') || api.isSafeGifPath('javascript:alert(1)'),\n"
        + "  renderedScenarios: domById['scenario-grid'].children.length,\n"
        + "  renderedDpPage: domById['dp-path-list'].children.length,\n"
        + "  renderedCatalog: domById['catalog-tbody'].children.length,\n"
        + "  renderedSummaryRows: domById['dp-summary-tbody'].children.length,\n"
        + "  firstRank: firstRank,\n"
        + "  archDpTotal: domById['arch-dp-total'].textContent\n"
        + "});\n"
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
        test_case.assertNotIn("vulture --min-confidence 80 cli-showcase/scripts | grep -v", pipeline)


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
        expected_by_len = {str(length): {mask: 0 for mask in pipe_dp.MASK_NAMES.values()} for length in (2, 3, 4)}
        for item in enumerated:
            expected_by_len[str(item["length"])][str(item["tier"])] += 1
        self.assertEqual(summary["by_length_and_mask"], expected_by_len)
        self.assertEqual(summary["by_mask"]["self"], len(summary["self_only_paths"]))
        covered_in_scenarios = {tool for item in site_data.SCENARIO_DEFINITIONS for tool in item["tools"]}
        self.assertEqual({entry["cmd"] for entry in catalog["commands"]} - covered_in_scenarios, set())
        _assert_no_type_smuggling_in_pipelines(self, enumerated)

    def test_011b_heavy_vertex_classification_and_safety_guard_syntax(self) -> None:
        for vertex in pipe_dp.build_semantic_dag_vertices():
            self.assertEqual(vertex.weight_category == "light", not vertex.heavy, f"Weight flag mismatch: {vertex.vertex_id}")
        for heavy_example in pipe_dp.HEAVY_SCENARIO_EXAMPLES:
            syntax_check = subprocess.run(["/bin/bash", "-n", "-c", heavy_example["command"]], capture_output=True, text=True, check=False)
            self.assertEqual(syntax_check.returncode, 0, f"Invalid bash syntax in {heavy_example['id']}: {syntax_check.stderr}")
            self.assertIn("set -o pipefail", heavy_example["command"])
        heavy_cost = next(item for item in pipe_dp.HEAVY_SCENARIO_EXAMPLES if item["id"] == "heavy-05-iac-cost-policy")
        self.assertIn("total_monthly_cost", heavy_cost["command"])
        self.assertIn("cost>30", heavy_cost["command"])

    def test_012_javascript_runtime_dom_rendering_and_prototype_guards(self) -> None:
        vertices = pipe_dp.build_semantic_dag_vertices()
        py_enumerated = pipe_dp.enumerate_all_valid_pipelines(vertices)
        js_result = _run_javascript_core_parity(REPO_ROOT / "docs" / "data.js", REPO_ROOT / "docs" / "app.js")
        self.assertEqual(js_result["total"], len(py_enumerated))
        expected_records = [
            {
                "tier": item["tier"],
                "self_anchored": item["self_anchored"],
                "length": item["length"],
                "heavy": item["heavy"],
                "commands": item["commands"],
                "pipeline": item["pipeline"],
            }
            for item in py_enumerated
        ]
        self.assertEqual(js_result["records"], expected_records)
        self.assertEqual(js_result["protoCmdCount"], 1)
        self.assertIsNone(js_result["protoTypeSmuggle"])
        self.assertIsNone(js_result["nullGuard"])
        self.assertTrue(js_result["gifAllow"])
        self.assertFalse(js_result["gifBlock"])
        self.assertEqual(js_result["renderedScenarios"], len(site_data.SCENARIO_DEFINITIONS))
        self.assertEqual(js_result["renderedDpPage"], 50)
        self.assertEqual(js_result["renderedCatalog"], len(json.loads((build_site.DEFAULT_DOCS_DIR / "data.json").read_text(encoding="utf-8"))["commands"]))
        self.assertEqual(js_result["renderedSummaryRows"], 7)
        self.assertEqual(js_result["firstRank"], "#1")
        self.assertEqual(js_result["archDpTotal"], f"{len(py_enumerated):,}")

    def test_012b_live_zero_cache_pipes_sigpipe_wrapper_and_rtm_traceability(self) -> None:
        head_race_script = build_site._build_capture_shell_script("yes ok | head -n 2")
        race_outcome = subprocess.run(["/bin/bash", "-c", head_race_script], capture_output=True, text=True, check=False)
        self.assertEqual(race_outcome.returncode, 0)
        self.assertEqual(race_outcome.stdout.splitlines(), ["ok", "ok"])
        fail_upstream_script = build_site._build_capture_shell_script("false | cat")
        fail_outcome = subprocess.run(["/bin/bash", "-c", fail_upstream_script], capture_output=True, text=True, check=False)
        self.assertNotEqual(fail_outcome.returncode, 0)

        environment = dict(os.environ)
        environment["PATH"] = f"{build_site.DEFAULT_WORKSPACE_ROOT / 'bin'}:{environment.get('PATH', '')}"
        environment["NO_COLOR"] = "1"
        environment["PYTHONDONTWRITEBYTECODE"] = "1"
        live_cases = (
            ("req-lint check cli-showcase/specs/SRS.md --require-trace cli-showcase/specs/RTM.md --strict --json", (0,)),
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
