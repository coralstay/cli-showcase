"use strict";

(function () {
  const state = {
    dataset: null,
    activeScenarioTier: "all",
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
  const SAFE_GIF_PATH_PATTERN = /^assets\/gifs\/[A-Za-z0-9._-]+\.gif$/;
  const TIER_BIT = Object.assign(Object.create(null), { self: 1, oss: 2, builtin: 4 });
  const MASK_NAME = Object.assign(Object.create(null), {
    1: "self",
    3: "self+oss",
    5: "self+builtin",
    7: "self+oss+builtin",
    2: "oss",
    4: "builtin",
    6: "oss+builtin",
  });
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

  function fallbackCopyText(textToCopy) {
    const helper = document.createElement("textarea");
    helper.value = textToCopy;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (_err) {
      copied = false;
    }
    document.body.removeChild(helper);
    return copied;
  }

  function bindCopyButton(button, textToCopy, label) {
    let resetTimer = null;
    if (label) {
      button.setAttribute("aria-label", label + " 명령 복사");
    }
    function showFeedback(message) {
      button.textContent = message;
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
      }
      resetTimer = window.setTimeout(function () {
        button.textContent = "복사";
        resetTimer = null;
      }, 1400);
    }
    button.addEventListener("click", function () {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(textToCopy)
          .then(function () {
            showFeedback("복사됨");
          })
          .catch(function () {
            showFeedback(fallbackCopyText(textToCopy) ? "복사됨" : "복사 실패");
          });
        return;
      }
      showFeedback(fallbackCopyText(textToCopy) ? "복사됨" : "복사 실패");
    });
  }

  function isSafeGifPath(gifPath) {
    return typeof gifPath === "string" && SAFE_GIF_PATH_PATTERN.test(gifPath);
  }

  function preferredScrollBehavior() {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return "auto";
    }
    return "smooth";
  }

  function transitionTypes(vertex, activeTypes) {
    if (!vertex || typeof vertex !== "object" || !Array.isArray(activeTypes) || activeTypes.length === 0) {
      return null;
    }
    if (vertex.type_map && typeof vertex.type_map === "object" && !Array.isArray(vertex.type_map)) {
      const produced = Object.create(null);
      let matched = false;
      for (let idx = 0; idx < activeTypes.length; idx += 1) {
        if (!Object.prototype.hasOwnProperty.call(vertex.type_map, activeTypes[idx])) {
          continue;
        }
        const mapped = vertex.type_map[activeTypes[idx]];
        if (Array.isArray(mapped)) {
          matched = true;
          for (let j = 0; j < mapped.length; j += 1) {
            produced[mapped[j]] = true;
          }
        }
      }
      return matched ? Object.keys(produced) : null;
    }
    const inLookup = Object.create(null);
    const inTypes = Array.isArray(vertex.in_types) ? vertex.in_types : [];
    for (let idx = 0; idx < inTypes.length; idx += 1) {
      inLookup[inTypes[idx]] = true;
    }
    const matchedTypes = [];
    for (let idx = 0; idx < activeTypes.length; idx += 1) {
      if (inLookup[activeTypes[idx]]) {
        matchedTypes.push(activeTypes[idx]);
      }
    }
    if (matchedTypes.length === 0) {
      return null;
    }
    if (vertex.preserves_type) {
      return matchedTypes;
    }
    return Array.isArray(vertex.out_types) ? vertex.out_types.slice() : [];
  }

  function enumerateAllDpPaths(graph) {
    if (!graph || !Array.isArray(graph.vertices) || !graph.adjacency || typeof graph.adjacency !== "object") {
      return [];
    }
    const byId = Object.create(null);
    const safeAdjacency = Object.create(null);
    Object.keys(graph.adjacency).forEach(function (key) {
      if (Array.isArray(graph.adjacency[key])) {
        safeAdjacency[key] = graph.adjacency[key];
      }
    });
    graph.vertices.forEach(function (vertex) {
      if (vertex && typeof vertex.id === "string") {
        byId[vertex.id] = vertex;
      }
    });
    const results = [];

    function walk(vertex, activeTypes, usedCmds, pathNodes, mask, hasHeavy) {
      if (pathNodes.length >= 2) {
        const maskKey = MASK_NAME[mask];
        if (!maskKey) {
          return;
        }
        results.push({
          tier: maskKey,
          selfAnchored: (mask & TIER_BIT.self) !== 0,
          heavy: hasHeavy,
          length: pathNodes.length,
          commands: pathNodes.map(function (node) { return node.cmd || ""; }),
          pipeline: pathNodes.map(function (node) { return node.snippet || ""; }).join(" | "),
          description: pathNodes.map(function (node) { return node.role_ko || ""; }).join(" -> "),
          searchText: pathNodes.map(function (node) {
            return (node.cmd || "") + " " + (node.snippet || "") + " " + (node.role_ko || "") + " " + (node.weight_category || "");
          }).join(" ").toLowerCase(),
        });
      }
      const edges = Array.isArray(safeAdjacency[vertex.id]) ? safeAdjacency[vertex.id] : [];
      for (let index = 0; index < edges.length; index += 1) {
        const edge = edges[index];
        const nextVertex = edge && typeof edge.to === "string" ? byId[edge.to] : undefined;
        const nextTierBit = nextVertex ? TIER_BIT[nextVertex.kind] : 0;
        if (!nextVertex || !nextTierBit || usedCmds[nextVertex.cmd]) {
          continue;
        }
        const nextTypes = transitionTypes(nextVertex, activeTypes);
        if (nextTypes === null) {
          continue;
        }
        const nextUsed = Object.assign(Object.create(null), usedCmds);
        nextUsed[nextVertex.cmd] = true;
        pathNodes.push(nextVertex);
        walk(
          nextVertex,
          nextTypes,
          nextUsed,
          pathNodes,
          mask | nextTierBit,
          hasHeavy || Boolean(nextVertex.heavy)
        );
        pathNodes.pop();
      }
    }

    graph.vertices.forEach(function (vertex) {
      const startTierBit = vertex && typeof vertex === "object" ? TIER_BIT[vertex.kind] : 0;
      if (vertex && vertex.stage === 0 && startTierBit) {
        const initialUsed = Object.create(null);
        initialUsed[vertex.cmd] = true;
        const startTypes = Array.isArray(vertex.out_types) ? vertex.out_types.slice() : [];
        walk(
          vertex,
          startTypes,
          initialUsed,
          [vertex],
          startTierBit,
          Boolean(vertex.heavy)
        );
      }
    });

    results.sort(function (left, right) {
      if (left.heavy !== right.heavy) {
        return left.heavy ? 1 : -1;
      }
      if (left.length !== right.length) {
        return left.length - right.length;
      }
      if (left.pipeline < right.pipeline) {
        return -1;
      }
      return left.pipeline > right.pipeline ? 1 : 0;
    });
    return results;
  }

  if (typeof window !== "undefined") {
    window.__CLI_SHOWCASE_INTERNAL__ = {
      enumerateAllDpPaths: enumerateAllDpPaths,
      transitionTypes: transitionTypes,
      isSafeGifPath: isSafeGifPath,
      renderAll: renderAll,
    };
  }

  function openLightbox(title, gifPath) {
    const dialog = document.getElementById("gif-lightbox");
    const img = document.getElementById("lightbox-img");
    const titleNode = document.getElementById("lightbox-title");
    if (!dialog || !img || !titleNode || !isSafeGifPath(gifPath)) {
      return;
    }
    titleNode.textContent = title;
    img.src = gifPath;
    img.alt = title + " 실행 화면";
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function appendCommandBar(parent, commandText, copyLabel, captionText) {
    if (captionText) {
      parent.appendChild(el("div", "cmd-label", captionText));
    }
    const bar = el("div", "cmd-bar");
    bar.appendChild(el("code", "", commandText));
    const copyBtn = el("button", "btn-copy", "복사");
    copyBtn.type = "button";
    bindCopyButton(copyBtn, commandText, copyLabel);
    bar.appendChild(copyBtn);
    parent.appendChild(bar);
  }

  function renderScenarios(scenarios) {
    const grid = document.getElementById("scenario-grid");
    const statusNode = document.getElementById("scenario-match-status");
    if (!grid) {
      return;
    }
    const filtered = (scenarios || []).filter(function (scenario) {
      if (state.activeScenarioTier === "all") {
        return true;
      }
      return scenario.tier_combo === state.activeScenarioTier;
    });
    if (statusNode) {
      statusNode.textContent = "표시 중: " + filtered.length + " / 전체 " + (scenarios || []).length + "종";
    }
    clearChildren(grid);
    filtered.forEach(function (scenario) {
      const card = el("article", "scenario-card");
      const top = el("div", "scenario-top");
      const meta = el("div", "scenario-meta");
      const orderText = String(scenario.order).padStart(2, "0");
      meta.appendChild(el("span", "scenario-badge", "SCENARIO " + orderText));

      const chips = el("div", "chip-row");
      if (scenario.tier_combo) {
        chips.appendChild(el("span", "chip chip-pass", scenario.tier_combo));
      }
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
      if (isSafeGifPath(scenario.gif_path)) {
        img.src = scenario.gif_path;
      }
      img.alt = scenario.title + " 터미널 실행 GIF";
      img.loading = "lazy";
      gifButton.appendChild(img);
      gifButton.addEventListener("click", function () {
        openLightbox(scenario.title, scenario.gif_path);
      });
      card.appendChild(gifButton);

      const body = el("div", "scenario-body");
      appendCommandBar(body, scenario.command, "시나리오 " + orderText + " 기본", "실행 파이프");
      if (scenario.full_audit_command && scenario.full_audit_command !== scenario.command) {
        appendCommandBar(body, scenario.full_audit_command, "시나리오 " + orderText + " 연계", "연계 · 전체 감사 명령");
      }

      const details = el("details", "sample-details");
      details.appendChild(el("summary", "", "실측 표준 출력 (JSON / 텍스트) 및 녹화 소스 보기"));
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
    const allCommands = Array.isArray(state.dataset.commands) ? state.dataset.commands : [];
    const filtered = allCommands.filter(function (entry) {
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
    if (filtered.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = el("td", "dp-empty-state", "조건에 일치하는 명령줄 도구가 없습니다. 계층 필터나 검색어를 조정해 보세요.");
      emptyCell.setAttribute("colspan", "6");
      emptyRow.appendChild(emptyCell);
      tbody.appendChild(emptyRow);
    } else {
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
    }
    status.textContent = "표시 중: " + filtered.length + " / 전체 " + allCommands.length + "개 명령";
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
        const producers = Array.isArray(item.producers) ? item.producers : [];
        (producers.length ? producers : ["-"]).forEach(function (name) {
          prodChips.appendChild(el("span", "chip chip-pass", name));
        });
        prodWrap.appendChild(prodChips);
        card.appendChild(prodWrap);

        const consWrap = el("div", "");
        consWrap.appendChild(el("div", "matrix-group-label", "표준 입력 소비자 (--from-stdin)"));
        const consChips = el("div", "chip-row");
        const consumers = Array.isArray(item.consumers) ? item.consumers : [];
        (consumers.length ? consumers : ["jq / 후속 셸 파이프"]).forEach(function (name) {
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
        appendCommandBar(box, recipe.pipeline, recipe.title);
        recipeList.appendChild(box);
      });
    }
  }

  function safeLenCount(byLen, lenKey, maskKey) {
    if (!byLen || !byLen[lenKey]) {
      return 0;
    }
    return Number(byLen[lenKey][maskKey] || 0);
  }

  function renderDpSummaryTable(dp) {
    const tbody = document.getElementById("dp-summary-tbody");
    if (!tbody || !dp) {
      return;
    }
    clearChildren(tbody);
    const byLen = dp.by_length_and_mask || {};
    const byMask = dp.by_mask || {};
    const lightMask = dp.light_by_mask || {};
    const heavyMask = dp.heavy_by_mask || {};

    function sumLen(lenKey, keys) {
      return keys.reduce(function (acc, key) { return acc + safeLenCount(byLen, lenKey, key); }, 0);
    }

    const selfKeys = ["self", "self+oss", "self+builtin", "self+oss+builtin"];
    const extKeys = ["oss", "builtin", "oss+builtin"];
    const allKeys = selfKeys.concat(extKeys);
    const rows = [
      { key: "self", label: TIER_LABELS.self, total: byMask.self || 0, light: lightMask.self || 0, heavy: heavyMask.self || 0, l2: safeLenCount(byLen, "2", "self"), l3: safeLenCount(byLen, "3", "self"), l4: safeLenCount(byLen, "4", "self"), cls: "" },
      { key: "self+oss", label: TIER_LABELS["self+oss"], total: byMask["self+oss"] || 0, light: lightMask["self+oss"] || 0, heavy: heavyMask["self+oss"] || 0, l2: safeLenCount(byLen, "2", "self+oss"), l3: safeLenCount(byLen, "3", "self+oss"), l4: safeLenCount(byLen, "4", "self+oss"), cls: "" },
      { key: "self+builtin", label: TIER_LABELS["self+builtin"], total: byMask["self+builtin"] || 0, light: lightMask["self+builtin"] || 0, heavy: heavyMask["self+builtin"] || 0, l2: safeLenCount(byLen, "2", "self+builtin"), l3: safeLenCount(byLen, "3", "self+builtin"), l4: safeLenCount(byLen, "4", "self+builtin"), cls: "" },
      { key: "self+oss+builtin", label: TIER_LABELS["self+oss+builtin"], total: byMask["self+oss+builtin"] || 0, light: lightMask["self+oss+builtin"] || 0, heavy: heavyMask["self+oss+builtin"] || 0, l2: safeLenCount(byLen, "2", "self+oss+builtin"), l3: safeLenCount(byLen, "3", "self+oss+builtin"), l4: safeLenCount(byLen, "4", "self+oss+builtin"), cls: "" },
      { key: "self-anchored", label: TIER_LABELS["self-anchored"], total: dp.total_self_anchored || 0, light: dp.total_self_anchored_light || 0, heavy: dp.total_self_anchored_heavy || 0, l2: sumLen("2", selfKeys), l3: sumLen("3", selfKeys), l4: sumLen("4", selfKeys), cls: "dp-row-total" },
      { key: "external-only", label: TIER_LABELS["external-only"], total: (dp.total_all || 0) - (dp.total_self_anchored || 0), light: (dp.total_light || 0) - (dp.total_self_anchored_light || 0), heavy: (dp.total_heavy || 0) - (dp.total_self_anchored_heavy || 0), l2: sumLen("2", extKeys), l3: sumLen("3", extKeys), l4: sumLen("4", extKeys), cls: "" },
      { key: "all", label: TIER_LABELS.all, total: dp.total_all || 0, light: dp.total_light || 0, heavy: dp.total_heavy || 0, l2: sumLen("2", allKeys), l3: sumLen("3", allKeys), l4: sumLen("4", allKeys), cls: "dp-row-total" },
    ];
    rows.forEach(function (row) {
      const tr = el("tr", row.cls);
      tr.setAttribute("data-tier-row", row.key);
      const labelCell = el("td", "cmd-name");
      const rowButton = el("button", "dp-row-btn", row.label);
      rowButton.type = "button";
      rowButton.setAttribute("data-tier-btn", row.key);
      rowButton.setAttribute("aria-pressed", "false");
      labelCell.appendChild(rowButton);
      tr.appendChild(labelCell);
      tr.appendChild(el("td", "", row.total.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.light.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.heavy.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.l2.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.l3.toLocaleString("ko-KR")));
      tr.appendChild(el("td", "", row.l4.toLocaleString("ko-KR")));
      function activateRow() {
        setDpTierFilter(row.key);
        const anchor = document.getElementById("dp-list-anchor");
        if (anchor && typeof anchor.scrollIntoView === "function") {
          anchor.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
        }
      }
      tr.addEventListener("click", activateRow);
      tbody.appendChild(tr);
    });
  }

  function renderUnmodeledCommands(commands) {
    const listNode = document.getElementById("dp-unmodeled-list");
    if (!listNode) {
      return;
    }
    clearChildren(listNode);
    (commands || []).forEach(function (item) {
      const li = document.createElement("li");
      li.appendChild(el("code", "", item.cmd));
      li.appendChild(document.createTextNode(" (" + item.kind + "): " + item.reason));
      listNode.appendChild(li);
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
      appendCommandBar(card, example.command, example.title);
      card.appendChild(el("div", "heavy-guard", "안전장치: " + example.safety_guard));
      grid.appendChild(card);
    });
  }

  function setDpTierFilter(tierKey) {
    state.dpTier = tierKey;
    state.dpPage = 0;
    document.querySelectorAll("#dp-tier-pills .pill").forEach(function (button) {
      const isMatch = button.getAttribute("data-tier") === tierKey;
      button.classList.toggle("active", isMatch);
      button.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
    document.querySelectorAll("#dp-summary-tbody tr").forEach(function (row) {
      const isSelected = row.getAttribute("data-tier-row") === tierKey;
      row.classList.toggle("dp-row-selected", isSelected);
      const rowButton = row.querySelector(".dp-row-btn");
      if (rowButton) {
        rowButton.setAttribute("aria-pressed", isSelected ? "true" : "false");
      }
    });
    filterAndRenderDpPaths();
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

  function updatePagerControls(total, totalPages, statusText, pageText) {
    const statusIds = ["dp-match-status", "dp-match-status-bottom"];
    const pageIds = ["dp-page-indicator", "dp-page-indicator-bottom"];
    const prevIds = ["dp-prev-page", "dp-prev-page-bottom"];
    const nextIds = ["dp-next-page", "dp-next-page-bottom"];
    statusIds.forEach(function (id) {
      const node = document.getElementById(id);
      if (node) {
        node.textContent = statusText;
      }
    });
    pageIds.forEach(function (id) {
      const node = document.getElementById(id);
      if (node) {
        node.textContent = pageText;
      }
    });
    prevIds.forEach(function (id) {
      const btn = document.getElementById(id);
      if (btn) {
        btn.disabled = total === 0 || state.dpPage <= 0;
      }
    });
    nextIds.forEach(function (id) {
      const btn = document.getElementById(id);
      if (btn) {
        btn.disabled = total === 0 || state.dpPage >= totalPages - 1;
      }
    });
  }

  function renderDpPathPage() {
    const listNode = document.getElementById("dp-path-list");
    if (!listNode) {
      return;
    }
    const total = state.dpFiltered.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / DP_PAGE_SIZE);
    if (totalPages === 0) {
      state.dpPage = 0;
    } else if (state.dpPage >= totalPages) {
      state.dpPage = totalPages - 1;
    }
    const statusText =
      "필터 일치: " +
      total.toLocaleString("ko-KR") +
      "건 / 전체 유효 경로 " +
      state.dpPaths.length.toLocaleString("ko-KR") +
      "건";
    const pageText = totalPages === 0 ? "0 / 0 페이지" : (state.dpPage + 1) + " / " + totalPages + " 페이지";
    updatePagerControls(total, totalPages, statusText, pageText);

    clearChildren(listNode);
    if (total === 0) {
      listNode.appendChild(el("div", "dp-empty-state", "일치하는 파이프 경로가 없습니다. 계층·무게·길이 필터나 검색어를 조정해 보세요."));
      return;
    }

    const start = state.dpPage * DP_PAGE_SIZE;
    const slice = state.dpFiltered.slice(start, start + DP_PAGE_SIZE);
    slice.forEach(function (entry, offset) {
      const card = el("div", "dp-path-card");
      const head = el("div", "dp-path-head");
      const badges = el("div", "chip-row");
      const rank = start + offset + 1;
      badges.appendChild(el("span", "scenario-badge", "#" + rank));
      badges.appendChild(el("span", "chip", entry.tier));
      badges.appendChild(el("span", "chip", entry.length + "단계"));
      badges.appendChild(
        el("span", entry.heavy ? "chip chip-warn" : "chip chip-pass", entry.heavy ? "무거움·빌드/스캔" : "경량·즉시 실행")
      );
      head.appendChild(badges);
      card.appendChild(head);
      appendCommandBar(card, entry.pipeline, "경로 #" + rank);
      card.appendChild(el("div", "dp-path-desc", entry.description));
      listNode.appendChild(card);
    });
  }

  function changeDpPage(delta, scrollToTop) {
    const totalPages = Math.ceil(state.dpFiltered.length / DP_PAGE_SIZE);
    const nextPage = state.dpPage + delta;
    if (nextPage < 0 || nextPage >= totalPages) {
      return;
    }
    state.dpPage = nextPage;
    renderDpPathPage();
    if (scrollToTop) {
      const topPager = document.getElementById("dp-pager-top");
      if (topPager && typeof topPager.scrollIntoView === "function") {
        topPager.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
      }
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

    document.querySelectorAll("#scenario-tier-pills .pill").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll("#scenario-tier-pills .pill").forEach(function (other) {
          other.classList.remove("active");
          other.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
        state.activeScenarioTier = button.getAttribute("data-scenario-tier") || "all";
        if (state.dataset) {
          renderScenarios(state.dataset.scenarios || []);
        }
      });
    });

    document.querySelectorAll("#catalog .pill").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll("#catalog .pill").forEach(function (other) {
          other.classList.remove("active");
          other.setAttribute("aria-pressed", "false");
        });
        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");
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
    const lightboxImg = document.getElementById("lightbox-img");
    if (closeBtn && dialog) {
      closeBtn.addEventListener("click", function () {
        if (typeof dialog.close === "function") {
          dialog.close();
        }
      });
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog && typeof dialog.close === "function") {
          dialog.close();
        }
      });
      dialog.addEventListener("close", function () {
        if (lightboxImg) {
          lightboxImg.removeAttribute("src");
        }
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

    [["dp-prev-page", -1, false], ["dp-next-page", 1, false], ["dp-prev-page-bottom", -1, true], ["dp-next-page-bottom", 1, true]].forEach(function (cfg) {
      const button = document.getElementById(cfg[0]);
      if (button) {
        button.addEventListener("click", function () {
          changeDpPage(cfg[1], cfg[2]);
        });
      }
    });
  }

  function applyCounts(dataset) {
    const counts = dataset.counts || {};
    const fmt = function (value) {
      return value !== undefined ? Number(value).toLocaleString("ko-KR") : undefined;
    };
    const heavyCount = dataset.dp && Array.isArray(dataset.dp.heavy_examples) ? dataset.dp.heavy_examples.length : undefined;
    const auditLabel = counts.audit_rules !== undefined ? "CLI-01~" + String(counts.audit_rules).padStart(2, "0") : undefined;
    const pairs = [
      ["kpi-self", fmt(counts.self)],
      ["kpi-oss", fmt(counts.oss)],
      ["kpi-builtin", fmt(counts.builtin)],
      ["kpi-audit", auditLabel],
      ["desc-self-count", fmt(counts.self)],
      ["heading-heavy", fmt(heavyCount)],
      ["count-all", fmt(counts.total)],
      ["count-self", fmt(counts.self)],
      ["count-oss", fmt(counts.oss)],
      ["count-builtin", fmt(counts.builtin)],
      ["nav-scenarios", fmt(counts.scenarios)],
      ["heading-scenarios", fmt(counts.scenarios)],
      ["nav-dp-total", fmt(counts.dp_total)],
      ["nav-cmd-total", fmt(counts.total)],
      ["kpi-dp-self", fmt(counts.dp_self_anchored)],
      ["kpi-dp-total", fmt(counts.dp_total)],
      ["dp-pill-all-count", fmt(counts.dp_total)],
      ["dp-desc-total", fmt(counts.total)],
      ["dp-desc-modeled", fmt(counts.dp_modeled_commands)],
      ["dp-desc-wire-types", fmt(counts.dp_wire_types)],
      ["dp-desc-unmodeled", fmt(counts.dp_unmodeled_commands)],
      ["dp-unmodeled-total-ref", fmt(counts.total)],
      ["dp-unmodeled-modeled-ref", fmt(counts.dp_modeled_commands)],
      ["dp-unmodeled-excl-ref", fmt(counts.dp_unmodeled_commands)],
      ["arch-dp-total", fmt(counts.dp_total)],
      ["arch-dp-light", fmt(counts.dp_light)],
      ["arch-dp-heavy", fmt(counts.dp_heavy)],
      ["arch-wire-types", fmt(counts.dp_wire_types)],
    ];
    pairs.forEach(function (pair) {
      const target = document.getElementById(pair[0]);
      if (target && pair[1] !== undefined) {
        target.textContent = String(pair[1]);
      }
    });
    const scenarioList = dataset.scenarios || [];
    const tierCounts = Object.create(null);
    scenarioList.forEach(function (item) {
      const key = item.tier_combo || "other";
      tierCounts[key] = (tierCounts[key] || 0) + 1;
    });
    [
      ["sc-count-all", scenarioList.length],
      ["sc-count-self-oss", tierCounts["self+oss"] || 0],
      ["sc-count-self-builtin", tierCounts["self+builtin"] || 0],
      ["sc-count-self-oss-builtin", tierCounts["self+oss+builtin"] || 0],
      ["sc-count-oss-builtin", tierCounts["oss+builtin"] || 0],
    ].forEach(function (pair) {
      const node = document.getElementById(pair[0]);
      if (node) {
        node.textContent = String(pair[1]);
      }
    });
    const auditSummary = document.getElementById("kpi-audit-summary");
    if (auditSummary && counts.self !== undefined && counts.audit_checks_total !== undefined) {
      auditSummary.textContent =
        counts.self + "종 전수 " + counts.audit_checks_total + "/" + counts.audit_checks_total + " 블랙박스 통과";
    }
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
        ") · Verified DP Paths: " +
        fmt(counts.dp_total);
    }
  }

  function renderAll(dataset) {
    state.dataset = dataset;
    applyCounts(dataset);
    renderScenarios(dataset.scenarios || []);
    if (dataset.dp) {
      renderDpSummaryTable(dataset.dp);
      renderUnmodeledCommands(dataset.dp.unmodeled_commands || []);
      renderHeavyExamples(dataset.dp.heavy_examples || []);
      state.dpPaths = enumerateAllDpPaths(dataset.dp.graph);
      setDpTierFilter(state.dpTier);
    }
    renderCatalogTable();
    renderPipeMatrix(dataset.pipe_matrix || [], dataset.pipe_recipes || []);
  }

  if (typeof document !== "undefined") {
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
  }
})();
