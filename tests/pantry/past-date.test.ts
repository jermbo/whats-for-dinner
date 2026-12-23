import { describe, expect, it } from 'vitest';
import { readStocks } from '../../src/pantry/food-item';
import { withNewDate, withoutPast } from '../../src/pantry/past-date';

const MILK = readStocks(
	[
		'| Place | Left | Size | Use by |',
		'| ----- | ---- | ---- | ------ |',
		'| Fridge | 1/4 | 1 gal | 2026-10-18 |',
		'| Fridge | full | 1 gal | 2026-10-20 |',
		'| Freezer | full | 1 gal | |'
	].join('\n')
);
const TODAY = '2026-10-20';

describe('the answers to "Still good?"', () => {
	it('"Still good" gives the old jug 3 days from today, and the other jugs keep their dates', () => {
		expect(withNewDate(MILK, TODAY).map(({ useBy }) => useBy)).toEqual(['2026-10-23', '2026-10-20', null]);
	});

	it('"Gone" takes only the old jug out, because the date of today is not past', () => {
		expect(withoutPast(MILK, TODAY).map(({ useBy }) => useBy)).toEqual(['2026-10-20', null]);
	});
});
