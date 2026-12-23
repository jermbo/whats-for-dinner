// The sides that you cooked with a main dish before, for one tap. The records of the main dish have
// them, so the plugin needs no list of its own.

import { sidesOfRecords } from '../cook/record';
import type { RecipeEntry } from '../recipes/types';
import type { NewSide } from './plan-note';
import type { Meal } from './types';

const MOST = 5;

const keyOf = ({ path, name }: NewSide) => path ?? name.toLowerCase();

export function suggestedSides(meal: Meal, recipes: RecipeEntry[]): NewSide[] {
	const known = new Set(recipes.map((recipe) => recipe.path));
	const seen = new Set([meal.path, ...meal.sides.map(keyOf)]);
	const sides: NewSide[] = [];
	for (const side of sidesOfRecords(meal.entry?.recipe.instructions ?? null)) {
		if (seen.has(keyOf(side)) || (side.path && !known.has(side.path))) continue;
		seen.add(keyOf(side));
		sides.push(side);
	}
	return sides.slice(0, MOST);
}
