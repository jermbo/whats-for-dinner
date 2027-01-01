import type { App, TFile } from 'obsidian';
import type { FoodNote } from '../note';
import { notePathIn } from '../note-path';
import { isOut } from '../pantry/empty-row';
import { makeStock } from '../pantry/food-item';
import type { StapleLabel } from '../pantry/staple';
import type { Stock } from '../pantry/types';
import { stocksOf, type CartItem, type Facts } from '../shop/facts';
import {
	completeReceipt,
	leftOf,
	linesIn,
	newReceipt,
	ownTextOf,
	receiptPath,
	withLines,
	type ReceiptLine
} from '../shop/receipt';
import { partsOfLineKey } from '../shop/package-lines';
import { putAwayNotice } from '../shop/put-away-notice';
import { isLineOf, rowsOf } from '../shop/receipt-line';
import { startLines } from '../shop/start-put-away';
import { hasOtherLines, isAllPutAway, isLastNotBought } from '../shop/trip-end';
import {
	addExtra as addExtraLine,
	putInCart as putInCartNote,
	readTrip,
	removeTasks,
	taskOf,
	unmark
} from '../shop/shopping-note';
import type { ShoppingRow } from '../shop/shopping-list';
import { isPantryItem, itemsOf, keyOf, type TripItem } from '../shop/trip';
import { readProperties } from '../read-properties';
import type { VaultBuffer } from './vault-buffer';
import type { KitchenWhere } from './note-kind';
import { fallbackPutAwayFacts } from './shop-read-model';
import { allOrNone, makeFoodNote, type ChangeFood } from './food-writes';
import { foodPath, type PantryActionsHost } from './pantry-actions';
import { entriesOf } from '../pantry/unit-list';
import { tried, triedFor } from './tried';

export type ShopMutable = {
	puttingAway: boolean;
	pendingFacts: Map<string, Facts>;
};

export type ShopActionsHost = Pick<PantryActionsHost, 'processFile' | 'createFile'> & {
	app: App;
	vault: VaultBuffer;
	where: KitchenWhere;
	openNote: string;
	today: string;
	newPlace: string;
	tripStore: string;
	trip: TripItem[];
	calculated: { missing: ShoppingRow[] };
	cart: { key: string }[];
	toPutAway: CartItem[];
	// The rows of the active receipt, as the stage read them.
	activeLines: ReceiptLine[];
	hasPutAway: boolean;
	foods: FoodNote[];
	mutable: ShopMutable;
	onTripComplete(): Promise<void>;
	pathOf(link: string): string;
	fileAt(path: string): TFile | null;
	makeFolderOf(path: string): Promise<void>;
	inTurn(change: () => Promise<void>): Promise<void>;
	writeTrip(change: (text: string) => string): Promise<void>;
	notify(text: string): void;
	save(): Promise<void>;
	skipped: string[];
	setSkipped(paths: string[]): void;
	setTripStoreValue(store: string): void;
	// The facts and the store of the trip wait a short time, so that each key you type is not a write.
	writeFactsSoon(): void;
	cancelFactsWrite(): void;
	writeStoreSoon(store: string): void;
	cancelTripStoreWrite(): void;
	addStockTo(path: string, stock: Stock): Promise<void>;
	setStaple(path: string, label: StapleLabel): Promise<void>;
};

function changeReceipt(
	host: ShopActionsHost,
	change: (lines: ReceiptLine[]) => ReceiptLine[]
) {
	return host.inTurn(async () => {
		const file = host.vault.activePath ? host.fileAt(host.vault.activePath) : null;
		if (!file) return;
		const text = await host.app.vault.read(file);
		const next = withLines(text, change(linesIn(text)));
		if (next !== text) await host.app.vault.modify(file, next);
	});
}

async function makeReceipt(host: ShopActionsHost, lines: ReceiptLine[]) {
	const isTaken = (path: string) => host.app.vault.getAbstractFileByPath(path) !== null;
	const path = receiptPath(host.where.shopping, host.today, isTaken);
	await host.makeFolderOf(path);
	host.vault.activePath = path;
	await host.app.vault.create(path, newReceipt(host.today, host.tripStore.trim(), lines));
}

