/**
 * Ek gıda (6+ ay): ay ay ilk tadım listesi, tadım günlüğü ve malzemeden tarif bulma.
 *
 * Saf TypeScript; içerik `src/content/food/` içinde, ekranlar bu fonksiyonların çıktısını kullanır.
 * Bilgiler TÇGHBD Bebek Beslenmesi Rehberi, DSÖ ve ESPGHAN önerilerine dayanır; uzman kontrolü bekler.
 */

export type FoodGroup = 'vegetable' | 'fruit' | 'protein' | 'dairy' | 'grain' | 'legume' | 'fat' | 'herb' | 'nut';

/** Ayrı ayrı ve gözlenerek tanıtılması gereken başlıca alerjenler */
export type Allergen = 'egg' | 'milk' | 'fish' | 'sesame' | 'treeNut' | 'peanut' | 'gluten';

/** Ek gıda ayları: 10, "10–12. ay" anlamındadır */
export type FoodMonth = 6 | 7 | 8 | 9 | 10;
export const FOOD_MONTHS: readonly FoodMonth[] = [6, 7, 8, 9, 10];

export type Food = {
  id: string;
  name: string;
  group: FoodGroup;
  /** En erken verilebileceği ay */
  fromMonth: FoodMonth;
  allergen?: Allergen;
  /** Demir açısından zengin */
  iron?: boolean;
  /** Hep evde var sayılır (zeytinyağı, su); malzeme seçerken istenmez */
  pantry?: boolean;
  /** Bu ayda nasıl sunulur; kısa, kendi metnimiz */
  serve: string;
  /** Boğulma ya da güvenlik notu */
  safety?: string;
};

export type RecipeIngredient = { food: string; amount: string; optional?: boolean };

export type Texture = 'puree' | 'mashed' | 'finger' | 'family';
export type Meal = 'breakfast' | 'main' | 'snack';

export type Recipe = {
  id: string;
  name: string;
  minMonth: FoodMonth;
  minutes: number;
  texture: Texture;
  meal: Meal;
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Kaç bebek porsiyonu */
  servings: number;
  freezable?: boolean;
  tip?: string;
  /** Premium olmadan da açık */
  free?: boolean;
};

export type MonthCard = {
  month: FoodMonth;
  meals: string;
  portion: string;
  texture: string;
  news: string[];
};

export type Reaction = 'liked' | 'disliked' | 'reaction';
export type Tasting = { firstAt: number; reaction: Reaction | null; note?: string };
export type Tastings = Record<string, Tasting>;

/** Bebeğin ayı ek gıda ayına çevrilir; 6 aydan küçükse null (henüz başlamadı) */
export function foodMonthFor(ageMonths: number): FoodMonth | null {
  if (ageMonths < 6) return null;
  if (ageMonths >= 10) return 10;
  return ageMonths as FoodMonth;
}

/** Bu ayda ilk kez tanıtılan besinler (10. ay 10–12. ayı kapsar) */
export function foodsForMonth(foods: readonly Food[], month: FoodMonth): Food[] {
  return foods.filter((f) => f.fromMonth === month && !f.pantry);
}

/** Bebeğin bu aya kadar verilebilecek tüm besinleri */
export function foodsUpTo(foods: readonly Food[], month: FoodMonth): Food[] {
  return foods.filter((f) => f.fromMonth <= month);
}

export function triedCount(foods: readonly Food[], tastings: Tastings): number {
  return foods.filter((f) => tastings[f.id]).length;
}

/** Tarifteki alerjenler (malzemelerden türetilir) */
export function recipeAllergens(recipe: Recipe, foodById: ReadonlyMap<string, Food>): Allergen[] {
  const set = new Set<Allergen>();
  for (const i of recipe.ingredients) {
    const a = foodById.get(i.food)?.allergen;
    if (a) set.add(a);
  }
  return [...set];
}

/** Bebeğin henüz denemediği alerjenli malzemeler: tarif "önce tek başına deneyin" notuyla gelir */
export function untriedAllergenFoods(
  recipe: Recipe,
  foodById: ReadonlyMap<string, Food>,
  tastings: Tastings,
): Food[] {
  return recipe.ingredients
    .map((i) => foodById.get(i.food))
    .filter((f): f is Food => !!f && !!f.allergen && !tastings[f.id]);
}

/** Zorunlu ve evde hazır sayılmayan malzemeler */
export function requiredFoods(recipe: Recipe, foodById: ReadonlyMap<string, Food>): string[] {
  return recipe.ingredients.filter((i) => !i.optional && !foodById.get(i.food)?.pantry).map((i) => i.food);
}

export type RecipeMatch = {
  recipe: Recipe;
  /** Seçilen malzemelerden tarifte kullanılanlar */
  used: string[];
  /** Eksik zorunlu malzemeler */
  missing: string[];
  /** Bebeğin denemediği alerjenler */
  untriedAllergens: Food[];
  locked: boolean;
};

export type MatchResult = {
  ready: RecipeMatch[];
  missingOne: RecipeMatch[];
};

/**
 * Elimdeki malzemelere göre tarif bulur.
 * - Bebeğin ayından büyük tarifler ve reaksiyon işaretlenmiş besini içerenler gösterilmez.
 * - "Hemen yapabilirsin": tüm zorunlu malzemeler seçili. "Bir malzeme eksik": tek eksik var ve en az biri seçili.
 * - Sıra: daha çok seçili malzeme kullanan, sonra açık (kilitsiz) olan, sonra kısa süren önce.
 */
