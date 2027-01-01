// "Kosher salt" is salt, and coconut milk is not milk. The plugin cannot know which, so it asks one
// time about a name that ends with the name of a staple. "Same" makes it a different name of the
// staple, and "Different" goes into its own note.

import type { FoodNote } from '../note';
import type { FoodItem } from '../pantry/types';
import { foodKey } from './names';

// You never had the food: the note is only a stub of intake.
const isStub = ({ stocks, bought }: FoodItem) => !stocks.length && !bought;

// The staple that this name can be, or null. The longest name wins, so "sea salt flakes" and
// "brown sugar" find the nearest one.
export function sameFoodOf(name: string, foods: FoodNote[]): FoodNote | null {
	const key = foodKey(name);
	const own = foods.find(({ item }) => foodKey(item.name) === key)?.item;
	if (own && !isStub(own)) return null;

	const different = new Set((own?.differentFrom ?? []).map(foodKey));
	const near = foods.filter(({ item }) => {
		const staple = foodKey(item.name);
		return item.staple !== null && key.endsWith(` ${staple}`) && !different.has(staple);
	});
	return near.sort((a, b) => b.item.name.length - a.item.name.length)[0] ?? null;
}

// The food items that the kitchen shows. A stub whose name is a different name of another food item
// is not a food of its own. Its note stays in the vault, because recipes can link to it.
export function ownFoods(foods: FoodNote[]): FoodNote[] {
	const otherNames = new Set(foods.flatMap(({ item }) => item.aliases.map(foodKey)));
	return foods.filter(({ item }) => !isStub(item) || !otherNames.has(foodKey(item.name)));
}