async function buy(
	host: ShopActionsHost,
	change: ChangeFood,
	{ item, facts }: GivenLine
): Promise<string | null> {
	if (!facts.intoPantry) return item.link;

	const own = !isPantryItem(item, host.where.pantry);
	const path = own ? foodPath(host, item.name) : item.key;
	// The line can only put away an amount that the vault permits, so each part has a text here.
	const amount = entriesOf(facts.amount) ?? facts.amount;
	await makeFoodNote(host, path);
	await change(path, (rows) => [...rows, ...stocksOf({ ...facts, amount })]);

	const file = host.fileAt(path);
	if (file) {
		await host.app.fileManager.processFrontMatter(file, (properties) => {
			properties.bought = host.today;
		});
	}
	return own ? path.replace(/\.md$/, '') : item.link;
}

// The facts wait by the key of their line: the item and the number of its row.
export function flushReceiptFacts(host: ShopActionsHost) {
	const pending = new Map(host.mutable.pendingFacts);
	host.mutable.pendingFacts.clear();
	if (!pending.size) return Promise.resolve();
	return changeReceipt(host, (lines) => {
		const next = [...lines];
		for (const [key, facts] of pending) {
			const index = rowOfLine(next, host, key);
			if (index !== undefined && !next[index].done) next[index] = { ...next[index], facts };
		}
		return next;
	});
}

// The number in the table of the row of a line, or undefined.
function rowOfLine(lines: ReceiptLine[], host: ShopActionsHost, key: string): number | undefined {
	const { item, at } = partsOfLineKey(key);
	const trip = host.trip.find((one) => one.key === item);
	return trip ? rowsOf(lines, trip, host.pathOf)[at] : undefined;
}

// With a brand, the task keeps the brand that you took, as the cell of a receipt has it.
async function putInCart(host: ShopActionsHost, key: string, brand?: string) {
	const row = host.calculated.missing.find((row) => row.key === key);
	const task = host.trip.find((item) => item.key === key) ?? (row && taskOf(row.key));
	if (task) await host.writeTrip((text) => putInCartNote(text, task, brand));
}

async function takeOutOfCart(host: ShopActionsHost, key: string) {
	const item = host.trip.find((item) => item.key === key);
	if (!item) return;
	const onList = host.calculated.missing.some((row) => row.key === key);
	await host.writeTrip((text) => (onList ? removeTasks(text, [item]) : unmark(text, item)));
	await changeReceipt(host, (lines) =>
		lines.filter((line) => line.done || !isLineOf(line, item, host.pathOf))
	);
}

async function addToCart(host: ShopActionsHost, path: string) {
	await host.writeTrip((text) => putInCartNote(text, taskOf(path)));
}

async function addNewToCart(host: ShopActionsHost, name: string) {
	await addToCart(host, notePathIn(host.where.items, name));
}

async function addExtra(host: ShopActionsHost, path: string) {
	if (host.trip.some((item) => item.key === path)) return;
	await host.writeTrip((text) => addExtraLine(text, taskOf(path)));
}

async function addNewItem(host: ShopActionsHost, name: string) {
	await addExtra(host, notePathIn(host.where.items, name));
}

// You looked, and the food is there. The question is over for this trip. A food item with no row gets
// one, because the pantry was wrong. You do not weigh the salt, so the row has a word and no number.
const SOME = 'some';

async function haveIt(host: ShopActionsHost, path: string) {
	const food = host.foods.find((one) => one.path === path);
	if (food && isOut(food.item)) await host.addStockTo(path, makeStock(host.newPlace, SOME, ''));
	host.setSkipped([...host.skipped, path]);
	await host.save();
}

async function removeExtra(host: ShopActionsHost, key: string) {
	const item = host.trip.find((item) => item.key === key);
	if (item) await host.writeTrip((text) => removeTasks(text, [item]));
}

export async function saveTripStore(host: ShopActionsHost, store: string) {
	return host.inTurn(async () => {
		if (!host.fileAt(host.openNote)) {
			await host.makeFolderOf(host.openNote);
			await host.app.vault.create(host.openNote, '');
		}
		const file = host.fileAt(host.openNote);
		if (!file) return;
		await host.app.fileManager.processFrontMatter(file, (properties) => {
			if (store) properties.store = store;
			else delete properties.store;
		});
	});
}

