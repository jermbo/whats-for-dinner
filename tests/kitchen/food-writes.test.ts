import { describe, expect, it } from 'vitest';
import { allOrNone } from '../../src/kitchen/food-writes';
import { makeStock, readStocks } from '../../src/pantry/food-item';
import { takeOut } from '../../src/pantry/total';
import { showStocks } from '../../src/pantry/write';

const EGGS = 'Larder/Pantry/Eggs.md';
const RICE = 'Larder/Pantry/Rice.md';

// A vault of two notes. The write of a path in `broken` fails, as on a full disk.
function vault(broken: string[] = []) {
	const notes = new Map([
		[EGGS, showStocks([makeStock('Fridge', '4', '', '12')])],
		[RICE, showStocks([makeStock('Kitchen pantry', '1 kg', '', '1 kg')])]
	]);
	const host = {
		processFile: async (path: string, change: (text: string) => string) => {
			if (broken.includes(path)) throw new Error('The disk is full.');
			notes.set(path, change(notes.get(path) ?? ''));
		}
	};
	const left = (path: string) => readStocks(notes.get(path) ?? '').map((stock) => stock.left);
	return { host, left, broken };
}

const EGGS_3 = { kind: 'count:', value: 3 };

describe('a step that fails after food left the pantry', () => {
	it('the 4 eggs are there again when the record of the meal fails', async () => {
		const { host, left } = vault();
		const meal = allOrNone(host, async (change) => {
			await change(EGGS, (rows) => takeOut(rows, EGGS_3));
			throw new Error('The record is not saved.');
		});

		await expect(meal).rejects.toThrow('The record is not saved.');
		expect(left(EGGS)).toEqual(['4']);
	});

	it('the meal that you save again after an error takes 3 eggs and not 6', async () => {
		const { host, left, broken } = vault([RICE]);
		const meal = () =>
			allOrNone(host, async (change) => {
				await change(EGGS, (rows) => takeOut(rows, EGGS_3));
				await change(RICE, (rows) => takeOut(rows, { kind: 'mass', value: 500 }));
			});

		await expect(meal()).rejects.toThrow('The disk is full.');
		broken.length = 0;
		await meal();
		expect([left(EGGS), left(RICE)]).toEqual([['1'], ['1/2']]);
	});
});
