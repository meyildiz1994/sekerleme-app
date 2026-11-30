import { buildWeeklyMenu, FOOD_MONTHS, MENU_SLOTS } from '@/core';

import { FOOD_BY_ID, FOODS } from '../food/foods';
import { FOOD_IMAGES } from '../food/images';
import { MONTH_CARDS } from '../food/months';
import { RECIPES } from '../food/recipes';

describe('ek gıda içeriği', () => {
  it('besin ve tarif kimlikleri benzersiz', () => {
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length);
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length);
  });

  it('her tarif malzemesi listede ve tarifin ayında verilebilir', () => {
    for (const r of RECIPES) {
      for (const i of r.ingredients) {
        const food = FOOD_BY_ID.get(i.food);
        expect({ recipe: r.id, food: i.food, ok: !!food }).toEqual({ recipe: r.id, food: i.food, ok: true });
        expect({ recipe: r.id, food: i.food, ok: food!.fromMonth <= r.minMonth }).toEqual({
          recipe: r.id,
          food: i.food,
          ok: true,
        });
      }
      expect(r.steps.length).toBeGreaterThan(0);
    }
  });

  it('tariflerde bal, tuz ve şeker yok', () => {
    for (const r of RECIPES) {
      const text = [r.name, ...r.steps, ...r.ingredients.map((i) => i.amount)].join(' ').toLocaleLowerCase('tr');
      const words = text.split(/[^\p{L}]+/u);
      expect({ recipe: r.id, banned: words.filter((w) => ['bal', 'tuz', 'tuzlu', 'şeker', 'şekerli'].includes(w)) }).toEqual({
        recipe: r.id,
        banned: [],
      });
    }
  });

  it('15 tarif ücretsiz, her ayın kartı var', () => {
    expect(RECIPES.filter((r) => r.free)).toHaveLength(15);
    expect(MONTH_CARDS.map((c) => c.month)).toEqual([...FOOD_MONTHS]);
  });

  it('her besinin simgesi var (yumurta sarısı yumurtayı kullanır)', () => {
    const missing = FOODS.filter((f) => !FOOD_IMAGES[f.id] && f.id !== 'yumurta-sarisi').map((f) => f.id);
    expect(missing).toEqual([]);
  });
});

describe('haftalık menü (gerçek tarifler)', () => {
  it('her ay için tüm öğünleri doldurur', () => {
    for (const month of FOOD_MONTHS) {
      const menu = buildWeeklyMenu({ recipes: RECIPES, foods: FOODS, month, tastings: {}, weekKey: '2026-11-30' });
      expect(menu.entries).toHaveLength(7 * MENU_SLOTS[month].length);
    }
  });
});
