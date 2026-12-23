// The dishes of a meal: each thing that you cook for it. A meal has its main dish and its sides. A
// recipe note with recipe sections gives one dish for each section. Food that a different recipe
// makes, such as the stock for the gravy, is a dish too, while the pantry does not have it.

import { lastNote } from '../cook/record';
import { showName } from '../match/names';
import type { IngredientMatch } from '../match/match';
import type { RecipeEntry } from '../recipes/types';
import { sectionsOf } from '../recipes/sections';
import { isStarted, type Cooked } from './plan-note';
import type { Meal } from './types';

export type MealDish = {
	// Stays the same while the meal is in the plan, also when a line of the note moves.
	key: string;
	role: 'main' | 'side' | 'food';
	path: string;
	// The recipe section of the note, or null for the full recipe.
	section: string | null;
	name: string;
	entry: RecipeEntry;
	firstStep: number;
	// The note of the last time, for "Your note".
	note: string | null;
	// For food that you make: the ingredient that needs it, and the dish that has that ingredient.
	makes: { need: IngredientMatch; dish: string } | null;
	done: boolean;
};

// Food that a recipe makes and that you decided to buy.
export type BoughtFood = { path: string; name: string; dish: string };

export type MealDishes = { dishes: MealDish[]; bought: BoughtFood[] };

const isDone = (done: Cooked, section: string | null) =>
	done === 'all' || (section !== null && done.includes(section));

type Source = Pick<MealDish, 'role' | 'path' | 'makes'> & { entry: RecipeEntry; done: Cooked };

function dishesFrom({ role, path, entry, done, makes }: Source): MealDish[] {
	return sectionsOf(entry).map(({ name: section, entry: own, firstStep }, at, all) => ({
		key: [role, path, section].filter(Boolean).join('#'),
		role,
		path,
		section,
		name: section ?? showName(entry.recipe.title),
		entry: own,
		firstStep,
		note: at === 0 ? lastNote(entry.recipe.instructions) : null,
		// The last section is the one that is ready to eat.
		makes: at === all.length - 1 ? makes : null,
		done: isDone(done, section)
	}));
}

const lacks = ({ status }: IngredientMatch) => status === 'missing' || status === 'short';

// The dish with the food that you make for it. Nobody buys that food.
function withMade(dish: MealDish, made: Set<string>): MealDish {
	const ingredients = dish.entry.match.ingredients.map((one) =>
		one.maker && lacks(one) && made.has(one.maker.path) ? { ...one, isMade: true } : one
	);
	return { ...dish, entry: { ...dish.entry, match: { ...dish.entry.match, ingredients } } };
}

// A recipe that is a side two times is one dish on the stove.
const onlyOnce = (dish: MealDish, at: number, all: MealDish[]) =>
	all.findIndex((one) => one.key === dish.key) === at;

export function dishesOf(meal: Meal, recipes: RecipeEntry[]): MealDishes {
	const base = [
		...(meal.entry ? [{ role: 'main' as const, path: meal.path, entry: meal.entry, done: meal.done }] : []),
		...meal.sides.flatMap(({ path, entry, done }) =>
			path && entry ? [{ role: 'side' as const, path, entry, done }] : []
		)
	]
		.flatMap((source) => dishesFrom({ ...source, makes: null }))
		.filter(onlyOnce);

	const cooked = new Set(base.map((dish) => dish.path));
	const bought: BoughtFood[] = [];
	const foods: MealDish[] = [];

	// The stock can need a broth that a third recipe makes, so the new dishes are in the queue too.
	const queue = [...base];
	for (let dish = queue.shift(); dish; dish = queue.shift()) {
		for (const need of dish.entry.match.ingredients) {
			const maker = need.maker;
			if (!maker || need.isMade || cooked.has(maker.path)) continue;
			const choice = meal.foods.find((food) => food.path === maker.path);
			const isCooked = choice !== undefined && isStarted(choice.done);
			if (!isCooked && (!lacks(need) || dish.done)) continue;

			if (choice?.buy) {
				if (!bought.some((food) => food.path === maker.path)) bought.push({ ...maker, dish: dish.name });
				continue;
			}
			const entry = recipes.find((recipe) => recipe.path === maker.path);
			if (!entry) continue;
			cooked.add(maker.path);
			const makes = { need, dish: dish.name };
			const made = dishesFrom({ role: 'food', path: maker.path, entry, done: choice?.done ?? [], makes });
			foods.unshift(...made);
			queue.push(...made);
		}
	}
	const all = [...foods, ...base];
	return { dishes: all.map((dish) => withMade(dish, cooked)), bought };
}
