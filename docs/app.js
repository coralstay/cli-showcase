"use strict";

(function () {
  const state = {
    dataset: null,
    activeKind: "all",
    query: "",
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

    document.querySelectorAll(".pill").forEach(function (button) {
      button.addEventListener("click", function () {
        document.querySelectorAll(".pill").forEach(function (other) {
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
