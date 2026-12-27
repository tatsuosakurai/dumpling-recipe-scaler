(() => {
  const DEFAULT_QUANTITY = 160;
  const MIN_QUANTITY = 1;
  const MAX_QUANTITY = 9999;
  const PRESET_QUANTITIES = Object.freeze([30, 60, 120, 160]);

  const RECIPES = Object.freeze([
    {
      id: "meat",
      title: "肉餡",
      baseQuantity: 160,
      ingredients: [
        { name: "豚バラ", amount: 500, unit: "g" },
        { name: "豚肩ロース", amount: 500, unit: "g" },
        { name: "塩", amount: 2, unit: "小さじ", unitPosition: "before" },
        { name: "キビ砂糖", amount: 2, unit: "小さじ", unitPosition: "before" },
        { name: "粗挽き胡椒", amount: 1, unit: "大さじ", unitPosition: "before" },
        { name: "鶏ガラスープ", amount: 1, unit: "大さじ", unitPosition: "before" },
        { name: "おろし生姜", amount: 2, unit: "大さじ", unitPosition: "before" },
        { name: "紹興酒", amount: 2, unit: "大さじ", unitPosition: "before" },
        { name: "ごま油", amount: 50, unit: "ml" },
        { name: "ゼナキング", amount: 0.5, unit: "本" }
      ]
    },
    {
      id: "vegetable",
      title: "野菜餡",
      baseQuantity: 160,
      ingredients: [
        { name: "長ネギ", amount: 1, unit: "本" },
        { name: "ニラ", amount: 1, unit: "把" },
        { name: "セロリ", amount: 0.5, unit: "本" },
        { name: "キャベツ（芯も含む）", amount: 0.125, unit: "個" },
        { name: "干し椎茸", amount: 6, unit: "個", prefix: "中" }
      ]
    },
    {
      id: "wrapper",
      title: "皮",
      baseQuantity: 60,
      ingredients: [
        { name: "強力粉", amount: 300, unit: "g" },
        { name: "塩", amount: 1.5, unit: "g" },
        { name: "ごま油", amount: 1, unit: "大さじ", unitPosition: "before" },
        { name: "熱湯", amount: null, unit: "適量" }
      ]
    }
  ]);

  const api = {
    DEFAULT_QUANTITY,
    MIN_QUANTITY,
    MAX_QUANTITY,
    PRESET_QUANTITIES,
    RECIPES
  };

  globalThis.DumplingRecipes = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
