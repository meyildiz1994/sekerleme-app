/**
 * Haftalık ek gıda menüsü ve alışveriş listesi (Premium).
 *
 * Kurallar:
 * - Öğün sayısı bebeğin ayına göredir (6. ay 1, 7. ay 2, 8. ay 3, 9. aydan sonra 3 + ara öğün).
 * - Bebeğin ayından büyük tarifler ve reaksiyon işaretlenmiş besini içerenler girmez.
 * - Henüz denenmemiş alerjen içeren tarif günde en fazla bir kez, yalnızca sabah ya da öğlen öğününde
 *   ve en az üç gün arayla gelir (yeni besinin etkisini gözlemek için).
 * - Aynı hafta içinde tekrar en aza indirilir; aynı gün aynı tarif iki kez gelmez.
 * - Menü haftaya ve aya göre sabittir (aynı hafta tekrar açıldığında aynı menü), değiştir ile tek öğün yenilenir.
 */

import type { Food, FoodGroup, FoodMonth, Meal, Recipe, Tastings } from './food';
import { untriedAllergenFoods } from './food';

export type MenuSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MENU_SLOTS: Record<FoodMonth, readonly MenuSlot[]> = {
  6: ['lunch'],
  7: ['breakfast', 'lunch'],
  8: ['breakfast', 'lunch', 'dinner'],
  9: ['breakfast', 'lunch', 'snack', 'dinner'],
  10: ['breakfast', 'lunch', 'snack', 'dinner'],
};

const SLOT_MEAL: Record<MenuSlot, Meal> = { breakfast: 'breakfast', lunch: 'main', dinner: 'main', snack: 'snack' };
/** Yeni alerjen yalnızca bu öğünlerde denenir */
const ALLERGEN_SLOTS: readonly MenuSlot[] = ['breakfast', 'lunch'];
/** Yeni alerjenler arasında en az bu kadar gün olur */
const ALLERGEN_GAP_DAYS = 3;

export type MenuEntry = { day: number; slot: MenuSlot; recipeId: string };
export type WeeklyMenu = { weekKey: string; month: FoodMonth; entries: MenuEntry[] };
/** Kullanıcının değiştirdiği öğünler: `${gün}-${öğün}` → tarif */
export type MenuOverrides = Record<string, string>;

export function slotKey(day: number, slot: MenuSlot): string {
  return `${day}-${slot}`;
}

