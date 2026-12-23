// The list that the plugin calculates for the week: what the dishes that you did not cook need, and
// what the occasions add, minus the pantry, and the food of those meals that is past its date.

import { showName } from '../match/names';
import type { ListDish } from '../occasion/occasion-list';
import { dishesOf } from '../plan/dishes';
import type { Meal } from '../plan/types';
import type { RecipeEntry } from '../recipes/types';
import { pastDateRows } from './past-date';
import { needsOf, shoppingList, type ShoppingRow } from './shopping-list';

// A dish that you cooked took its food already, and a side with only a name needs nothing. The food
// of each dish has the main dish as its meal, so a row of the list names the meal.
export function mealDishes(meals: Meal[], recipes: RecipeEntry[]): ListDish[] {
	// Two meals can need the same stock. One pot is enough, and a pot that is a meal or a side of its
	// own has its food on the list already.
	const made = new Set(meals.flatMap((meal) => [meal.path, ...meal.sides.map((side) => side.path)]));

	return meals.flatMap((meal) => {
		if (meal.cooked) return [];
		const { path, entry } = meal;
		const title = showName(entry?.recipe.title ?? (path.split('/').pop() ?? path).replace(/\.md$/, ''));
		const dishes = dishesOf(meal, recipes).dishes.filter(
			(dish) => !dish.done && (dish.role !== 'food' || !made.has(dish.path))
		);
		for (const dish of dishes) made.add(dish.path);
		return dishes.map((dish) => ({ title, ingredients: dish.entry.match.ingredients }));
	});
}

// The notes that the needs come from.
export type NeedSources = { recipes: RecipeEntry[]; pantryFolder: string };

// The week and the occasions take food from the same shelves, so their needs add up first.
export function mealNeeds(
	meals: Meal[],
	{ recipes, pantryFolder }: NeedSources,
	occasions: ListDish[] = []
) {
	return needsOf([...mealDishes(meals, recipes), ...occasions], pantryFolder);
}

// You look at the salt before you go, and you do not carry it in your list each week. So a staple
// that you seldom buy is a question, and not a row.
export const isQuestion = (row: ShoppingRow) => row.food?.item.staple === 'seldom';

export function calculatedList(needs: ReturnType<typeof needsOf>, today: string) {
	const rows = shoppingList(needs);
	return {
		missing: rows.filter((row) => !isQuestion(row)),
		asked: rows.filter(isQuestion),
		past: pastDateRows(needs, today)
	};
}