function changeFacts(host: ShopActionsHost, key: string, facts: Facts) {
	host.mutable.pendingFacts.set(key, facts);
	host.writeFactsSoon();
}

function startPutAway(host: ShopActionsHost) {
	return host.inTurn(async () => {
		const open = host.fileAt(host.openNote);
		const tasks = open ? readTrip(await host.app.vault.read(open)) : [];
		const file = host.vault.activePath ? host.fileAt(host.vault.activePath) : null;
		const text = file ? await host.app.vault.read(file) : '';

		// One row for each package that the stage proposes.
		const proposed = new Map(host.toPutAway.map((item) => [item.key, item.lines]));
		const linesOfItem = (item: TripItem): ReceiptLine[] => {
			const starts = proposed.get(item.key)?.map(({ start }) => start) ?? [
				fallbackPutAwayFacts(item, host.where.pantry, host.newPlace)
			];
			return starts.map((facts) => ({ link: item.link, name: item.name, facts, done: false }));
		};
		const lines = startLines(linesIn(text), itemsOf(tasks, host.pathOf), linesOfItem, host.pathOf);
		if (!lines) return;
		if (!file) await makeReceipt(host, lines);
		else await host.app.vault.modify(file, withLines(text, lines));
	});
}

type GivenLine = { item: TripItem; at: number; facts: Facts };
type DoneLine = { item: TripItem; at: number; line: ReceiptLine };

// `given` has the facts of each line that goes into the pantry, by the key of its line.
async function putAway(host: ShopActionsHost, given: Map<string, Facts>) {
	const lines = givenLines(host, given);
	if (host.mutable.puttingAway || !lines.length) return false;
	const isLast = isAllPutAway(host.toPutAway, given);
	host.mutable.puttingAway = true;
	try {
		await flushReceiptFacts(host);
		const done = await buyEach(host, lines);
		const notice = putAwayNotice(namesInPantry(done));
		if (notice) host.notify(notice);
		if (isLast) await completeTrip(host);
		return isLast;
	} finally {
		host.mutable.puttingAway = false;
	}
}

function givenLines(host: ShopActionsHost, given: Map<string, Facts>): GivenLine[] {
	return [...given].flatMap(([key, facts]) => {
		const { item: itemKey, at } = partsOfLineKey(key);
		const item = host.trip.find((one) => one.inCart && one.key === itemKey);
		return item ? [{ item, at, facts }] : [];
	});
}

// One after the other, so that two lines of one food do not write its note at the same time. Each
// line is done in the receipt before the next one starts. So when a line fails, the lines before it
// are done, and "Put away" again adds only the food that is not in the pantry.
async function buyEach(host: ShopActionsHost, lines: GivenLine[]): Promise<DoneLine[]> {
	const done: DoneLine[] = [];
	for (const given of lines) {
		const one = await allOrNone(host, async (change) => {
			const link = await buy(host, change, given);
			const { item, at, facts } = given;
			const bought = { item, at, line: { link, name: item.name, facts, done: true } };
			await markDone(host, bought);
			return bought;
		});
		done.push(one);
	}
	return done;
}

function markDone(host: ShopActionsHost, { item, at, line }: DoneLine) {
	return changeReceipt(host, (rows) => {
		const index = rowsOf(rows, item, host.pathOf)[at];
		if (index === undefined) return [...rows, line];
		return rows.map((row, other) => (other === index ? line : row));
	});
}

const namesInPantry = (done: DoneLine[]) => [
	...new Set(done.filter(({ line }) => line.facts.intoPantry).map(({ item }) => item.name))
];

// "+ package": a copy of the open line, as a new row after the rows of its item.
async function addPackageLine(host: ShopActionsHost, key: string, facts: Facts) {
	await flushReceiptFacts(host);
	const item = host.trip.find((one) => one.key === partsOfLineKey(key).item);
	if (!item) return;
	await changeReceipt(host, (lines) => {
		const last = rowsOf(lines, item, host.pathOf).at(-1);
		const copy = { link: item.link, name: item.name, facts, done: false };
		if (last === undefined) return [...lines, copy];
		return [...lines.slice(0, last + 1), copy, ...lines.slice(last + 1)];
	});
}

