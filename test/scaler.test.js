import test from "node:test";
import assert from "node:assert/strict";
import recipesModule from "../src/recipes.js";
import scalerModule from "../src/scaler.js";

const {
  DEFAULT_QUANTITY,
  MIN_QUANTITY,
  MAX_QUANTITY,
  PRESET_QUANTITIES,
  RECIPES,
} = recipesModule;

const {
  parseQuantity,
  normalizeQuantity,
  stepQuantity,
  roundAmount,
  formatAmount,
  scaleRecipes,
  readQuantityFromSearch,
  buildQuantitySearch,
} = scalerModule;

test("初期値は160個、範囲は1〜9999個で、プリセットとレシピ一覧は凍結されている", () => {
  assert.equal(DEFAULT_QUANTITY, 160);
  assert.equal(MIN_QUANTITY, 1);
  assert.equal(MAX_QUANTITY, 9999);
  assert.deepEqual(PRESET_QUANTITIES, [30, 60, 120, 160]);
  assert.ok(Object.isFrozen(PRESET_QUANTITIES));
  assert.ok(Object.isFrozen(RECIPES));
});

test("肉餡と野菜餡は160個分、皮は60個分を基準とし、元の分量を丸めずに保持する", () => {
  assert.deepEqual(
    RECIPES.map(({ id, title, baseQuantity, ingredients }) => [
      id, title, baseQuantity, ingredients.map(({ amount }) => amount),
    ]),
    [
      ["meat", "肉餡", 160, [500, 500, 2, 2, 1, 1, 2, 2, 50, 0.5]],
      ["vegetable", "野菜餡", 160, [1, 1, 0.5, 0.125, 6]],
      ["wrapper", "皮", 60, [300, 1.5, 1, null]],
    ],
  );
});

test("正の整数と前後に空白や先頭にゼロがある数字列を受け付け、上限を超えると9999個になる", () => {
  for (const [input, expected] of [
    [1, 1], ["1", 1], [" \t0030\n", 30], [9999, 9999], ["9999", 9999],
    [10000, 9999], ["10000", 9999],
  ]) {
    assert.equal(parseQuantity(input), expected, String(input));
  }
});

test("空欄、0以下、小数、数字以外を含む文字列、数値や文字列以外の値は個数として扱わない", () => {
  for (const input of [
    "", "  ", 0, "000", -1, "-1", 1.5, "1.5", "2.0", "30個", "3 0",
    "+1", "1e2", "0x10", "３０", NaN, Infinity, null, undefined, true, [1],
  ]) {
    assert.equal(parseQuantity(input), null, `${typeof input}「${String(input)}」`);
  }
});

test("個数が無効なときだけ初期値または指定した代替値を使う", () => {
  assert.equal(normalizeQuantity("30個"), 160);
  assert.equal(normalizeQuantity(null, 60), 60);
  assert.equal(normalizeQuantity(" 1 ", 60), 1);
  assert.equal(normalizeQuantity(10000, 60), 9999);
});

test("現在の個数を正規化してから増減し、結果を1〜9999個に収める", () => {
  assert.equal(stepQuantity("30", 5), 35);
  assert.equal(stepQuantity("", -1), 159);
  assert.equal(stepQuantity(10000, -1), 9998);
  assert.equal(stepQuantity(2, -1), 1);
  assert.equal(stepQuantity(1, -1), 1);
  assert.equal(stepQuantity(9998, 1), 9999);
  assert.equal(stepQuantity(9999, 1), 9999);
});

test("分量は10未満で小数2桁、10以上で小数1桁、100以上で整数に丸め、末尾のゼロを省く", () => {
  for (const [value, expected] of [
    [0, "0"], [0.125, "0.13"], [9.875, "9.88"], [10, "10"], [10.25, "10.3"],
    [99.75, "99.8"], [100, "100"], [100.49, "100"], [100.5, "101"],
    [1234.5, "1,235"],
  ]) {
    assert.equal(roundAmount(value), expected, String(value));
  }
});

test("分量を個数に比例させてから丸め、単位の位置にかかわらず接頭辞を先頭に置く", () => {
  const weight = { amount: 500, unit: "g" };
  const mushrooms = { amount: 6, unit: "個", prefix: "中" };
  const salt = { amount: 2, unit: "小さじ", unitPosition: "before", prefix: "約" };
  assert.equal(formatAmount(weight, 30, 160), "93.8g");
  assert.equal(formatAmount(mushrooms, 30, 160), "中1.13個");
  assert.equal(formatAmount(salt, 60, 160), "約小さじ0.75");
});

test("分量がnullなら単位だけを表示し、ゼロなら数値も表示する", () => {
  assert.equal(formatAmount({ amount: null, unit: "適量", prefix: "約" }, 30, 60), "適量");
  assert.equal(formatAmount({ amount: 0, unit: "g" }, 30, 60), "0g");
});

