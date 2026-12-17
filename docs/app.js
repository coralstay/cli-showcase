"use strict";

(function () {
  const state = {
    dataset: null,
    activeKind: "all",
    query: "",
    dpPaths: [],
    dpFiltered: [],
    dpTier: "self-anchored",
    dpWeight: "all",
    dpLength: "all",
    dpQuery: "",
    dpPage: 0,
  };

  const DP_PAGE_SIZE = 50;
  const TIER_BIT = { self: 1, oss: 2, builtin: 4 };
  const MASK_NAME = {
    1: "self",
    3: "self+oss",
    5: "self+builtin",
    7: "self+oss+builtin",
    2: "oss",
    4: "builtin",
    6: "oss+builtin",
  };
  const TIER_LABELS = {
    self: "자체 제작 단독 (self)",
    "self+oss": "자체 제작 + 외부 고정 (self + oss)",
    "self+builtin": "자체 제작 + 운영체제 기본 (self + builtin)",
    "self+oss+builtin": "자체 제작 + 외부 고정 + 운영체제 기본",
    "external-only": "외부 고정 · 운영체제 기본 전용 (참고)",
    "self-anchored": "자체 제작 포함 합계 (4대 조합)",
    all: "전체 합계 (7개 조합)",
  };

  function el(tagName, className, textValue) {
    const node = document.createElement(tagName);
    if (className) {
      node.className = className;
    }
    if (textValue !== undefined && textValue !== null) {
      node.textContent = String(textValue);
    }
    return node;
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function bindCopyButton(button, textToCopy) {
    button.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(function () {
          button.textContent = "복사됨";
          window.setTimeout(function () {
            button.textContent = "복사";
          }, 1400);
        });
      }
    });
  }

  function openLightbox(title, gifPath) {
    const dialog = document.getElementById("gif-lightbox");
    const img = document.getElementById("lightbox-img");
    const titleNode = document.getElementById("lightbox-title");
    if (!dialog || !img || !titleNode) {
      return;
    }
    titleNode.textContent = title;
    img.src = gifPath;
    img.alt = title + " 실행 화면";
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function renderScenarios(scenarios) {
    const grid = document.getElementById("scenario-grid");
    if (!grid) {
      return;
    }
    clearChildren(grid);
    scenarios.forEach(function (scenario) {
      const card = el("article", "scenario-card");
      const top = el("div", "scenario-top");
      const meta = el("div", "scenario-meta");
      meta.appendChild(el("span", "scenario-badge", "SCENARIO 0" + scenario.order));

      const chips = el("div", "chip-row");
      (scenario.tools || []).forEach(function (toolName) {
        chips.appendChild(el("span", "chip", toolName));
      });
      meta.appendChild(chips);
      top.appendChild(meta);
      top.appendChild(el("h3", "scenario-title", scenario.title));
      top.appendChild(el("p", "scenario-desc", scenario.ai_capability));
      card.appendChild(top);

      const gifButton = el("button", "gif-frame");
      gifButton.type = "button";
      gifButton.setAttribute("aria-label", scenario.title + " 실행 화면 크게 보기");
      const img = document.createElement("img");
      img.src = scenario.gif_path;
      img.alt = scenario.title + " 터미널 실행 GIF";
      img.loading = "lazy";
      gifButton.appendChild(img);
      gifButton.addEventListener("click", function () {
        openLightbox(scenario.title, scenario.gif_path);
      });
      card.appendChild(gifButton);

      const body = el("div", "scenario-body");
      const cmdBar = el("div", "cmd-bar");
      cmdBar.appendChild(el("code", "", scenario.command));
      const copyBtn = el("button", "btn-copy", "복사");
      copyBtn.type = "button";
      bindCopyButton(copyBtn, scenario.command);
      cmdBar.appendChild(copyBtn);
      body.appendChild(cmdBar);

      const details = el("details", "sample-details");
      details.appendChild(el("summary", "", "실측 표준 출력 (JSON) 및 녹화 소스 보기"));
      const sampleText = scenario.sample_output || "(실측 출력 없음)";
      details.appendChild(el("pre", "", sampleText));
      details.appendChild(el("p", "table-footnote", "녹화 스크립트: " + scenario.tape_path));
      body.appendChild(details);

      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderCatalogTable() {
    const tbody = document.getElementById("catalog-tbody");
    const status = document.getElementById("catalog-status");
    if (!tbody || !status || !state.dataset) {
      return;
    }
    const needle = state.query.trim().toLowerCase();
    const filtered = state.dataset.commands.filter(function (entry) {
      if (state.activeKind !== "all" && entry.kind !== state.activeKind) {
        return false;
      }
      if (!needle) {
        return true;
      }
      const haystack = [
        entry.cmd,
        entry.kind,
        entry.origin,
        entry.domain,
        entry.summary,
        (entry.stdin_types || []).join(" "),
        (entry.stdout_types || []).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(needle) !== -1;
    });

    clearChildren(tbody);
    filtered.forEach(function (entry) {
      const row = document.createElement("tr");
      row.appendChild(el("td", "cmd-name", entry.cmd));

      const kindCell = document.createElement("td");
      kindCell.appendChild(el("span", entry.kind === "self" ? "chip chip-pass" : "chip", entry.kind + " / " + entry.origin));
      row.appendChild(kindCell);

      row.appendChild(el("td", "", entry.domain));
      row.appendChild(el("td", "", (entry.formats && entry.formats.length) ? entry.formats.join(", ") : "-"));

      const inLabel = (entry.stdin_types && entry.stdin_types.length) ? entry.stdin_types.join(", ") : "none";
      const outLabel = (entry.stdout_types && entry.stdout_types.length) ? entry.stdout_types.join(", ") : "-";
      row.appendChild(el("td", "", entry.kind === "self" ? inLabel + " -> " + outLabel : "-"));
      row.appendChild(el("td", "", entry.summary));
      tbody.appendChild(row);
    });
    status.textContent = "표시 중: " + filtered.length + " / 전체 " + state.dataset.commands.length + "개 명령";
  }

  function renderPipeMatrix(matrix, recipes) {
    const matrixGrid = document.getElementById("matrix-grid");
    const recipeList = document.getElementById("recipe-list");
    if (matrixGrid) {
      clearChildren(matrixGrid);
      matrix.forEach(function (item) {
        const card = el("article", "matrix-card");
        card.appendChild(el("h3", "", item.pipe_type));

        const prodWrap = el("div", "");
        prodWrap.appendChild(el("div", "matrix-group-label", "표준 출력 생산자 (stdout)"));
        const prodChips = el("div", "chip-row");
        (item.producers.length ? item.producers : ["-"]).forEach(function (name) {
          prodChips.appendChild(el("span", "chip chip-pass", name));
        });
        prodWrap.appendChild(prodChips);
        card.appendChild(prodWrap);

        const consWrap = el("div", "");
        consWrap.appendChild(el("div", "matrix-group-label", "표준 입력 소비자 (--from-stdin)"));
        const consChips = el("div", "chip-row");
        (item.consumers.length ? item.consumers : ["jq / 후속 셸 파이프"]).forEach(function (name) {
          consChips.appendChild(el("span", "chip", name));
        });
        consWrap.appendChild(consChips);
        card.appendChild(consWrap);
        matrixGrid.appendChild(card);
      });
    }

    if (recipeList) {
      clearChildren(recipeList);
      recipes.forEach(function (recipe) {
        const box = el("div", "recipe-item");
        box.appendChild(el("div", "recipe-title", recipe.title));
        const bar = el("div", "cmd-bar");
        bar.appendChild(el("code", "", recipe.pipeline));
        const copyBtn = el("button", "btn-copy", "복사");
        copyBtn.type = "button";
        bindCopyButton(copyBtn, recipe.pipeline);
        bar.appendChild(copyBtn);
        box.appendChild(bar);
        recipeList.appendChild(box);
      });
    }
  }

  function bindControls() {
    const themeButton = document.getElementById("theme-toggle");
    if (themeButton) {
      themeButton.addEventListener("click", function () {
        const root = document.documentElement;
        const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", nextTheme);
        themeButton.textContent = nextTheme === "dark" ? "라이트 모드" : "다크 모드";
      });
    }

    document.querySelectorAll("#catalog .pill").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll("#catalog .pill").forEach(function (other) {
          other.classList.remove("active");
        });
        button.classList.add("active");
        state.activeKind = button.getAttribute("data-kind") || "all";
        renderCatalogTable();
      });
    });

    const searchInput = document.getElementById("catalog-search");
    if (searchInput) {
      searchInput.addEventListener("input", function (event) {
        state.query = event.target.value || "";
        renderCatalogTable();
      });
    }

    const closeBtn = document.getElementById("lightbox-close");
    const dialog = document.getElementById("gif-lightbox");
    if (closeBtn && dialog) {
      closeBtn.addEventListener("click", function () {
        dialog.close();
      });
    }

    document.querySelectorAll("#dp-tier-pills .pill").forEach(function (button) {
      button.addEventListener("click", function () {
        setDpTierFilter(button.getAttribute("data-tier") || "self-anchored");
      });
    });

    const weightSelect = document.getElementById("dp-weight-filter");
    if (weightSelect) {
      weightSelect.addEventListener("change", function (event) {
        state.dpWeight = event.target.value || "all";
        state.dpPage = 0;
        filterAndRenderDpPaths();
      });
    }

    const lengthSelect = document.getElementById("dp-length-filter");
    if (lengthSelect) {
      lengthSelect.addEventListener("change", function (event) {
        state.dpLength = event.target.value || "all";
        state.dpPage = 0;
        filterAndRenderDpPaths();
      });
    }

    const dpSearch = document.getElementById("dp-search");
    if (dpSearch) {
      dpSearch.addEventListener("input", function (event) {
        state.dpQuery = event.target.value || "";
        state.dpPage = 0;
        filterAndRenderDpPaths();
      });
    }

    const prevBtn = document.getElementById("dp-prev-page");
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (state.dpPage > 0) {
          state.dpPage -= 1;
          renderDpPathPage();
        }
      });
    }

    const nextBtn = document.getElementById("dp-next-page");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        const maxPage = Math.max(0, Math.ceil(state.dpFiltered.length / DP_PAGE_SIZE) - 1);
        if (state.dpPage < maxPage) {
          state.dpPage += 1;
          renderDpPathPage();
        }
      });
    }
  }

  function setDpTierFilter(tierKey) {
    state.dpTier = tierKey;
    state.dpPage = 0;
    document.querySelectorAll("#dp-tier-pills .pill").forEach(function (button) {
      button.classList.toggle("active", button.getAttribute("data-tier") === tierKey);
    });
    filterAndRenderDpPaths();
  }

  function enumerateAllDpPaths(graph) {
    if (!graph || !Array.isArray(graph.vertices) || !graph.adjacency) {
      return [];
    }
    const byId = {};
    graph.vertices.forEach(function (vertex) {
      byId[vertex.id] = vertex;
    });
    const results = [];

    function walk(vertex, usedCmds, pathNodes, mask, hasHeavy) {
      if (pathNodes.length >= 2) {
        const maskKey = MASK_NAME[mask];
        results.push({
          tier: maskKey,
          selfAnchored: (mask & TIER_BIT.self) !== 0,
          heavy: hasHeavy,
          length: pathNodes.length,
          commands: pathNodes.map(function (node) { return node.cmd; }),
          pipeline: pathNodes.map(function (node) { return node.snippet; }).join(" | "),
          description: pathNodes.map(function (node) { return node.role_ko; }).join(" -> "),
          searchText: pathNodes.map(function (node) {
            return node.cmd + " " + node.snippet + " " + node.role_ko + " " + node.weight_category;
          }).join(" ").toLowerCase(),
        });
      }
      const edges = graph.adjacency[vertex.id] || [];
      for (let index = 0; index < edges.length; index += 1) {
        const nextVertex = byId[edges[index].to];
        if (!nextVertex || usedCmds[nextVertex.cmd]) {
          continue;
        }
        const nextUsed = Object.assign({}, usedCmds);
        nextUsed[nextVertex.cmd] = true;
        pathNodes.push(nextVertex);
        walk(nextVertex, nextUsed, pathNodes, mask | TIER_BIT[nextVertex.kind], hasHeavy || nextVertex.heavy);
        pathNodes.pop();
      }
    }

    graph.vertices.forEach(function (vertex) {
      if (vertex.stage === 0) {
        const initialUsed = {};
        initialUsed[vertex.cmd] = true;
        walk(vertex, initialUsed, [vertex], TIER_BIT[vertex.kind], Boolean(vertex.heavy));
      }
    });
    return results;
  }

  function renderDpSummaryTable(dp) {
    const tbody = document.getElementById("dp-summary-tbody");
    if (!tbody || !dp) {
      return;
    }
    clearChildren(tbody);
    const byLen = dp.by_length_and_mask || {};
    const rows = [
      { key: "self", label: TIER_LABELS.self, total: dp.by_mask.self, light: dp.light_by_mask.self, heavy: dp.heavy_by_mask.self, l2: byLen["2"].self, l3: byLen["3"].self, l4: byLen["4"].self, cls: "" },
      { key: "self+oss", label: TIER_LABELS["self+oss"], total: dp.by_mask["self+oss"], light: dp.light_by_mask["self+oss"], heavy: dp.heavy_by_mask["self+oss"], l2: byLen["2"]["self+oss"], l3: byLen["3"]["self+oss"], l4: byLen["4"]["self+oss"], cls: "" },
      { key: "self+builtin", label: TIER_LABELS["self+builtin"], total: dp.by_mask["self+builtin"], light: dp.light_by_mask["self+builtin"], heavy: dp.heavy_by_mask["self+builtin"], l2: byLen["2"]["self+builtin"], l3: byLen["3"]["self+builtin"], l4: byLen["4"]["self+builtin"], cls: "" },
      { key: "self+oss+builtin", label: TIER_LABELS["self+oss+builtin"], total: dp.by_mask["self+oss+builtin"], light: dp.light_by_mask["self+oss+builtin"], heavy: dp.heavy_by_mask["self+oss+builtin"], l2: byLen["2"]["self+oss+builtin"], l3: byLen["3"]["self+oss+builtin"], l4: byLen["4"]["self+oss+builtin"], cls: "" },
      {
        key: "self-anchored",
        label: TIER_LABELS["self-anchored"],
        total: dp.total_self_anchored,
        light: dp.total_self_anchored_light,
        heavy: dp.total_self_anchored_heavy,
        l2: byLen["2"].self + byLen["2"]["self+oss"] + byLen["2"]["self+builtin"] + byLen["2"]["self+oss+builtin"],
        l3: byLen["3"].self + byLen["3"]["self+oss"] + byLen["3"]["self+builtin"] + byLen["3"]["self+oss+builtin"],
        l4: byLen["4"].self + byLen["4"]["self+oss"] + byLen["4"]["self+builtin"] + byLen["4"]["self+oss+builtin"],
        cls: "dp-row-total",
      },
      {
        key: "external-only",
        label: TIER_LABELS["external-only"],
        total: dp.total_all - dp.total_self_anchored,
        light: dp.total_light - dp.total_self_anchored_light,
        heavy: dp.total_heavy - dp.total_self_anchored_heavy,
        l2: byLen["2"].oss + byLen["2"].builtin + byLen["2"]["oss+builtin"],
        l3: byLen["3"].oss + byLen["3"].builtin + byLen["3"]["oss+builtin"],
        l4: byLen["4"].oss + byLen["4"].builtin + byLen["4"]["oss+builtin"],
        cls: "",
      },
      {
        key: "all",
        label: TIER_LABELS.all,
        total: dp.total_all,
        light: dp.total_light,
        heavy: dp.total_heavy,
        l2: Object.values(byLen["2"]).reduce(function (acc, val) { return acc + val; }, 0),
        l3: Object.values(byLen["3"]).reduce(function (acc, val) { return acc + val; }, 0),
        l4: Object.values(byLen["4"]).reduce(function (acc, val) { return acc + val; }, 0),
        cls: "dp-row-total",
      },
    ];
    rows.forEach(function (row) {
      const tr = el("tr", row.cls);
      tr.appendChild(el("td", "cmd-name", row.label));
      tr.appendChild(el("td", "", row.total.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.light.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.heavy.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.l2.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.l3.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.l4.toLocaleString("ko-KR")));
      tr.addEventListener("click", function () {
        setDpTierFilter(row.key);
      });
      tbody.appendChild(tr);
    });
  }

  function renderHeavyExamples(examples) {
    const grid = document.getElementById("heavy-grid");
    if (!grid) {
      return;
    }
    clearChildren(grid);
    (examples || []).forEach(function (example) {
      const card = el("article", "heavy-card");
      const meta = el("div", "chip-row");
      meta.appendChild(el("span", "chip chip-warn", example.category));
      meta.appendChild(el("span", "chip", example.tier_combo));
      card.appendChild(meta);
      card.appendChild(el("h4", "", example.title));
      card.appendChild(el("p", "", example.why_heavy));

      const bar = el("div", "cmd-bar");
      bar.appendChild(el("code", "", example.command));
      const copyBtn = el("button", "btn-copy", "복사");
      copyBtn.type = "button";
      bindCopyButton(copyBtn, example.command);
      bar.appendChild(copyBtn);
      card.appendChild(bar);

      card.appendChild(el("div", "heavy-guard", "안전장치: " + example.safety_guard));
      grid.appendChild(card);
    });
  }

  function filterAndRenderDpPaths() {
    const needle = state.dpQuery.trim().toLowerCase();
    state.dpFiltered = state.dpPaths.filter(function (entry) {
      if (state.dpTier === "self-anchored" && !entry.selfAnchored) {
        return false;
      }
      if (state.dpTier === "external-only" && entry.selfAnchored) {
        return false;
      }
      if (
        state.dpTier !== "all" &&
        state.dpTier !== "self-anchored" &&
        state.dpTier !== "external-only" &&
        entry.tier !== state.dpTier
      ) {
        return false;
      }
      if (state.dpWeight === "light" && entry.heavy) {
        return false;
      }
      if (state.dpWeight === "heavy" && !entry.heavy) {
        return false;
      }
      if (state.dpLength !== "all" && String(entry.length) !== state.dpLength) {
        return false;
      }
      if (needle && entry.searchText.indexOf(needle) === -1) {
        return false;
      }
      return true;
    });
    renderDpPathPage();
  }

  function renderDpPathPage() {
    const listNode = document.getElementById("dp-path-list");
    const statusNode = document.getElementById("dp-match-status");
    const pageNode = document.getElementById("dp-page-indicator");
    const prevBtn = document.getElementById("dp-prev-page");
    const nextBtn = document.getElementById("dp-next-page");
    if (!listNode || !statusNode || !pageNode) {
      return;
    }
    const total = state.dpFiltered.length;
    const totalPages = Math.max(1, Math.ceil(total / DP_PAGE_SIZE));
    if (state.dpPage >= totalPages) {
      state.dpPage = totalPages - 1;
    }
    const start = state.dpPage * DP_PAGE_SIZE;
    const slice = state.dpFiltered.slice(start, start + DP_PAGE_SIZE);
    statusNode.textContent =
      "필터 일치: " +
      total.toLocaleString("ko-KR") +
      "건 / 전체 DP 경로 " +
      state.dpPaths.length.toLocaleString("ko-KR") +
      "건";
    pageNode.textContent = (state.dpPage + 1) + " / " + totalPages + " 페이지";
    if (prevBtn) {
      prevBtn.disabled = state.dpPage <= 0;
    }
    if (nextBtn) {
      nextBtn.disabled = state.dpPage >= totalPages - 1;
    }

    clearChildren(listNode);
    slice.forEach(function (entry, offset) {
      const card = el("div", "dp-path-card");
      const head = el("div", "dp-path-head");
      const badges = el("div", "chip-row");
      badges.appendChild(el("span", "scenario-badge", "#" + (start + offset + 1)));
      badges.appendChild(el("span", "chip", entry.tier));
      badges.appendChild(el("span", "chip", entry.length + "단계"));
      badges.appendChild(
        el("span", entry.heavy ? "chip chip-warn" : "chip chip-pass", entry.heavy ? "무거움·빌드/스캔" : "경량·즉시 실행")
      );
      head.appendChild(badges);
      card.appendChild(head);

      const bar = el("div", "cmd-bar");
      bar.appendChild(el("code", "", entry.pipeline));
      const copyBtn = el("button", "btn-copy", "복사");
      copyBtn.type = "button";
      bindCopyButton(copyBtn, entry.pipeline);
      bar.appendChild(copyBtn);
      card.appendChild(bar);

      card.appendChild(el("div", "dp-path-desc", entry.description));
      listNode.appendChild(card);
    });
  }

  function applyCounts(dataset) {
    const counts = dataset.counts || {};
    const pairs = [
      ["kpi-self", counts.self],
      ["kpi-oss", counts.oss],
      ["kpi-builtin", counts.builtin],
      ["count-all", counts.total],
      ["count-self", counts.self],
      ["count-oss", counts.oss],
      ["count-builtin", counts.builtin],
      ["kpi-dp-self", counts.dp_self_anchored !== undefined ? counts.dp_self_anchored.toLocaleString("ko-KR") : undefined],
    ];
    pairs.forEach(function (pair) {
      const target = document.getElementById(pair[0]);
      if (target && pair[1] !== undefined) {
        target.textContent = String(pair[1]);
      }
    });
    const meta = document.getElementById("catalog-meta");
    if (meta) {
      meta.textContent =
        "Catalog v" +
        dataset.catalog_version +
        " · Commands: " +
        counts.total +
        " (self " +
        counts.self +
        " / oss " +
        counts.oss +
        " / builtin " +
        counts.builtin +
        ")";
    }
  }

  function renderAll(dataset) {
    state.dataset = dataset;
    applyCounts(dataset);
    renderScenarios(dataset.scenarios || []);
    if (dataset.dp) {
      renderDpSummaryTable(dataset.dp);
      renderHeavyExamples(dataset.dp.heavy_examples || []);
      state.dpPaths = enumerateAllDpPaths(dataset.dp.graph);
      filterAndRenderDpPaths();
    }
    renderCatalogTable();
    renderPipeMatrix(dataset.pipe_matrix || [], dataset.pipe_recipes || []);
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindControls();
    if (window.CLI_SHOWCASE_DATA && typeof window.CLI_SHOWCASE_DATA === "object") {
      renderAll(window.CLI_SHOWCASE_DATA);
      return;
    }
    fetch("./data.json")
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.json();
      })
      .then(renderAll)
      .catch(function (loadError) {
        const grid = document.getElementById("scenario-grid");
        if (grid) {
          grid.appendChild(el("p", "table-footnote", "데이터 로드 실패: " + loadError.message));
        }
      });
  });
})();
