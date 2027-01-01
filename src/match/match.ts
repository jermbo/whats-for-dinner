// Compares the ingredients of a recipe with the pantry.

import type { FoodNote } from '../note';
import { isOut } from '../pantry/empty-row';
import { available } from '../pantry/total';
import type { Ingredient, IngredientGroup, Recipe } from '../recipemd/types';
import { measure, type Measure } from '../units';
import { foodKey, foodNameOf, nameKey } from './names';
import { isWater } from './state-words';

// enough: the pantry has the amount. unknown: the pantry has the food, but the plugin cannot count
// it, such as 1 onion against 500 g, or a row of "tap". The screens show "Check" for it. short:
// the pantry has less than the amount. missing: the pantry has none.
export type Status = 'enough' | 'unknown' | 'short' | 'missing';

export type IngredientMatch = {
	ingredient: Ingredient;
	// The food items with the name of the ingredient, as their name or as one of their other names.
	candidates: FoodNote[];
	// The candidate that the plugin uses: the one with the most of the food.
	food: FoodNote | null;
	status: Status;
	need: Measure | null;
	// What makes this food: a different recipe, or a recipe section of the same note. Null: you can
	// only buy it.
	maker: Maker | null;
	// You make the food for this meal, so it is not on the list, and the pantry does not have it.
	isMade: boolean;
};

// The recipe note, and the name that the screens show.
export type Maker = { path: string; name: string };

export type RecipeMatch = {
	ingredients: IngredientMatch[];
	inPantry: number;
};

export type FoodIndex = Map<string, FoodNote[]>;

export function indexFoods(foods: FoodNote[]): FoodIndex {
	const index: FoodIndex = new Map();
	for (const food of foods) {
		const keys = new Set([food.item.name, ...food.item.aliases].map(foodKey));
		for (const key of keys) index.set(key, [...(index.get(key) ?? []), food]);
	}
	return index;
}

export function allIngredients(recipe: Recipe): Ingredient[] {
	const inGroups = (groups: IngredientGroup[]): Ingredient[] =>
		groups.flatMap((group) => [...group.ingredients, ...inGroups(group.groups)]);
	return [...recipe.ingredients, ...inGroups(recipe.groups)];
}

// Of the notes with no food, the one that has the name of the recipe line comes first. "Cold butter"
// can have an empty note of its own from before the plugin knew that it is butter.
function emptyNote(candidates: FoodNote[], key: string): FoodNote | null {
	return candidates.find(({ item }) => nameKey(item.name) === key) ?? candidates[0] ?? null;
}

// The status of food that the pantry has, for one amount.
export function statusOf(food: FoodNote, need: Measure): Status {
	const has = available(food.item.stocks, need.kind);
	if (has >= need.value) return 'enough';
	return has > 0 ? 'short' : 'unknown';
}

function matchIngredient(ingredient: Ingredient, index: FoodIndex): IngredientMatch {
	const name = foodNameOf(ingredient.name);
	const key = nameKey(name);
	const candidates = index.get(key) ?? [];
	const need = ingredient.amount ? measure(ingredient.amount) : null;
	const facts = { ingredient, candidates, need, maker: null, isMade: false };
	const stocked = candidates.filter((food) => !isOut(food.item));

	// The plugin does not assume that a food is there. Only a row in the pantry says so. Water is the
	// one exception, because it comes from the tap.
	if (isWater(name)) return { ...facts, food: stocked[0] ?? null, status: 'enough' };
	if (!stocked.length) return { ...facts, food: emptyNote(candidates, key), status: 'missing' };
	// An ingredient with no amount, such as salt, needs only that the pantry has the food.
	if (!need) return { ...facts, food: stocked[0], status: 'enough' };

	const has = (food: FoodNote) => available(food.item.stocks, need.kind);
	const food = [...stocked].sort((a, b) => has(b) - has(a))[0];
	return { ...facts, food, status: statusOf(food, need) };
}

const isInPantry = (match: IngredientMatch) =>
	match.status === 'enough' || match.status === 'unknown';

export function matchRecipe(recipe: Recipe, index: FoodIndex): RecipeMatch {
	const ingredients = allIngredients(recipe).map((ingredient) =>
		matchIngredient(ingredient, index)
	);
	return { ingredients, inPantry: countInPantry(ingredients) };
}

export const countInPantry = (ingredients: IngredientMatch[]) => ingredients.filter(isInPantry).length;