/** Haftanın pazartesisi (yerel saat), YYYY-AA-GG */
export function weekKeyFor(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Bugün haftanın kaçıncı günü (0 = pazartesi) */
export function dayIndexFor(date: Date): number {
  return (date.getDay() + 6) % 7;
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function random(seed: string): () => number {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Params = {
  recipes: readonly Recipe[];
  foods: readonly Food[];
  month: FoodMonth;
  tastings: Tastings;
  weekKey: string;
  overrides?: MenuOverrides;
};

/** Bu ay menüye girebilecek tarifler */
export function menuCandidates(recipes: readonly Recipe[], month: FoodMonth, tastings: Tastings): Recipe[] {
  return recipes.filter(
    (r) => r.minMonth <= month && !r.ingredients.some((i) => tastings[i.food]?.reaction === 'reaction'),
  );
}

type Pick = {
  candidates: Recipe[];
  slot: MenuSlot;
  usedInWeek: Map<string, number>;
  usedToday: Set<string>;
  allowAllergen: boolean;
  hasUntriedAllergen: (r: Recipe) => boolean;
  rand: () => number;
  exclude?: string;
};

function pickRecipe(p: Pick): Recipe | null {
  const meal = SLOT_MEAL[p.slot];
  const pool = p.candidates.filter(
    (r) => r.id !== p.exclude && !p.usedToday.has(r.id) && (p.allowAllergen || !p.hasUntriedAllergen(r)),
  );
  if (pool.length === 0) return null;
  const sameMeal = pool.filter((r) => r.meal === meal);
  // Uygun türde tarif yoksa (ör. 6. ayda ara öğün) başka türden ama aya uygun bir tarif gelir.
  const list = sameMeal.length ? sameMeal : pool;
  const fewest = Math.min(...list.map((r) => p.usedInWeek.get(r.id) ?? 0));
  const least = list.filter((r) => (p.usedInWeek.get(r.id) ?? 0) === fewest);
  return least[Math.floor(p.rand() * least.length)];
}

/** Haftalık menü: 7 gün, bebeğin ayına göre öğünler */
export function buildWeeklyMenu({ recipes, foods, month, tastings, weekKey, overrides = {} }: Params): WeeklyMenu {
  const foodById = new Map(foods.map((f) => [f.id, f]));
  const candidates = menuCandidates(recipes, month, tastings);
  const byId = new Map(candidates.map((r) => [r.id, r]));
  const hasUntriedAllergen = (r: Recipe) => untriedAllergenFoods(r, foodById, tastings).length > 0;
  const rand = random(`${weekKey}:${month}`);
  const usedInWeek = new Map<string, number>();
  const entries: MenuEntry[] = [];
  let lastAllergenDay = -ALLERGEN_GAP_DAYS;

  for (let day = 0; day < 7; day++) {
    const usedToday = new Set<string>();
    let allergenToday = false;
    for (const slot of MENU_SLOTS[month]) {
      const chosen = overrides[slotKey(day, slot)];
      const allowAllergen =
        !allergenToday && ALLERGEN_SLOTS.includes(slot) && day - lastAllergenDay >= ALLERGEN_GAP_DAYS;
      const recipe =
        (chosen && byId.get(chosen)) ||
        pickRecipe({ candidates, slot, usedInWeek, usedToday, allowAllergen, hasUntriedAllergen, rand });
      if (!recipe) continue;
      if (hasUntriedAllergen(recipe)) {
        allergenToday = true;
        lastAllergenDay = day;
      }
      usedToday.add(recipe.id);
      usedInWeek.set(recipe.id, (usedInWeek.get(recipe.id) ?? 0) + 1);
      entries.push({ day, slot, recipeId: recipe.id });
    }
  }
  return { weekKey, month, entries };
}

/**
 * Tek öğünü değiştirir: aynı türden, o gün olmayan, mevcut tariften farklı bir tarif.
 * Yeni alerjen kuralını bozmamak için değiştirilen öğüne denenmemiş alerjenli tarif yalnızca
 * mevcut tarif de alerjenliyse gelir. Seçenek yoksa null.
 */
export function swapMenuEntry(params: Params & { menu: WeeklyMenu; day: number; slot: MenuSlot; attempt: number }): string | null {
  const { recipes, foods, month, tastings, menu, day, slot, attempt } = params;
  const foodById = new Map(foods.map((f) => [f.id, f]));
  const candidates = menuCandidates(recipes, month, tastings);
  const hasUntriedAllergen = (r: Recipe) => untriedAllergenFoods(r, foodById, tastings).length > 0;
  const current = menu.entries.find((e) => e.day === day && e.slot === slot);
  const currentRecipe = candidates.find((r) => r.id === current?.recipeId);
  const usedInWeek = new Map<string, number>();
  for (const e of menu.entries) usedInWeek.set(e.recipeId, (usedInWeek.get(e.recipeId) ?? 0) + 1);
  const usedToday = new Set(menu.entries.filter((e) => e.day === day && e.slot !== slot).map((e) => e.recipeId));
  const pick = pickRecipe({
    candidates,
    slot,
    usedInWeek,
    usedToday,
    allowAllergen: !!currentRecipe && hasUntriedAllergen(currentRecipe),
    hasUntriedAllergen,
    rand: random(`${menu.weekKey}:${month}:${day}:${slot}:${attempt}`),
    exclude: current?.recipeId,
  });
  return pick?.id ?? null;
}

export type ShoppingItem = {
  food: string;
  /** Bu malzemeyi kullanan öğün sayısı */
  meals: number;
  optional: boolean;
};

export type ShoppingGroup = { group: FoodGroup; items: ShoppingItem[] };

const GROUP_ORDER: readonly FoodGroup[] = ['vegetable', 'fruit', 'protein', 'dairy', 'grain', 'legume', 'nut', 'fat', 'herb'];

/**
 * Menüden alışveriş listesi: evde hazır sayılanlar (zeytinyağı, su) çıkar, gruplara ayrılır.
 * Bir malzeme yalnızca isteğe bağlı geçiyorsa "isteğe bağlı" işaretlenir.
 */
export function shoppingList(menu: WeeklyMenu, recipes: readonly Recipe[], foods: readonly Food[], fromDay = 0): ShoppingGroup[] {
  const foodById = new Map(foods.map((f) => [f.id, f]));
  const recipeById = new Map(recipes.map((r) => [r.id, r]));
  const items = new Map<string, ShoppingItem>();
  for (const e of menu.entries) {
    if (e.day < fromDay) continue;
    const recipe = recipeById.get(e.recipeId);
    if (!recipe) continue;
    for (const ing of recipe.ingredients) {
      const food = foodById.get(ing.food);
      if (!food || food.pantry) continue;
      const prev = items.get(food.id);
      items.set(food.id, {
        food: food.id,
        meals: (prev?.meals ?? 0) + 1,
        optional: (prev?.optional ?? true) && !!ing.optional,
      });
    }
  }
  const byName = (a: ShoppingItem, b: ShoppingItem) =>
    (foodById.get(a.food)?.name ?? '').localeCompare(foodById.get(b.food)?.name ?? '', 'tr');
  return GROUP_ORDER.map((group) => ({
    group,
    items: [...items.values()].filter((i) => foodById.get(i.food)?.group === group).sort(byName),
  })).filter((g) => g.items.length > 0);
}