// "Not bought" takes one line out. The task stays in the cart while its item has a line, or a
// package in the pantry. The last line of an item takes the item out of the cart.
async function notBought(host: ShopActionsHost, key: string) {
	const { item: itemKey, at } = partsOfLineKey(key);
	const item = host.trip.find((one) => one.key === itemKey);
	const cartItem = host.toPutAway.find((one) => one.key === itemKey);
	const ends = isLastNotBought(host.toPutAway, key, host.hasPutAway);
	const others = item ? hasOtherLines(host.activeLines, item, host.pathOf) : false;

	await flushReceiptFacts(host);
	if (item && cartItem && others) {
		await changeReceipt(host, (lines) => {
			const index = rowsOf(lines, item, host.pathOf)[at];
			return lines.filter((line, other) => other !== index || line.done);
		});
	} else {
		await takeOutOfCart(host, itemKey);
	}
	if (ends) await completeTrip(host);
	return ends;
}

async function completeTrip(host: ShopActionsHost) {
	host.cancelTripStoreWrite();
	const store = host.tripStore.trim();
	await host.inTurn(async () => {
		const receipt = host.vault.activePath ? host.fileAt(host.vault.activePath) : null;
		const open = host.fileAt(host.openNote);
		const openText = open ? await host.app.vault.read(open) : '';
		if (receipt) {
			const ownText = ownTextOf(readProperties(openText).body);
			await host.app.vault.process(receipt, (text) =>
				completeReceipt(
					text,
					linesIn(text).filter((line) => line.done),
					ownText
				)
			);
			await host.app.fileManager.processFrontMatter(receipt, (properties) => {
				properties.status = 'complete';
				if (store) properties.store = store;
				else delete properties.store;
			});
		}
		if (open) await host.app.vault.modify(open, leftOf(openText));
		host.vault.activePath = null;
	});
	await host.onTripComplete();
}

// What the Shop part can do. Each write tells you in a notice when it fails.
export function shopActions(host: ShopActionsHost) {
	const changed = 'The cart did not change';
	const listChanged = 'The shopping list did not change';
	const receiptChanged = 'The receipt did not change';
	const skipped = async (paths: string[]) => {
		host.setSkipped(paths);
		await host.save();
	};
	return {
		putInCart: (key: string, brand?: string) => tried(changed, () => putInCart(host, key, brand)),
		takeOutOfCart: (key: string) => tried(changed, () => takeOutOfCart(host, key)),
		addToCart: (path: string) => tried(changed, () => addToCart(host, path)),
		addNewToCart: (name: string) => tried(changed, () => addNewToCart(host, name)),
		addExtra: (path: string) => tried(listChanged, () => addExtra(host, path)),
		addNewItem: (name: string) => tried(listChanged, () => addNewItem(host, name)),
		removeExtra: (key: string) => tried(listChanged, () => removeExtra(host, key)),
		setTripStore: (store: string) => {
			host.setTripStoreValue(store.trim());
			host.writeStoreSoon(store.trim());
		},
		skip: (path: string) => skipped([...host.skipped, path]),
		unskip: (path: string) => skipped(host.skipped.filter((other) => other !== path)),
		haveIt: (path: string) => tried('The pantry did not change', () => haveIt(host, path)),
		neverAsk: (path: string) =>
			tried('The staple did not change', () => host.setStaple(path, 'never')),
		startPutAway: () => tried(receiptChanged, () => startPutAway(host)),
		changeFacts: (key: string, facts: Facts) => changeFacts(host, key, facts),
		putAway: (given: Map<string, Facts>) => {
			host.cancelFactsWrite();
			return triedFor('The food is not in the pantry', () => putAway(host, given), false);
		},
		notBought: (key: string) => {
			host.cancelFactsWrite();
			return triedFor(receiptChanged, () => notBought(host, key), false);
		},
		addPackageLine: (key: string, facts: Facts) => {
			host.cancelFactsWrite();
			return tried(receiptChanged, () => addPackageLine(host, key, facts));
		}
	};
}
