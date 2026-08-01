(() => {
  "use strict";

  const data = window.CodexNavigatorData;
  if (!data) {
    console.error("Die Navigatordaten konnten nicht geladen werden.");
    return;
  }

  const { categories, practiceAreas, depthLabels, practiceExamples } = data;
  const capabilities = categories.flatMap((category) =>
    category.items.map((item) => ({ ...item, categoryId: category.id, categoryLabel: category.label }))
  );
  const capabilityById = new Map(capabilities.map((item) => [item.id, item]));
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const areaById = new Map(practiceAreas.map((area) => [area.id, area]));
  const exampleById = new Map(practiceExamples.map((example) => [example.id, example]));

  const areaDescriptions = {
    "personal-site": "Biografische Texte, ruhiges Premium-Design und eine datensparsame öffentliche Version der persönlichen digitalen Heimat.",
    "real-estate": "Produktlogik, Verkäuferreise und sichere Pilot-Abnahme für Immobilien- und Verkaufscoach-Projekte.",
    "private-pwa": "Funktionsparität, Safari-Fehlersuche und verlässliche Releases für private mobile Anwendungen.",
    travel: "Realistische Tagesplanung, Offline-Nutzung und geprüfte Aktualisierungen für private Reise- und Alltagspläne.",
    files: "Bestandsaufnahme, beweissichere Dublettenprüfung und reversible Ordnung ohne vorschnelles Löschen.",
    github: "Repository-Status, Pull Requests, CI und nachvollziehbare GitHub-Pages-Veröffentlichungen.",
    data: "PDF-Auswertung, Tabellenqualität und belastbare Entscheidungsdashboards mit klarer Aussagekette.",
    knowledge: "Projektprioritäten, gepflegtes Notion-Wissen und kontrollierte Automationen für wiederkehrende Abläufe."
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const currentPage = document.body.dataset.page;

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function addOption(select, value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.append(option);
  }

  function setQuery(values) {
    const url = new URL(window.location.href);
    Object.entries(values).forEach(([key, value]) => {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    });
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function formatNumber(value) {
    return String(value).padStart(2, "0");
  }

  function initMobileMenu() {
    const menu = $(".mobile-menu");
    if (!menu) return;

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", () => menu.removeAttribute("open"));
    });

    document.addEventListener("click", (event) => {
      if (menu.open && !menu.contains(event.target)) menu.removeAttribute("open");
    });
  }

  function setSharedCounts() {
    $$('[data-count="capabilities"]').forEach((element) => {
      element.textContent = capabilities.length;
    });
    $$('[data-count="categories"]').forEach((element) => {
      element.textContent = categories.length;
    });
    $$('[data-count="examples"]').forEach((element) => {
      element.textContent = practiceExamples.length;
    });
    $$('[data-count="areas"]').forEach((element) => {
      element.textContent = practiceAreas.length;
    });
  }

  function initHome() {
    const areaGrid = $("#home-area-grid");
    if (!areaGrid) return;

    practiceAreas.forEach((area, index) => {
      const examples = practiceExamples.filter((example) => example.area === area.id);
      const link = createElement("a", "area-preview");
      link.href = `praxis.html?area=${encodeURIComponent(area.id)}`;
      link.append(
        createElement("span", "area-preview__number", formatNumber(index + 1)),
        createElement("strong", "", area.label),
        createElement("span", "area-preview__count", `${examples.length} Beispiele`)
      );
      areaGrid.append(link);
    });
  }

  function initCapabilities() {
    const categorySelect = $("#category-select");
    const abilitySelect = $("#ability-select");
    const categoryIndex = $("#category-index");
    const capabilityTiles = $("#capability-tiles");
    if (!categorySelect || !abilitySelect || !categoryIndex || !capabilityTiles) return;

    categories.forEach((category) => addOption(categorySelect, category.id, category.label));

    const params = new URLSearchParams(window.location.search);
    const requestedItem = capabilityById.get(params.get("item"));
    const requestedCategory = categoryById.get(params.get("category"));
    let selectedCategory = requestedItem?.categoryId || requestedCategory?.id || categories[0].id;
    let selectedItem = requestedItem?.id || categoryById.get(selectedCategory).items[0].id;

    function renderCategoryIndex() {
      categoryIndex.replaceChildren();
      categories.forEach((category, index) => {
        const listItem = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.category = category.id;
        button.setAttribute("aria-pressed", String(category.id === selectedCategory));
        button.append(
          createElement("span", "category-index__number", formatNumber(index + 1)),
          createElement("strong", "", category.label),
          createElement("span", "category-index__count", String(category.items.length))
        );
        button.addEventListener("click", () => selectCategory(category.id));
        listItem.append(button);
        categoryIndex.append(listItem);
      });
    }

    function fillAbilitySelect() {
      const category = categoryById.get(selectedCategory);
      abilitySelect.replaceChildren();
      category.items.forEach((item) => addOption(abilitySelect, item.id, `${item.number} · ${item.title}`));
      if (!category.items.some((item) => item.id === selectedItem)) selectedItem = category.items[0].id;
      abilitySelect.value = selectedItem;
    }

    function renderTiles() {
      const category = categoryById.get(selectedCategory);
      capabilityTiles.replaceChildren();
      category.items.forEach((item) => {
        const button = createElement("button", "capability-tile");
        button.type = "button";
        button.setAttribute("aria-pressed", String(item.id === selectedItem));
        button.append(
          createElement("span", "", item.number),
          createElement("strong", "", item.title)
        );
        button.addEventListener("click", () => selectItem(item.id, true));
        capabilityTiles.append(button);
      });
    }

    function renderDetail() {
      const item = capabilityById.get(selectedItem);
      if (!item) return;
      const category = categoryById.get(item.categoryId);
      const indexInCategory = category.items.findIndex((entry) => entry.id === item.id) + 1;

      $("#detail-sequence").textContent = `${formatNumber(indexInCategory)} / ${formatNumber(category.items.length)}`;
      $("#detail-status").textContent = item.status;
      $("#detail-icon").textContent = String(item.number).padStart(2, "0");
      $("#detail-category").textContent = item.categoryLabel;
      $("#detail-title").textContent = item.title;
      $("#detail-summary").textContent = item.summary;
      $("#detail-boundary").textContent = item.boundary;
      $("#category-tile-heading").textContent = `${item.categoryLabel} im Überblick`;

      const actionList = $("#detail-actions");
      actionList.replaceChildren();
      item.actions.forEach((action) => actionList.append(createElement("li", "", action)));

      const related = practiceExamples.filter((example) => example.capabilityId === item.id);
      const relatedLink = $("#detail-related-link");
      if (related.length) {
        relatedLink.hidden = false;
        relatedLink.href = `praxis.html?capability=${encodeURIComponent(item.id)}`;
        relatedLink.textContent = `${related.length} passende${related.length === 1 ? "s" : ""} Praxisbeispiel${related.length === 1 ? "" : "e"} öffnen`;
      } else {
        relatedLink.hidden = true;
      }
    }

    function selectCategory(categoryId) {
      const category = categoryById.get(categoryId);
      if (!category) return;
      selectedCategory = category.id;
      selectedItem = category.items[0].id;
      categorySelect.value = selectedCategory;
      fillAbilitySelect();
      renderCategoryIndex();
      renderTiles();
      renderDetail();
      setQuery({ category: selectedCategory, item: selectedItem });
    }

    function selectItem(itemId, focusDetail = false) {
      const item = capabilityById.get(itemId);
      if (!item) return;
      selectedItem = item.id;
      if (item.categoryId !== selectedCategory) {
        selectedCategory = item.categoryId;
        categorySelect.value = selectedCategory;
        fillAbilitySelect();
        renderCategoryIndex();
      }
      abilitySelect.value = selectedItem;
      renderTiles();
      renderDetail();
      setQuery({ category: selectedCategory, item: selectedItem });
      if (focusDetail && window.matchMedia("(max-width: 960px)").matches) {
        $("#capability-detail").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    categorySelect.addEventListener("change", () => selectCategory(categorySelect.value));
    abilitySelect.addEventListener("change", () => selectItem(abilitySelect.value));

    categorySelect.value = selectedCategory;
    fillAbilitySelect();
    renderCategoryIndex();
    renderTiles();
    renderDetail();
    setQuery({ category: selectedCategory, item: selectedItem });
  }

  function initPractice() {
    const areaSelect = $("#practice-area");
    const depthSelect = $("#practice-depth");
    const capabilitySelect = $("#practice-capability");
    const searchInput = $("#practice-search");
    const resetButton = $("#practice-reset");
    const resultList = $("#practice-results");
    if (!areaSelect || !depthSelect || !capabilitySelect || !searchInput || !resultList) return;

    addOption(areaSelect, "", `Alle Anwendungsbereiche (${practiceExamples.length})`);
    practiceAreas.forEach((area) => {
      const count = practiceExamples.filter((example) => example.area === area.id).length;
      addOption(areaSelect, area.id, `${area.label} (${count})`);
    });

    addOption(depthSelect, "", "Alle Arbeitstiefen");
    Object.entries(depthLabels).forEach(([id, label]) => addOption(depthSelect, id, label));

    addOption(capabilitySelect, "", "Alle zugeordneten Fähigkeiten");
    const usedCapabilityIds = [...new Set(practiceExamples.map((example) => example.capabilityId))];
    capabilities
      .filter((item) => usedCapabilityIds.includes(item.id))
      .sort((a, b) => a.title.localeCompare(b.title, "de"))
      .forEach((item) => addOption(capabilitySelect, item.id, item.title));

    const params = new URLSearchParams(window.location.search);
    areaSelect.value = areaById.has(params.get("area")) ? params.get("area") : "";
    depthSelect.value = depthLabels[params.get("depth")] ? params.get("depth") : "";
    capabilitySelect.value = capabilityById.has(params.get("capability")) ? params.get("capability") : "";
    searchInput.value = (params.get("q") || "").slice(0, 80);
    let selectedExample = exampleById.has(params.get("example")) ? params.get("example") : "";

    function getFilteredExamples() {
      const query = searchInput.value.trim().toLocaleLowerCase("de");
      return practiceExamples.filter((example) => {
        const matchesArea = !areaSelect.value || example.area === areaSelect.value;
        const matchesDepth = !depthSelect.value || example.depth === depthSelect.value;
        const matchesCapability = !capabilitySelect.value || example.capabilityId === capabilitySelect.value;
        const haystack = [
          example.title,
          example.example,
          example.outcome,
          example.does,
          example.prompt,
          areaById.get(example.area)?.label,
          capabilityById.get(example.capabilityId)?.title
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("de");
        return matchesArea && matchesDepth && matchesCapability && (!query || haystack.includes(query));
      });
    }

    function renderResults() {
      const filtered = getFilteredExamples();
      if (!filtered.some((example) => example.id === selectedExample)) selectedExample = filtered[0]?.id || "";
      $("#practice-result-count").textContent = `${filtered.length} von ${practiceExamples.length}`;
      resultList.replaceChildren();

      if (!filtered.length) {
        resultList.append(createElement("p", "empty-state", "Keine passende Kombination gefunden. Setze einen Filter zurück oder verwende einen anderen Suchbegriff."));
        $("#practice-detail").hidden = true;
        $("#practice-capability-link").hidden = true;
      } else {
        $("#practice-detail").hidden = false;
        filtered.forEach((example, index) => {
          const button = createElement("button", "result-card");
          button.type = "button";
          button.setAttribute("aria-pressed", String(example.id === selectedExample));
          const body = createElement("span", "result-card__body");
          body.append(
            createElement("strong", "", example.title),
            createElement(
              "span",
              "result-card__meta",
              `${areaById.get(example.area).label} · ${depthLabels[example.depth]}`
            )
          );
          button.append(createElement("span", "result-card__number", formatNumber(index + 1)), body);
          button.addEventListener("click", () => {
            selectedExample = example.id;
            renderResults();
            updateQuery();
            if (window.matchMedia("(max-width: 960px)").matches) {
              $("#practice-detail").scrollIntoView({ behavior: "smooth", block: "start" });
            }
          });
          resultList.append(button);
        });
        renderPracticeDetail(exampleById.get(selectedExample));
      }
      updateQuery();
    }

    function renderPracticeDetail(example) {
      if (!example) return;
      const area = areaById.get(example.area);
      const capability = capabilityById.get(example.capabilityId);
      $("#practice-area-pill").textContent = area.label;
      $("#practice-depth-pill").textContent = depthLabels[example.depth];
      $("#practice-capability-pill").textContent = capability?.title || "Codex-Fähigkeit";
      $("#practice-title").textContent = example.title;
      $("#practice-example").textContent = example.example;
      $("#practice-outcome").textContent = example.outcome;
      $("#practice-does").textContent = example.does;
      $("#practice-needs").textContent = example.needs;
      $("#practice-guardrail").textContent = example.guardrail;
      $("#practice-prompt").value = example.prompt;
      $("#copy-status").textContent = "";
      const capabilityLink = $("#practice-capability-link");
      capabilityLink.hidden = false;
      capabilityLink.href = `faehigkeiten.html?category=${encodeURIComponent(capability.categoryId)}&item=${encodeURIComponent(capability.id)}`;
      capabilityLink.textContent = `${capability.title} im Fähigkeiten-Navigator öffnen`;
    }

    function updateQuery() {
      setQuery({
        area: areaSelect.value,
        depth: depthSelect.value,
        capability: capabilitySelect.value,
        q: searchInput.value.trim(),
        example: selectedExample
      });
    }

    function resetFilters() {
      areaSelect.value = "";
      depthSelect.value = "";
      capabilitySelect.value = "";
      searchInput.value = "";
      selectedExample = practiceExamples[0].id;
      renderResults();
      searchInput.focus();
    }

    [areaSelect, depthSelect, capabilitySelect].forEach((control) => {
      control.addEventListener("change", renderResults);
    });
    searchInput.addEventListener("input", renderResults);
    resetButton?.addEventListener("click", resetFilters);

    $("#copy-prompt")?.addEventListener("click", async () => {
      const prompt = $("#practice-prompt");
      const status = $("#copy-status");
      try {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
          await navigator.clipboard.writeText(prompt.value);
        } else {
          prompt.select();
          const copied = document.execCommand("copy");
          if (!copied) throw new Error("Kopieren wurde vom Browser nicht bestätigt.");
        }
        status.textContent = "Prompt kopiert.";
      } catch (error) {
        prompt.focus();
        prompt.select();
        status.textContent = "Bitte mit ⌘C oder Strg+C kopieren.";
      }
    });

    renderResults();
  }

  function initAreas() {
    const areaGrid = $("#area-grid");
    if (!areaGrid) return;

    practiceAreas.forEach((area, areaIndex) => {
      const examples = practiceExamples.filter((example) => example.area === area.id);
      const article = createElement("article", "area-card");
      article.id = area.id;

      const head = createElement("div", "area-card__head");
      head.append(
        createElement("span", "area-card__number", formatNumber(areaIndex + 1)),
        createElement("h2", "", area.label),
        createElement("span", "area-card__count", `${examples.length} Beispiele`)
      );

      const list = createElement("ul", "area-card__examples");
      examples.forEach((example, exampleIndex) => {
        const item = document.createElement("li");
        const link = createElement("a");
        link.href = `praxis.html?area=${encodeURIComponent(area.id)}&example=${encodeURIComponent(example.id)}`;
        link.append(
          createElement("span", "", formatNumber(exampleIndex + 1)),
          createElement("span", "", example.title),
          createElement("span", "", depthLabels[example.depth])
        );
        item.append(link);
        list.append(item);
      });

      const footer = createElement("div", "area-card__footer");
      const areaLink = createElement("a", "text-link", "Alle Beispiele dieses Bereichs");
      areaLink.href = `praxis.html?area=${encodeURIComponent(area.id)}`;
      footer.append(areaLink);

      article.append(
        head,
        createElement("p", "area-card__description", areaDescriptions[area.id]),
        list,
        footer
      );
      areaGrid.append(article);
    });
  }

  initMobileMenu();
  setSharedCounts();

  if (currentPage === "home") initHome();
  if (currentPage === "capabilities") initCapabilities();
  if (currentPage === "practice") initPractice();
  if (currentPage === "areas") initAreas();
})();
