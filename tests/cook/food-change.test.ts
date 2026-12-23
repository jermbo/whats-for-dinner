import { describe, expect, it } from 'vitest';
import { putBack, type FoodChange } from '../../src/cook/food-change';
import { makeStock } from '../../src/pantry/food-item';

const row = (amount: string) => makeStock('Kitchen pantry', amount, '');

const RICE: FoodChange = {
	path: 'Larder/Pantry/Rice.md',
	name: 'rice',
	need: { kind: 'mass', value: 200 },
	before: [row('900 g')],
	after: [row('700 g')]
};

describe('the food that goes back into the pantry', () => {
	it('the rice of 700 g has 900 g again', () => {
		expect(putBack([row('700 g')], RICE)).toEqual([row('900 g')]);
	});

	it('the rice that changed to 2 kg after the dish gets a row of 200 g', () => {
		expect(putBack([row('2 kg')], RICE)).toEqual([row('2 kg'), row('200 g')]);
	});

	it('the stock that you made goes out again', () => {
		const made = { ...RICE, need: null, before: [], after: [row('8 cups')] };
		expect(putBack([row('8 cups')], made)).toEqual([]);
	});
});
