(() => {
  const {
    DEFAULT_QUANTITY,
    MAX_QUANTITY,
    MIN_QUANTITY,
    PRESET_QUANTITIES,
    RECIPES
  } = globalThis.DumplingRecipes;
  const {
    buildQuantitySearch,
    formatAmount,
    parseQuantity,
    readQuantityFromSearch,
    stepQuantity
  } = globalThis.DumplingScaler;

  const form = document.querySelector("#recipe-form");
  const input = document.querySelector("#quantity");
  const presets = form.querySelector(".quick-actions");
  const stepButtons = [...form.querySelectorAll("[data-step]")];
  const results = document.querySelector("#recipe-results");
  const amounts = [];
  const canSyncUrl =
    location.protocol === "http:" || location.protocol === "https:";
  let quantity = DEFAULT_QUANTITY;

  for (const { title, baseQuantity, ingredients } of RECIPES) {
    const card = document.createElement("article");
    card.className = "recipe-card";
    const header = document.createElement("header");
    const heading = document.createElement("h2");
    heading.textContent = title;
    header.append(heading);
    const list = document.createElement("dl");

    for (const ingredient of ingredients) {
      const row = document.createElement("div");
      const name = document.createElement("dt");
      const amount = document.createElement("dd");
      name.textContent = ingredient.name;
      row.append(name, amount);
      list.append(row);
      amounts.push({ amount, ingredient, baseQuantity });
    }

    card.append(header, list);
    results.append(card);
  }

  for (const preset of PRESET_QUANTITIES) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.quantity = String(preset);
    button.textContent = String(preset);
    button.addEventListener("click", () => setQuantity(preset));
    presets.append(button);
  }

  function setQuantity(next, { editing = false } = {}) {
    quantity = next;
    if (!editing) input.value = String(quantity);

    for (const { amount, ingredient, baseQuantity } of amounts) {
      const value = formatAmount(ingredient, quantity, baseQuantity);
      if (amount.textContent !== value) amount.textContent = value;
    }

    for (const button of presets.children) {
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.quantity) === quantity)
      );
    }

    for (const button of stepButtons) {
      const delta = Number(button.dataset.step);
      button.disabled =
        (delta < 0 && quantity <= MIN_QUANTITY) ||
        (delta > 0 && quantity >= MAX_QUANTITY);
    }

    if (canSyncUrl) {
      const search = buildQuantitySearch(quantity);
      if (location.search !== search) {
        history.replaceState(
          history.state,
          "",
          location.pathname + search + location.hash
        );
      }
    }
  }

  for (const button of stepButtons) {
    button.addEventListener("click", () => {
      setQuantity(stepQuantity(quantity, Number(button.dataset.step)));
    });
  }

  input.addEventListener("input", () => {
    const next = parseQuantity(input.value);
    if (next !== null) setQuantity(next, { editing: true });
  });

  function commitQuantity() {
    setQuantity(parseQuantity(input.value) ?? quantity);
  }

  input.addEventListener("blur", commitQuantity);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    commitQuantity();
  });

  function restoreQuantity() {
    setQuantity(readQuantityFromSearch(location.search));
  }

  window.addEventListener("popstate", restoreQuantity);
  restoreQuantity();
})();
