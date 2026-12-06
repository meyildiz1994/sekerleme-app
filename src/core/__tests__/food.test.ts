import {
  allergenReminders,
  foodMonthFor,
  foodsForMonth,
  matchRecipes,
  popularIngredients,
  recordTasting,
  removeTasting,
  searchFoods,
  type Food,
  type Recipe,
} from '..';

const foods: Food[] = [
  { id: 'havuc', name: 'Havuç', group: 'vegetable', fromMonth: 6, serve: '-' },
  { id: 'kabak', name: 'Kabak', group: 'vegetable', fromMonth: 6, serve: '-' },
  { id: 'yogurt', name: 'Yoğurt', group: 'dairy', fromMonth: 6, allergen: 'milk', serve: '-' },
  { id: 'yumurta', name: 'Yumurta', group: 'protein', fromMonth: 7, allergen: 'egg', serve: '-' },
  { id: 'kiyma', name: 'Kıyma', group: 'protein', fromMonth: 7, serve: '-' },
  { id: 'zeytinyagi', name: 'Zeytinyağı', group: 'fat', fromMonth: 6, pantry: true, serve: '-' },
];

const recipe = (id: string, minMonth: 6 | 7 | 8, ing: string[], extra: Partial<Recipe> = {}): Recipe => ({
  id,
  name: id,
  minMonth,
  minutes: 10,
  texture: 'puree',
  meal: 'main',
  servings: 1,
  steps: ['-'],
  ingredients: ing.map((food) => ({ food, amount: '1' })),
  ...extra,
});

const recipes = [
  recipe('havuc-pure', 6, ['havuc', 'zeytinyagi'], { free: true }),
  recipe('kabak-yogurt', 6, ['kabak', 'yogurt']),
  recipe('omlet', 7, ['yumurta', 'kabak']),
  recipe('kiymali', 7, ['kiyma', 'havuc', 'kabak']),
];

describe('foodMonthFor', () => {
  it('6 aydan önce başlamaz, 10 ve üstü tek grup', () => {
    expect(foodMonthFor(5)).toBeNull();
    expect(foodMonthFor(6)).toBe(6);
    expect(foodMonthFor(9)).toBe(9);
    expect(foodMonthFor(11)).toBe(10);
    expect(foodMonthFor(30)).toBe(10);
  });
});

describe('foodsForMonth', () => {
  it('yalnızca o ay tanıtılanlar, evde hazır olanlar hariç', () => {
    expect(foodsForMonth(foods, 6).map((f) => f.id)).toEqual(['havuc', 'kabak', 'yogurt']);
    expect(foodsForMonth(foods, 7).map((f) => f.id)).toEqual(['yumurta', 'kiyma']);
  });
});

describe('matchRecipes', () => {
  const base = { recipes, foods, tastings: {}, isPremium: false };

  it('seçim yoksa sonuç yok', () => {
    expect(matchRecipes({ ...base, selected: [], month: 7 })).toEqual({ ready: [], missingOne: [] });
  });

  it('evde hazır malzeme istenmez; eksiksizler ve bir eksikler ayrılır', () => {
    const r = matchRecipes({ ...base, selected: ['havuc', 'kabak'], month: 7 });
    expect(r.ready.map((m) => m.recipe.id)).toEqual(['havuc-pure']);
    expect(r.missingOne.map((m) => m.recipe.id).sort()).toEqual(['kabak-yogurt', 'kiymali', 'omlet']);
    expect(r.missingOne.find((m) => m.recipe.id === 'kiymali')?.missing).toEqual(['kiyma']);
  });

  it('bebeğin ayından büyük tarifleri göstermez', () => {
    const r = matchRecipes({ ...base, selected: ['yumurta', 'kabak'], month: 6 });
    expect([...r.ready, ...r.missingOne].map((m) => m.recipe.id)).not.toContain('omlet');
  });

  it('reaksiyon işaretlenen besini içeren tarifi göstermez', () => {
    const tastings = { yogurt: { firstAt: 1, reaction: 'reaction' as const } };
    const r = matchRecipes({ ...base, tastings, selected: ['kabak', 'yogurt'], month: 7 });
    expect([...r.ready, ...r.missingOne].map((m) => m.recipe.id)).not.toContain('kabak-yogurt');
  });

  it('denenmemiş alerjeni işaretler, Premium yoksa ücretsiz olmayanı kilitler', () => {
    const r = matchRecipes({ ...base, selected: ['yumurta', 'kabak'], month: 7 });
    const omlet = r.ready.find((m) => m.recipe.id === 'omlet')!;
    expect(omlet.untriedAllergens.map((f) => f.id)).toEqual(['yumurta']);
    expect(omlet.locked).toBe(true);
    const premium = matchRecipes({ ...base, isPremium: true, selected: ['yumurta', 'kabak'], month: 7 });
    expect(premium.ready.find((m) => m.recipe.id === 'omlet')!.locked).toBe(false);
  });

  it('daha çok seçili malzeme kullanan önce gelir', () => {
    const r = matchRecipes({ ...base, isPremium: true, selected: ['kiyma', 'havuc', 'kabak', 'yogurt'], month: 7 });
    expect(r.ready[0].recipe.id).toBe('kiymali');
  });
});

