import { sameFoodOf } from '../match/same-food';
import type { FoodNote } from '../note';
import { cartItemOf, type CartItem, type Facts } from '../shop/facts';
import { lastRows } from '../shop/last-receipt';
import type { Receipt } from '../shop/read-receipt';
import { lineOf, type ReceiptLine } from '../shop/receipt';
import { isAllDone, isLineOf } from '../shop/receipt-line';
import type { calculatedList } from '../shop/calculated-list';
import type { ShoppingRow } from '../shop/shopping-list';
import { suggestionsOf } from '../shop/suggestions';
import { storeOrderOf } from '../shop/store-order';
import { storesOf } from '../shop/stores';
import { cartOf, isPantryItem, listOf, type TripItem } from '../shop/trip';

type ActiveReceipt = { lines: ReceiptLine[] } | null;

export type TripSources = {
	trip: TripItem[];
	foods: FoodNote[];
	receipts: Receipt[];
	active: ActiveReceipt;
	pathOf: (link: string) => string;
};

export function cartItems(
	calculated: ReturnType<typeof calculatedList>,
	{ trip, foods, receipts, active, pathOf }: TripSources
) {
	const bought = lastRows(receipts, pathOf);
	const inCart = trip.filter((item) => !active || !isAllDone(active.lines, item, pathOf));
	return {
		bought,
		list: listOf(calculated, trip, foods, bought),
		cart: cartOf(calculated, inCart, foods, bought)
	};
}

export type PutAwaySources = Pick<TripSources, 'trip' | 'active' | 'pathOf'> & {
	bought: ReturnType<typeof lastRows>;
	pantryFolder: string;
	now: { today: string; newPlace: string };
};

export function putAwayCartItems(
	cart: ReturnType<typeof cartOf>,
	{ trip, bought, pantryFolder, active, pathOf, now }: PutAwaySources
): CartItem[] {
	return cart.map((row): CartItem => {
		const item = trip.find((item) => item.key === row.key);
		const inPantry = item !== undefined && isPantryItem(item, pantryFolder);
		const known = { row, inPantry, last: bought.get(row.key) ?? null, brand: item?.brand ?? '' };
		const proposed = cartItemOf(known, now);
		// The receipt keeps the work: once the item has rows, each row that is not done is a line.
		const rows = item && active ? active.lines.filter((line) => isLineOf(line, item, pathOf)) : [];
		if (!rows.length) return proposed;
		const lines = rows.flatMap((line, at) => (line.done ? [] : [{ at, start: line.facts }]));
		return { ...proposed, start: lines[0]?.start ?? proposed.start, lines };
	});
}

// A food that you skipped, or that is on the trip, on the list, or a question already, is no
// suggestion.
export type NotSuggested = { skipped: string[]; trip: TripItem[]; onList: string[] };

export function tripSuggestions(
	foods: FoodNote[],
	when: { today: string; soonDays: number },
	{ skipped, trip, onList }: NotSuggested
) {
	return suggestionsOf(foods, when, {
		hidden: new Set([...skipped, ...trip.map((item) => item.key), ...onList])
	});
}

// "Have it" and "Buy" both answer the question: the first is a skip, and the second is a task.
export function stapleQuestions(
	asked: ShoppingRow[],
	{ skipped, trip }: Pick<NotSuggested, 'skipped' | 'trip'>
): ShoppingRow[] {
	const answered = new Set([...skipped, ...trip.map((item) => item.key)]);
	return asked.filter((row) => !answered.has(row.key));
}

// A row of the list with a new name, and the staple that it can be.
export type SameFoodQuestion = { row: ShoppingRow; staple: FoodNote };

export function sameFoodQuestions(missing: ShoppingRow[], foods: FoodNote[]): SameFoodQuestion[] {
	return missing.flatMap((row) => {
		const staple = sameFoodOf(row.name, foods);
		return staple ? [{ row, staple }] : [];
	});
}

export function fallbackPutAwayFacts(
	item: TripItem,
	pantryFolder: string,
	newPlace: string
): Facts {
	const intoPantry = isPantryItem(item, pantryFolder);
	return {
		intoPantry,
		amount: '1',
		place: newPlace,
		useBy: '',
		price: '',
		onSale: false,
		brand: ''
	};
}

export { storesOf, storeOrderOf };