export function matchRecipes(params: {
  recipes: readonly Recipe[];
  foods: readonly Food[];
  selected: readonly string[];
  month: FoodMonth;
  tastings: Tastings;
  isPremium: boolean;
}): MatchResult {
  const { recipes, foods, selected, month, tastings, isPremium } = params;
  const foodById = new Map(foods.map((f) => [f.id, f]));
  const chosen = new Set(selected);
  const ready: RecipeMatch[] = [];
  const missingOne: RecipeMatch[] = [];
  if (chosen.size === 0) return { ready, missingOne };

  for (const recipe of recipes) {
    if (recipe.minMonth > month) continue;
    if (recipe.ingredients.some((i) => tastings[i.food]?.reaction === 'reaction')) continue;
    const required = requiredFoods(recipe, foodById);
    const used = recipe.ingredients.map((i) => i.food).filter((id) => chosen.has(id));
    if (used.length === 0) continue;
    const missing = required.filter((id) => !chosen.has(id));
    const match: RecipeMatch = {
      recipe,
      used,
      missing,
      untriedAllergens: untriedAllergenFoods(recipe, foodById, tastings),
      locked: !isPremium && !recipe.free,
    };
    if (missing.length === 0) ready.push(match);
    else if (missing.length === 1) missingOne.push(match);
  }

  const order = (a: RecipeMatch, b: RecipeMatch) =>
    b.used.length - a.used.length ||
    Number(a.locked) - Number(b.locked) ||
    a.recipe.minutes - b.recipe.minutes ||
    a.recipe.name.localeCompare(b.recipe.name, 'tr');
  return { ready: ready.sort(order), missingOne: missingOne.sort(order) };
}

/** Malzeme seçicide gösterilecek sık malzemeler: bu aya kadar verilebilenler, önce tarifte en çok geçenler */
export function popularIngredients(
  recipes: readonly Recipe[],
  foods: readonly Food[],
  month: FoodMonth,
  limit: number,
): Food[] {
  const count = new Map<string, number>();
  for (const r of recipes) {
    if (r.minMonth > month) continue;
    for (const i of r.ingredients) count.set(i.food, (count.get(i.food) ?? 0) + 1);
  }
  return foods
    .filter((f) => f.fromMonth <= month && !f.pantry)
    .sort((a, b) => (count.get(b.id) ?? 0) - (count.get(a.id) ?? 0) || a.name.localeCompare(b.name, 'tr'))
    .slice(0, limit);
}

/** Malzeme araması: Türkçe küçük harf, baştan ya da kelime içinden eşleşir */
export function searchFoods(foods: readonly Food[], query: string, month: FoodMonth): Food[] {
  const q = query.trim().toLocaleLowerCase('tr');
  if (!q) return [];
  return foods
    .filter((f) => !f.pantry && f.name.toLocaleLowerCase('tr').includes(q))
    .sort((a, b) => Number(a.fromMonth > month) - Number(b.fromMonth > month) || a.name.localeCompare(b.name, 'tr'));
}

/** Tadım kaydı: ilk deneme tarihi korunur, tepki güncellenir */
export function recordTasting(tastings: Tastings, foodId: string, reaction: Reaction | null, now: number): Tastings {
  const prev = tastings[foodId];
  return { ...tastings, [foodId]: { firstAt: prev?.firstAt ?? now, reaction } };
}

export function removeTasting(tastings: Tastings, foodId: string): Tastings {
  const next = { ...tastings };
  delete next[foodId];
  return next;
}

/** Yeni bir alerjenden sonra başka yeni besin eklemeden beklenen gün */
export const ALLERGEN_WAIT_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export type AllergenReminder =
  | { kind: 'reaction'; food: Food }
  | { kind: 'waiting'; food: Food; daysLeft: number }
  | { kind: 'next'; food: Food }
  | { kind: 'keepGiving'; allergens: Allergen[] };

/**
 * Ek gıda ekranındaki alerjen hatırlatmaları, tadım günlüğünden:
 * reaksiyon işaretlenen besinler (doktora danış), son 3 günde ilk kez denenen alerjen (yeni besin ekleme, izle),
 * sıradaki denenmemiş alerjen (bekleme yoksa) ve sorunsuz denenen alerjenleri düzenli vermeye devam.
 */
export function allergenReminders(
  foods: readonly Food[],
  tastings: Tastings,
  month: FoodMonth | null,
  now: number,
): AllergenReminder[] {
  const out: AllergenReminder[] = [];
  const tasted = foods.filter((f) => tastings[f.id]);

  for (const f of tasted) if (tastings[f.id].reaction === 'reaction') out.push({ kind: 'reaction', food: f });

  const waiting = tasted
    .filter((f) => f.allergen && tastings[f.id].reaction !== 'reaction')
    .map((f) => ({ food: f, days: Math.floor((now - tastings[f.id].firstAt) / DAY_MS) }))
    .filter((x) => x.days >= 0 && x.days < ALLERGEN_WAIT_DAYS)
    .sort((a, b) => a.days - b.days)[0];
  if (waiting) out.push({ kind: 'waiting', food: waiting.food, daysLeft: ALLERGEN_WAIT_DAYS - waiting.days });

  if (!waiting && month !== null) {
    const known = new Set(tasted.map((f) => f.allergen).filter(Boolean));
    const next = foods.find((f) => f.allergen && !known.has(f.allergen) && f.fromMonth <= month && !tastings[f.id]);
    if (next) out.push({ kind: 'next', food: next });
  }

  const tolerated = new Set<Allergen>();
  for (const f of tasted) {
    const t = tastings[f.id];
    if (f.allergen && t.reaction !== 'reaction' && now - t.firstAt >= ALLERGEN_WAIT_DAYS * DAY_MS) tolerated.add(f.allergen);
  }
  if (tolerated.size) out.push({ kind: 'keepGiving', allergens: [...tolerated] });

  return out;
}