describe('popularIngredients ve searchFoods', () => {
  it('tariflerde en çok geçenler önce, ayın üstündekiler hariç', () => {
    expect(popularIngredients(recipes, foods, 6, 2).map((f) => f.id)).toEqual(['havuc', 'kabak']);
  });
  it('Türkçe harflerle arar, evde hazırı göstermez', () => {
    expect(searchFoods(foods, 'KIY', 6).map((f) => f.id)).toEqual(['kiyma']);
    expect(searchFoods(foods, 'zeytin', 6)).toEqual([]);
  });
});

describe('tadım günlüğü', () => {
  it('ilk deneme tarihi korunur, tepki güncellenir, silinebilir', () => {
    let t = recordTasting({}, 'havuc', null, 100);
    t = recordTasting(t, 'havuc', 'liked', 200);
    expect(t.havuc).toEqual({ firstAt: 100, reaction: 'liked' });
    expect(removeTasting(t, 'havuc')).toEqual({});
  });
});

describe('allergenReminders', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const now = 100 * DAY;
  const foods = [
    { id: 'havuc', name: 'Havuç', group: 'vegetable', fromMonth: 6, serve: '' },
    { id: 'yogurt', name: 'Yoğurt', group: 'dairy', fromMonth: 6, allergen: 'milk', serve: '' },
    { id: 'sarisi', name: 'Yumurta sarısı', group: 'protein', fromMonth: 6, allergen: 'egg', serve: '' },
    { id: 'yumurta', name: 'Yumurta', group: 'protein', fromMonth: 7, allergen: 'egg', serve: '' },
    { id: 'mezgit', name: 'Mezgit', group: 'protein', fromMonth: 8, allergen: 'fish', serve: '' },
  ] as Food[];

  it('hiç tadım yoksa ayına uygun ilk alerjeni önerir', () => {
    expect(allergenReminders(foods, {}, 6, now)).toEqual([{ kind: 'next', food: foods[1] }]);
    expect(allergenReminders(foods, {}, null, now)).toEqual([]);
  });

  it('yeni alerjenden sonra 3 gün bekletir, sıradakini önermez', () => {
    const r = allergenReminders(foods, { yogurt: { firstAt: now - DAY, reaction: 'liked' } }, 8, now);
    expect(r).toEqual([{ kind: 'waiting', food: foods[1], daysLeft: 2 }]);
  });

  it('beklemeden sonra sıradaki alerjen ve düzenli verme; aynı alerjenin ikinci besini sayılmaz', () => {
    const r = allergenReminders(
      foods,
      { yogurt: { firstAt: now - 5 * DAY, reaction: null }, sarisi: { firstAt: now - 4 * DAY, reaction: 'liked' } },
      8,
      now,
    );
    expect(r).toEqual([
      { kind: 'next', food: foods[4] },
      { kind: 'keepGiving', allergens: ['milk', 'egg'] },
    ]);
  });

  it('reaksiyon doktora yönlendirir, o alerjen düzenli listede olmaz', () => {
    const r = allergenReminders(foods, { sarisi: { firstAt: now - 10 * DAY, reaction: 'reaction' } }, 6, now);
    expect(r).toEqual([{ kind: 'reaction', food: foods[2] }, { kind: 'next', food: foods[1] }]);
  });
});
