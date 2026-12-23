import { describe, expect, it } from 'vitest';
import { ownFoods, sameFoodOf } from '../../src/match/same-food';
import type { FoodNote } from '../../src/note';
import { readFoodItem } from '../../src/pantry/food-item';

const HEADER = '| Place | Left | Size | Use by |\n| ----- | ---- | ---- | ------ |';

const food = (name: string, properties: Record<string, unknown> = {}, rows: string[] = []): FoodNote => ({
	path: `Larder/Pantry/${name}.md`,
	item: readFoodItem(name, properties, rows.length ? [HEADER, ...rows].join('\n') : '')
});

const SALT = food('Salt', { staple: 'seldom' }, ['| Kitchen pantry | full | 737 g | |']);
const MILK = food('Milk', { staple: 'often' });
const RICE = food('Rice', {}, ['| Kitchen pantry | full | 900 g | |']);

describe('the question "Same food?"', () => {
	it('kosher salt can be the staple Salt', () => {
		expect(sameFoodOf('kosher salt', [SALT, MILK])?.item.name).toBe('Salt');
	});

	it('wild rice is no question, because Rice is not a staple', () => {
		expect(sameFoodOf('wild rice', [RICE])).toBeNull();
	});

	it('salted butter is no question, because its name does not end with "salt"', () => {
		expect(sameFoodOf('salted butter', [SALT])).toBeNull();
	});

	it('coconut milk that is different from Milk is no question again', () => {
		const coconut = food('Coconut milk', { 'different-from': ['Milk'] });
		expect(sameFoodOf('coconut milk', [MILK, coconut])).toBeNull();
	});

	it('coconut milk that you bought before is no question', () => {
		const coconut = food('Coconut milk', {}, ['| Kitchen pantry | 1 | 400 ml | |']);
		expect(sameFoodOf('coconut milk', [MILK, coconut])).toBeNull();
	});
});

describe('the food items of the kitchen', () => {
	it('the empty note Kosher salt goes when it is a different name of Salt', () => {
		const salt = food('Salt', { aliases: ['Kosher salt'] });
		expect(ownFoods([salt, food('Kosher salt'), RICE]).map((one) => one.item.name)).toEqual(['Salt', 'Rice']);
	});

	it('Kosher salt with a row in the pantry stays', () => {
		const salt = food('Salt', { aliases: ['Kosher salt'] });
		const kosher = food('Kosher salt', {}, ['| Kitchen pantry | full | 1 kg | |']);
		expect(ownFoods([salt, kosher])).toHaveLength(2);
	});
});
