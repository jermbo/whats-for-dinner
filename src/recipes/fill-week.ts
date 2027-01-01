// "Fill my week": the few recipes that use the most of the fresh food that the week does not use
// yet. It takes the best recipe, counts what is left, and looks again. The same pantry always gives
// the same meals.

import type { IngredientMatch } from '../match/match';
import { typeOf } from './browse';
import { isGoodPart, usesOf, type FreshFood } from './fresh-food';
import { lacking, needsFew } from './pantry-groups';
import type { RecipeEntry } from './types';

// More meals at one time are too many to look at.
const MOST_MEALS = 5;

// A side or a dessert is not a meal, and nobody wants a Thanksgiving turkey in an ordinary week.
const NOT_A_MEAL = ['side', 'snack', 'dessert', 'drink', 'sauce'];
const isMeal = (entry: RecipeEntry) =>
	!NOT_A_MEAL.includes(typeOf(entry)) &&
	!entry.recipe.tags.some((tag) => tag.toLowerCase() === 'holiday');

// `inWeek` has the ingredients of the week. `skip` has the recipes of the week, and the recipes that
// you took out again.
export function fillWeek(
	recipes: RecipeEntry[],
	fresh: FreshFood[],
	inWeek: IngredientMatch[],
	skip: Set<string>
): RecipeEntry[] {
	let week = inWeek;
	let offered = recipes.filter((entry) => !skip.has(entry.path) && isMeal(entry) && needsFew(entry));
	const picks: RecipeEntry[] = [];
	while (picks.length < MOST_MEALS) {
		const used = new Map(usesOf(week, fresh).map((use) => [use.path, use.share]));
		// What each recipe uses on top of the week. The first meal can empty the open jug, so that the
		// second one opens the fresh jug.
		const gains = offered
			.map((entry) => ({
				entry,
				shares: usesOf([...week, ...entry.match.ingredients], fresh).map((use) => ({
					share: use.share - (used.get(use.path) ?? 0)
				}))
			}))
			.filter(({ shares }) => shares.some(isGoodPart))
			.map(({ entry, shares }) => ({
				entry,
				gain: shares.reduce((sum, { share }) => sum + share, 0)
			}))
			.sort(
				(a, b) => b.gain - a.gain || lacking(a.entry).length - lacking(b.entry).length
			);
		const best = gains[0]?.entry;
		if (!best) break;
		picks.push(best);
		week = [...week, ...best.match.ingredients];
		offered = offered.filter((entry) => entry !== best);
	}
	return picks;
}
