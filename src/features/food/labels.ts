import type { Allergen, FoodMonth, Reaction, Recipe } from '@/core';
import { tr } from '@/i18n/tr';

export const monthLabel = (m: FoodMonth) => tr.food.monthLabel(m);

export const allergenNames = (list: readonly Allergen[]) => list.map((a) => tr.food.allergens[a]).join(', ');

export const reactionLabel = (r: Reaction | null) => (r ? tr.food.status[r] : tr.food.status.tried);

export const recipeMeta = (r: Recipe) =>
  tr.food.recipe.meta(r.minMonth >= 10 ? '10' : String(r.minMonth), r.minutes, tr.food.textures[r.texture]);
