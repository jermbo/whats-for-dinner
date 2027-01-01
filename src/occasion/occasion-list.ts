// What an occasion puts on the list: the food of your dishes, each at its scale, from 7 days before
// the date. Mum buys her own pumpkins, so a dish of a different person puts nothing there.

import { statusOf, type IngredientMatch } from '../match/match';
import { isWater } from '../match/state-words';
import { dishesOf } from '../plan/dishes';
import type { Meal, Side } from '../plan/types';
import type { RecipeEntry } from '../recipes/types';
import { isQuestion, mealNeeds } from '../shop/calculated-list';
import { shoppingList, type ShoppingRow } from '../shop/shopping-list';
import { addDays } from '../dates';
import { isActive, type Occasion } from './occasions';

// A plan in October must not put a turkey on each list for five weeks.
const DAYS_BEFORE = 7;

export type ListDish = { title: string; ingredients: IngredientMatch[] };

// Two pies need two times the food. The amounts of the recipe do not change.
export function scaleMatches(matches: IngredientMatch[], scale: number): IngredientMatch[] {
	if (scale === 1) return matches;
	return matches.map((match) => {
		if (!match.need) return match;
		const need = { ...match.need, value: match.need.value * scale };
		// Water and food that a section makes are there at each scale.
		const isStocked = match.food?.item.stocks.length && !match.isMade && !isWater(match.food.item.name);
		return { ...match, need, status: match.food && isStocked ? statusOf(match.food, need) : match.status };
	});
}

// Your dishes, as the sides of a meal with no main dish. So food that a different recipe makes, such
// as the stock for the gravy, has the same rules as in the week.
function asMeal(occasion: Occasion, recipes: RecipeEntry[]): Meal {
	const sides = occasion.dishes.flatMap((dish): Side[] => {
		const entry = dish.path ? recipes.find((recipe) => recipe.path === dish.path) : undefined;
		if (!entry || dish.person !== null) return [];
		const ingredients = scaleMatches(entry.match.ingredients, dish.scale);
		const scaled = { ...entry, match: { ...entry.match, ingredients } };
		return [{ path: dish.path, name: dish.name, done: dish.ready ? 'all' : [], entry: scaled }];
	});
	const foods = occasion.buys.map((path) => ({ path, name: path, buy: true, done: [] }));
	return { path: occasion.path, cooked: false, day: null, prepDone: false, done: [], entry: null, sides, foods };
}

// Your dishes with a recipe and no mark, and the food that you make for them. A row of the list
// names the occasion as its reason.
export function yourDishes(occasion: Occasion, recipes: RecipeEntry[]): ListDish[] {
	return dishesOf(asMeal(occasion, recipes), recipes)
		.dishes.filter((dish) => !dish.done)
		.map((dish) => ({ title: occasion.name, ingredients: dish.entry.match.ingredients }));
}

// The food that your dishes need and that a different recipe makes, with what you decided.
export type FoodToMake = { path: string; name: string; dish: string; buy: boolean };

export function foodsToMake(occasion: Occasion, recipes: RecipeEntry[]): FoodToMake[] {
	const { dishes, bought } = dishesOf(asMeal(occasion, recipes), recipes);
	return [
		...dishes.flatMap(({ makes, path, name }) =>
			makes ? [{ path, name, dish: makes.dish, buy: false }] : []
		),
		...bought.map((food) => ({ ...food, buy: true }))
	];
}

// A note with no date never goes on the list by itself.
export const isOnTheList = (occasion: Occasion, today: string) =>
	occasion.date !== null && today >= addDays(occasion.date, -DAYS_BEFORE) && isActive(occasion, today);

export function listedDishes(occasions: Occasion[], recipes: RecipeEntry[], today: string): ListDish[] {
	return occasions
		.filter((occasion) => isOnTheList(occasion, today))
		.flatMap((occasion) => yourDishes(occasion, recipes));
}

export type ToBuyContext = {
	meals: Meal[];
	occasions: Occasion[];
	recipes: RecipeEntry[];
	today: string;
	pantryFolder: string;
};

// What the occasion needs to buy, as the list has it, or will have it from 7 days before: the
// week, the other occasions on the list, and your dishes of this one, minus the pantry.
export function toBuyOf(
	occasion: Occasion,
	{ meals, occasions, recipes, today, pantryFolder }: ToBuyContext
): ShoppingRow[] {
	const others = listedDishes(occasions.filter((one) => one.path !== occasion.path), recipes, today);
	const needs = mealNeeds(meals, { recipes, pantryFolder }, [...others, ...yourDishes(occasion, recipes)]);
	return shoppingList(needs).filter((row) => row.recipes.includes(occasion.name) && !isQuestion(row));
}
