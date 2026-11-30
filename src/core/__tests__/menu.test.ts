import {
  buildWeeklyMenu,
  dayIndexFor,
  MENU_SLOTS,
  shoppingList,
  swapMenuEntry,
  untriedAllergenFoods,
  weekKeyFor,
  type Food,
  type Recipe,
} from '..';

const foods: Food[] = [
  { id: 'havuc', name: 'Havuç', group: 'vegetable', fromMonth: 6, serve: '-' },
  { id: 'kabak', name: 'Kabak', group: 'vegetable', fromMonth: 6, serve: '-' },
  { id: 'muz', name: 'Muz', group: 'fruit', fromMonth: 6, serve: '-' },
  { id: 'yogurt', name: 'Yoğurt', group: 'dairy', fromMonth: 6, allergen: 'milk', serve: '-' },
  { id: 'yumurta', name: 'Yumurta', group: 'protein', fromMonth: 7, allergen: 'egg', serve: '-' },
  { id: 'zeytinyagi', name: 'Zeytinyağı', group: 'fat', fromMonth: 6, pantry: true, serve: '-' },
];

let n = 0;
const r = (meal: Recipe['meal'], minMonth: 6 | 7 | 8, ing: string[], optional: string[] = []): Recipe => ({
  id: `r${++n}`,
  name: `r${n}`,
  minMonth,
  minutes: 10,
  texture: 'puree',
  meal,
  servings: 1,
  steps: ['-'],
  ingredients: [...ing.map((food) => ({ food, amount: '1' })), ...optional.map((food) => ({ food, amount: '1', optional: true }))],
});

const recipes: Recipe[] = [
  r('main', 6, ['havuc', 'zeytinyagi']),
  r('main', 6, ['kabak']),
  r('main', 6, ['havuc', 'kabak']),
  r('main', 6, ['kabak', 'yogurt']),
  r('breakfast', 6, ['muz', 'yogurt']),
  r('breakfast', 6, ['muz']),
  r('breakfast', 7, ['yumurta', 'kabak']),
  r('snack', 6, ['muz'], ['havuc']),
  r('main', 8, ['havuc', 'muz']),
];

const foodById = new Map(foods.map((f) => [f.id, f]));
const base = { recipes, foods, weekKey: '2026-11-30' };

describe('weekKeyFor / dayIndexFor', () => {
  it('haftayı pazartesiden başlatır', () => {
    expect(weekKeyFor(new Date(2026, 11, 3))).toBe('2026-11-30');
    expect(weekKeyFor(new Date(2026, 11, 6))).toBe('2026-11-30');
    expect(weekKeyFor(new Date(2026, 11, 7))).toBe('2026-12-07');
    expect(dayIndexFor(new Date(2026, 10, 30))).toBe(0);
    expect(dayIndexFor(new Date(2026, 11, 6))).toBe(6);
  });
});

describe('buildWeeklyMenu', () => {
  it('ayına göre öğün sayısı ve ayına uygun tarifler', () => {
    const menu = buildWeeklyMenu({ ...base, month: 7, tastings: {} });
    expect(menu.entries).toHaveLength(7 * MENU_SLOTS[7].length);
    const byId = new Map(recipes.map((x) => [x.id, x]));
    for (const e of menu.entries) expect(byId.get(e.recipeId)!.minMonth).toBeLessThanOrEqual(7);
  });

  it('aynı hafta için aynı menüyü verir', () => {
    const a = buildWeeklyMenu({ ...base, month: 8, tastings: {} });
    const b = buildWeeklyMenu({ ...base, month: 8, tastings: {} });
    expect(a).toEqual(b);
  });

  it('aynı gün aynı tarifi iki kez koymaz', () => {
    const menu = buildWeeklyMenu({ ...base, month: 8, tastings: {} });
    for (let day = 0; day < 7; day++) {
      const ids = menu.entries.filter((e) => e.day === day).map((e) => e.recipeId);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('yeni alerjen günde en çok bir kez, sabah/öğlen ve üç gün arayla', () => {
    const menu = buildWeeklyMenu({ ...base, month: 8, tastings: {} });
    const byId = new Map(recipes.map((x) => [x.id, x]));
    const allergenDays: number[] = [];
    for (const e of menu.entries) {
      if (untriedAllergenFoods(byId.get(e.recipeId)!, foodById, {}).length) {
        expect(['breakfast', 'lunch']).toContain(e.slot);
        allergenDays.push(e.day);
      }
    }
    expect(new Set(allergenDays).size).toBe(allergenDays.length);
    for (let i = 1; i < allergenDays.length; i++) expect(allergenDays[i] - allergenDays[i - 1]).toBeGreaterThanOrEqual(3);
  });

  it('denenmiş alerjen serbesttir, reaksiyon olan besin hiç gelmez', () => {
    const now = Date.now();
    const menu = buildWeeklyMenu({
      ...base,
      month: 8,
      tastings: { yogurt: { firstAt: now, reaction: 'reaction' } },
    });
    const byId = new Map(recipes.map((x) => [x.id, x]));
    for (const e of menu.entries) {
      expect(byId.get(e.recipeId)!.ingredients.some((i) => i.food === 'yogurt')).toBe(false);
    }
  });

  it('değiştirilen öğünü korur', () => {
    const menu = buildWeeklyMenu({ ...base, month: 7, tastings: {}, overrides: { '2-lunch': 'r2' } });
    expect(menu.entries.find((e) => e.day === 2 && e.slot === 'lunch')!.recipeId).toBe('r2');
  });
});

describe('swapMenuEntry', () => {
  it('aynı türden farklı bir tarif önerir', () => {
    const params = { ...base, month: 7 as const, tastings: {} };
    const menu = buildWeeklyMenu(params);
    const current = menu.entries.find((e) => e.day === 0 && e.slot === 'lunch')!.recipeId;
    const next = swapMenuEntry({ ...params, menu, day: 0, slot: 'lunch', attempt: 1 });
    expect(next).not.toBeNull();
    expect(next).not.toBe(current);
    expect(recipes.find((x) => x.id === next)!.meal).toBe('main');
  });
});

describe('shoppingList', () => {
  it('malzemeleri toplar, evde olanları çıkarır, gruplar', () => {
    const menu = { weekKey: 'w', month: 6 as const, entries: [
      { day: 0, slot: 'lunch' as const, recipeId: 'r1' },
      { day: 1, slot: 'lunch' as const, recipeId: 'r3' },
      { day: 2, slot: 'snack' as const, recipeId: 'r8' },
    ] };
    const list = shoppingList(menu, recipes, foods);
    expect(list.map((g) => g.group)).toEqual(['vegetable', 'fruit']);
    const veg = list[0].items;
    expect(veg.map((i) => i.food)).toEqual(['havuc', 'kabak']);
    expect(veg[0]).toEqual({ food: 'havuc', meals: 3, optional: false });
    expect(list.flatMap((g) => g.items).some((i) => i.food === 'zeytinyagi')).toBe(false);
  });

  it('geçmiş günleri dışarıda bırakabilir', () => {
    const menu = { weekKey: 'w', month: 6 as const, entries: [
      { day: 0, slot: 'lunch' as const, recipeId: 'r2' },
      { day: 3, slot: 'lunch' as const, recipeId: 'r6' },
    ] };
    expect(shoppingList(menu, recipes, foods, 1).flatMap((g) => g.items.map((i) => i.food))).toEqual(['muz']);
  });
});
