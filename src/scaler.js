(() => {
  const { DEFAULT_QUANTITY, MAX_QUANTITY, MIN_QUANTITY } =
    typeof require === "function"
      ? require("./recipes.js")
      : globalThis.DumplingRecipes;

  function parseQuantity(input) {
    let parsed = null;

    if (typeof input === "string" && /^\d+$/.test(input.trim())) {
      parsed = Number(input.trim());
    } else if (Number.isInteger(input)) {
      parsed = input;
    }

    return parsed !== null && parsed >= MIN_QUANTITY
      ? Math.min(MAX_QUANTITY, parsed)
      : null;
  }

  function normalizeQuantity(input, fallback = DEFAULT_QUANTITY) {
    return parseQuantity(input) ?? fallback;
  }

  function stepQuantity(current, delta) {
    const next = normalizeQuantity(current) + delta;
    return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, next));
  }

  function roundAmount(value) {
    if (value >= 100) {
      return Math.round(value).toLocaleString("ja-JP");
    }

    if (value >= 10) {
      return Number(value.toFixed(1)).toLocaleString("ja-JP");
    }

    return Number(value.toFixed(2)).toLocaleString("ja-JP");
  }

  function formatAmount(ingredient, quantity, baseQuantity) {
    if (ingredient.amount === null) {
      return ingredient.unit;
    }

    const scaled = ingredient.amount * (quantity / baseQuantity);
    const prefix = ingredient.prefix ?? "";
    const amount = roundAmount(scaled);

    if (ingredient.unitPosition === "before") {
      return `${prefix}${ingredient.unit}${amount}`;
    }

    return `${prefix}${amount}${ingredient.unit}`;
  }

  function scaleRecipes(recipes, quantity) {
    const normalized = normalizeQuantity(quantity);

    return recipes.map(({ id, title, baseQuantity, ingredients }) => ({
      id,
      title,
      baseQuantity,
      ingredients: ingredients.map((ingredient) => ({
        name: ingredient.name,
        formattedAmount: formatAmount(ingredient, normalized, baseQuantity)
      }))
    }));
  }

  function readQuantityFromSearch(search, fallback = DEFAULT_QUANTITY) {
    const params = new URLSearchParams(search);
    return normalizeQuantity(params.get("q") ?? params.get("quantity"), fallback);
  }

  function buildQuantitySearch(quantity, defaultQuantity = DEFAULT_QUANTITY) {
    const normalized = normalizeQuantity(quantity, defaultQuantity);
    return normalized === defaultQuantity ? "" : `?q=${normalized}`;
  }

  const api = {
    parseQuantity,
    normalizeQuantity,
    stepQuantity,
    roundAmount,
    formatAmount,
    scaleRecipes,
    readQuantityFromSearch,
    buildQuantitySearch
  };

  globalThis.DumplingScaler = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