test("160個分では餡の全材料を基準量で表示し、皮は60個分から換算する", () => {
  assert.deepEqual(scaleRecipes(RECIPES, 160), [
    {
      id: "meat", title: "肉餡", baseQuantity: 160,
      ingredients: [
        { name: "豚バラ", formattedAmount: "500g" },
        { name: "豚肩ロース", formattedAmount: "500g" },
        { name: "塩", formattedAmount: "小さじ2" },
        { name: "キビ砂糖", formattedAmount: "小さじ2" },
        { name: "粗挽き胡椒", formattedAmount: "大さじ1" },
        { name: "鶏ガラスープ", formattedAmount: "大さじ1" },
        { name: "おろし生姜", formattedAmount: "大さじ2" },
        { name: "紹興酒", formattedAmount: "大さじ2" },
        { name: "ごま油", formattedAmount: "50ml" },
        { name: "ゼナキング", formattedAmount: "0.5本" },
      ],
    },
    {
      id: "vegetable", title: "野菜餡", baseQuantity: 160,
      ingredients: [
        { name: "長ネギ", formattedAmount: "1本" },
        { name: "ニラ", formattedAmount: "1把" },
        { name: "セロリ", formattedAmount: "0.5本" },
        { name: "キャベツ（芯も含む）", formattedAmount: "0.13個" },
        { name: "干し椎茸", formattedAmount: "中6個" },
      ],
    },
    {
      id: "wrapper", title: "皮", baseQuantity: 60,
      ingredients: [
        { name: "強力粉", formattedAmount: "800g" },
        { name: "塩", formattedAmount: "4g" },
        { name: "ごま油", formattedAmount: "大さじ2.67" },
        { name: "熱湯", formattedAmount: "適量" },
      ],
    },
  ]);
});

function formattedAmounts(quantity) {
  return scaleRecipes(RECIPES, quantity).map(({ ingredients }) =>
    ingredients.map(({ formattedAmount }) => formattedAmount)
  );
}

test("60個分では餡を基準量の8分の3に換算し、皮は基準量で表示する", () => {
  assert.deepEqual(formattedAmounts(" 60 "), [
    ["188g", "188g", "小さじ0.75", "小さじ0.75", "大さじ0.38", "大さじ0.38",
      "大さじ0.75", "大さじ0.75", "18.8ml", "0.19本"],
    ["0.38本", "0.38把", "0.19本", "0.05個", "中2.25個"],
    ["300g", "1.5g", "大さじ1", "適量"],
  ]);
});

test("30個分では餡を基準量の16分の3、皮を半量に換算し、熱湯は適量のままにする", () => {
  assert.deepEqual(formattedAmounts(30), [
    ["93.8g", "93.8g", "小さじ0.38", "小さじ0.38", "大さじ0.19", "大さじ0.19",
      "大さじ0.38", "大さじ0.38", "9.38ml", "0.09本"],
    ["0.19本", "0.19把", "0.09本", "0.02個", "中1.13個"],
    ["150g", "0.75g", "大さじ0.5", "適量"],
  ]);
});

test("渡されたレシピだけを換算し、無効な個数には160、上限超過には9999を使う", () => {
  const recipes = [{
    id: "sample", title: "試作", baseQuantity: 2,
    ingredients: [{ name: "水", amount: 2, unit: "ml" }],
  }];
  const original = structuredClone(recipes);
  assert.deepEqual(scaleRecipes(recipes, "30個"), [{
    id: "sample", title: "試作", baseQuantity: 2,
    ingredients: [{ name: "水", formattedAmount: "160ml" }],
  }]);
  assert.equal(scaleRecipes(recipes, 10000)[0].ingredients[0].formattedAmount, "9,999ml");
  assert.deepEqual(recipes, original);
});

test("URLではqを優先し、qがない場合だけquantityを読み取る", () => {
  assert.equal(readQuantityFromSearch("?quantity=30&q=60"), 60);
  assert.equal(readQuantityFromSearch("?a=1&quantity=120"), 120);
  assert.equal(readQuantityFromSearch("?q=%200030%20"), 30);
  assert.equal(readQuantityFromSearch("?q=10000"), 9999);
});

test("URLに個数がない場合や優先する値が無効な場合は代替値を返す", () => {
  assert.equal(readQuantityFromSearch(""), 160);
  assert.equal(readQuantityFromSearch("?a=1", 30), 30);
  assert.equal(readQuantityFromSearch("?q=&quantity=60", 30), 30);
  assert.equal(readQuantityFromSearch("?q=1.5&quantity=60"), 160);
  assert.equal(readQuantityFromSearch("?quantity=0", 60), 60);
});

test("URLには正規化した個数をqで書き出し、既定の個数ならクエリを省略する", () => {
  assert.equal(buildQuantitySearch(" 0160 "), "");
  assert.equal(buildQuantitySearch("30個"), "");
  assert.equal(buildQuantitySearch(" 0030 "), "?q=30");
  assert.equal(buildQuantitySearch(1), "?q=1");
  assert.equal(buildQuantitySearch(10000), "?q=9999");
  assert.equal(buildQuantitySearch("60", 60), "");
  assert.equal(buildQuantitySearch(160, 60), "?q=160");
});
