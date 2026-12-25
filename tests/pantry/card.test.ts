import { describe, expect, it } from 'vitest';
import { cardChange, cardPackages, newestPlace, withPlace, withStop } from '../../src/pantry/card';
import { makeStock, readFoodItem } from '../../src/pantry/food-item';
import type { Stock } from '../../src/pantry/types';

const item = (rows: string) =>
	readFoodItem('Black beans', {}, `| Place | Left | Size | Use by |\n| - | - | - | - |\n${rows}`);

describe('the place of a new package of a known food', () => {
	it('is the place of the newest package', () => {
		const beans = item('| Kitchen pantry | full | 425 g | |\n| Downstairs pantry | full | 425 g | |\n');
		expect(newestPlace(beans)).toBe('Downstairs pantry');
	});

	it('skips an empty package: the shelf of an empty can is not where the food is', () => {
		const beans = item('| Kitchen pantry | full | 425 g | |\n| Downstairs pantry | 0 | 425 g | |\n');
		expect(newestPlace(beans)).toBe('Kitchen pantry');
	});

	it('is null for a food item with no package, so the form uses the place of the last add', () => {
		expect(newestPlace(item(''))).toBeNull();
	});
});

const jug = (left: string, useBy: string, place = 'Fridge') => makeStock(place, left, useBy, '1 gal');
const OLD = '2026-10-22';
const NEW = '2026-10-29';
const NOTHING = new Set<string>();

// The card opens with these packages, and you change the first one.
const changeFirst = (opened: Stock[], change: (stock: Stock) => Stock) =>
	cardPackages(opened, 'Fridge').map((one) => (one.at === 0 ? { ...one, stock: change(one.stock) } : one));

const show = (stocks: Stock[] | undefined) => stocks?.map(({ place, left, useBy }) => [place, left, useBy]);

describe('what "Done" of the card writes', () => {
	const opened = [jug('3/4 gal', OLD), jug('1 gal', NEW)];

	it('the first jug at 1/4 changes only that jug', () => {
		const change = cardChange(opened, changeFirst(opened, (stock) => withStop(stock, 1)), NOTHING);
		expect(show(change?.(opened))).toEqual([['Fridge', '1/4', OLD], ['Fridge', 'full', NEW]]);
	});

	it('is nothing when you changed nothing', () => {
		expect(cardChange(opened, cardPackages(opened, 'Fridge'), NOTHING)).toBeNull();
	});

	it('a jug that a meal finished while the card was open does not come back', () => {
		const change = cardChange(opened, changeFirst(opened, (stock) => withStop(stock, 1)), NOTHING);
		expect(show(change?.([jug('1 gal', NEW)]))).toEqual([['Fridge', 'full', NEW]]);
	});

	it('a jug that you move keeps the 1/4 that a meal left in it', () => {
		const change = cardChange(opened, changeFirst(opened, (stock) => withPlace(stock, 'Freezer')), NOTHING);
		const now = [jug('1/4 gal', OLD), jug('1 gal', NEW)];
		expect(show(change?.(now))).toEqual([['Freezer', '1/4', OLD], ['Fridge', 'full', NEW]]);
	});

	it('a package that put away added while the card was open stays', () => {
		const change = cardChange(opened, cardPackages(opened, 'Fridge'), new Set(['row 0']));
		const now = [...opened, jug('1 gal', '2026-11-05')];
		expect(show(change?.(now)?.filter((stock) => stock.left !== '0'))).toEqual([
			['Fridge', 'full', NEW],
			['Fridge', 'full', '2026-11-05']
		]);
	});
});
