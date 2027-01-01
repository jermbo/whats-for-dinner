// What a dish took out of the pantry, or put into it. The last page of a meal can take it back, so
// each change keeps the rows of before and after.

import { isRecord } from './saved-cook';
import { makeStock } from '../pantry/food-item';
import type { Stock } from '../pantry/types';
import { showStocks } from '../pantry/write';
import { showMeasure, type Measure } from '../units';

export type FoodChange = {
	path: string;
	name: string;
	// What the dish took. Null: the dish made this food, and put it into the pantry.
	need: Measure | null;
	before: Stock[];
	after: Stock[];
};

const isSame = (a: Stock[], b: Stock[]) => showStocks(a) === showStocks(b);

// The rows go back to how they were. When the rows changed after the dish, such as from put away,
// the old rows are wrong too. Then the food that the dish took is a row of its own.
export function putBack(stocks: Stock[], { need, before, after }: FoodChange): Stock[] {
	if (isSame(stocks, after)) return before;
	if (!need) return stocks;
	const place = before[0]?.place ?? stocks[0]?.place;
	return place ? [...stocks, makeStock(place, showMeasure(need), '')] : stocks;
}

export const isFoodChange = (value: unknown): value is FoodChange =>
	isRecord(value) &&
	typeof value.path === 'string' &&
	typeof value.name === 'string' &&
	(value.need === null || isRecord(value.need)) &&
	Array.isArray(value.before) &&
	Array.isArray(value.after);
