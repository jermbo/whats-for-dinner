import { describe, expect, it } from 'vitest';
import type { FoodNote } from '../../src/note';
import { readFoodItem } from '../../src/pantry/food-item';
import { shoppingList, type Need } from '../../src/shop/shopping-list';

const flour = (size: string): FoodNote => ({
	path: 'Larder/Pantry/Flour.md',
	item: readFoodItem('Flour', {}, `| Place | Left | Size | Use by |\n| - | - | - | - |\n| Kitchen pantry | full | ${size} | |`)
});

// One meal needs the flour in grams, and a second meal needs 2 cups of it.
const need = (food: FoodNote, grams: number): Need => ({
	key: food.path,
	name: 'Flour',
	food,
	sums: new Map([
		['mass', grams],
		['volume', 480]
	]),
	recipes: ['Pancakes', 'Pizza']
});

describe('food that two meals need in grams and in cups', () => {
	it('500 g and 2 cups with 600 g in the pantry are 380 ml short', () => {
		expect(shoppingList([need(flour('600 g'), 500)]).map((row) => row.amount)).toEqual(['380 ml']);
	});

	it('500 g and 2 cups with 1 kg in the pantry give no row', () => {
		expect(shoppingList([need(flour('1 kg'), 500)])).toEqual([]);
	});

	it('800 g and 2 cups with 600 g in the pantry are 200 g and 480 ml short', () => {
		expect(shoppingList([need(flour('600 g'), 800)]).map((row) => row.amount)).toEqual(['200 g + 480 ml']);
	});
});
