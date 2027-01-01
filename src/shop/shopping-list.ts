// The rows that the plugin calculates: the plan minus the pantry. Two meals that need onions make
// one row. A low staple that a meal needs is a row too.

import type { IngredientMatch } from '../match/match';
import { foodNameOf, nameKey, showName } from '../match/names';
import { isWater } from '../match/state-words';
import type { FoodNote } from '../note';
import { notePathIn } from '../note-path';
import { withFood } from '../pantry/empty-row';
import { levelOf } from '../pantry/level';
import { available } from '../pantry/total';
import { addTo, isCount, showMeasure, type Measure } from '../units';

export type ShoppingRow = {
	// The path of the note of the item. Food that the pantry does not know has the path of a note
	// of the pantry folder that is not there yet. An item with no note has its name as its key.
	key: string;
	name: string;
	// What to buy, as text: "20 g", "1 can + 200 ml", or no text when the row has no amount.
	amount: string;
	// What to buy, as quantities. Put away proposes these for the pantry.
	buy: Measure[];
	food: FoodNote | null;
	// The titles of the recipes that need this row.
	recipes: string[];
	// The row is on the list because you put it there: its item has a task with no mark.
	extra: boolean;
};

// What the meals need of one item, with no regard to the pantry.
export type Need = {
	key: string;
	name: string;
	food: FoodNote | null;
	// One sum for each kind of measure. An ingredient with no amount adds nothing.
	sums: Map<string, number>;
	recipes: string[];
};

export function needsOf(
	meals: { title: string; ingredients: IngredientMatch[] }[],
	pantryFolder: string
): Need[] {
	const needs = new Map<string, Need>();
	const needOf = (id: string, name: string, food: FoodNote | null) => {
		const need = needs.get(id) ?? {
			key: food?.path ?? notePathIn(pantryFolder, name),
			name,
			food,
			sums: new Map<string, number>(),
			recipes: []
		};
		needs.set(id, need);
		return need;
	};

	for (const { title, ingredients } of meals) {
		for (const { ingredient, food, need, isMade } of ingredients) {
			// With no food item, "salt, to taste" is on the list as "salt".
			const name = foodNameOf(ingredient.name);
			if (isMade || isWater(name)) continue;
			const entry = food
				? needOf(food.path, food.item.name, food)
				: needOf(nameKey(name), showName(name), null);
			if (need) addTo(entry.sums, need);
			if (!entry.recipes.includes(title)) entry.recipes.push(title);
		}
	}
	return [...needs.values()];
}

export function shoppingList(needs: Need[]): ShoppingRow[] {
	const rows: ShoppingRow[] = [];
	for (const need of needs) {
		// An empty package has nothing, so a food item with only empty packages is out.
		const stocks = withFood(need.food?.item.stocks ?? []);
		const short: Measure[] = [];
		// 500 g and 2 cups of flour come from one bag, so the second amount gets what the first one
		// leaves. Two counts, such as cans and pieces, do not share a package.
		let weighed = 0;

		for (const [kind, value] of need.sums) {
			const inPantry = available(stocks, kind);
			// The pantry has the food in a unit that does not compare: the plugin does not ask for more.
			if (inPantry === 0 && stocks.length) continue;
			const has = isCount(kind) ? inPantry : Math.max(0, inPantry - weighed);
			if (value > has) short.push({ kind, value: value - has });
			if (!isCount(kind)) weighed += value;
		}

		if (short.length || !stocks.length || isLowStaple(need.food)) {
			rows.push(rowFor(need, short));
		}
	}
	return rows.sort((a, b) => a.name.localeCompare(b.name));
}

// The meal uses what is left of a low staple, so you need more of it, also when the pantry has
// enough for the meal. The list fills the row of a staple.
function isLowStaple(food: FoodNote | null): boolean {
	return Boolean(food?.item.staple && levelOf(food.item)?.isLow);
}

// The row of a need, with what to buy of it.
export function rowFor({ key, name, food, recipes }: Need, buy: Measure[]): ShoppingRow {
	const amount = buy.map(showMeasure).join(' + ');
	return { key, name, amount, buy, food, recipes, extra: false };
}
