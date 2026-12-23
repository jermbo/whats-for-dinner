import type { TFile } from 'obsidian';
import { nameKey } from '../match/names';
import type { FoodNote } from '../note';
import { notePathIn } from '../note-path';
import { readStocks } from '../pantry/food-item';
import type { StapleLabel } from '../pantry/staple';
import type { Stock } from '../pantry/types';
import { addPackages, replaceStocks, showStocks } from '../pantry/write';
import type { KitchenWhere } from './note-kind';
import { tried } from './tried';

export type PantryActionsHost = {
	foods: FoodNote[];
	where: KitchenWhere;
	fileAt(path: string): TFile | null;
	makeFolderOf(path: string): Promise<void>;
	processFile(path: string, change: (text: string) => string): Promise<void>;
	processFrontMatter(path: string, change: (properties: Record<string, unknown>) => void): Promise<void>;
	createFile(path: string, text: string): Promise<TFile>;
};

export type FoodPathHost = Pick<PantryActionsHost, 'foods' | 'where'>;

export function foodPath(host: FoodPathHost, name: string) {
	const key = nameKey(name);
	const food = host.foods.find(({ item }) => nameKey(item.name) === key);
	return food?.path ?? notePathIn(host.where.pantry, name);
}

// A package goes into its own row.
export async function addStockTo(host: PantryActionsHost, path: string, stock: Stock) {
	await addStocksTo(host, path, [stock]);
}

// Each package gets its own row, and the note changes one time.
async function addStocksTo(host: PantryActionsHost, path: string, stocks: Stock[]) {
	if (host.fileAt(path)) {
		await host.processFile(path, (text) => addPackages(text, stocks));
		return;
	}
	await host.makeFolderOf(path);
	await host.createFile(path, `${showStocks(stocks)}\n`);
}

export async function setStocks(host: PantryActionsHost, path: string, stocks: Stock[]) {
	if (!host.fileAt(path)) return;
	await host.processFile(path, (text) => replaceStocks(text, stocks));
}

// The new rows come from the rows of the text, so a second tap that comes before the screen
// reads the note again does not lose the first one.
async function changeStocks(
	host: PantryActionsHost,
	path: string,
	change: (stocks: Stock[]) => Stock[]
) {
	if (!host.fileAt(path)) return;
	await host.processFile(path, (text) => replaceStocks(text, change(readStocks(text))));
}

export async function addStockByName(host: PantryActionsHost, name: string, stock: Stock) {
	await addStockTo(host, foodPath(host, name), stock);
}

// A food item to check shows first in the audit. A change of its packages, or "Right", removes it.
export async function setCheck(host: PantryActionsHost, path: string, check: boolean) {
	if (!host.fileAt(path)) return;
	await host.processFrontMatter(path, (properties) => {
		if (check) properties.check = true;
		else delete properties.check;
	});
}

// The size of the next package. An empty text takes the property out, and the newest package
// gives the size again.
async function setSize(host: PantryActionsHost, path: string, size: string) {
	if (!host.fileAt(path)) return;
	await host.processFrontMatter(path, (properties) => {
		if (size.trim()) properties.size = size.trim();
		else delete properties.size;
	});
}

export async function setStaple(host: PantryActionsHost, path: string, label: StapleLabel) {
	if (!host.fileAt(path)) return;
	await host.processFrontMatter(path, (properties) => {
		if (label === 'never') {
			delete properties.staple;
			properties.suggest = 'never';
			return;
		}
		delete properties.suggest;
		if (label) properties.staple = label;
		else delete properties.staple;
	});
}

// A property with a list of texts, with one more text. You can type the property as one text.
function withText(value: unknown, text: string): string[] {
	const list = (Array.isArray(value) ? value : [value]).filter((one) => typeof one === 'string' && one);
	return list.includes(text) ? list : [...list, text];
}

// "Kosher salt" is a different name of Salt from now on, in each recipe.
async function addOtherName(host: PantryActionsHost, path: string, name: string) {
	await host.processFrontMatter(path, (properties) => {
		properties.aliases = withText(properties.aliases, name);
	});
}

// Coconut milk is not milk. The answer is in the note of the new food, so a food with no note gets
// a stub, as intake makes one.
async function setDifferent(host: PantryActionsHost, path: string, staple: string) {
	if (!host.fileAt(path)) {
		await host.makeFolderOf(path);
		await host.createFile(path, '');
	}
	await host.processFrontMatter(path, (properties) => {
		properties['different-from'] = withText(properties['different-from'], staple);
	});
}

// What a screen can do with the pantry. Each action tells you in a notice when its write fails.
export function pantryActions(host: PantryActionsHost) {
	return {
		changeStocks: (path: string, change: (stocks: Stock[]) => Stock[]) =>
			tried('The pantry did not change', () => changeStocks(host, path, change)),
		addStock: (name: string, stock: Stock) =>
			tried('The food is not in the pantry', () => addStockByName(host, name, stock)),
		addStocks: (name: string, stocks: Stock[]) =>
			tried('The food is not in the pantry', () => addStocksTo(host, foodPath(host, name), stocks)),
		setCheck: (path: string, check: boolean) =>
			tried('The check did not change', () => setCheck(host, path, check)),
		setSize: (path: string, size: string) =>
			tried('The size did not change', () => setSize(host, path, size)),
		addOtherName: (path: string, name: string) =>
			tried('The food did not change', () => addOtherName(host, path, name)),
		setDifferent: (path: string, staple: string) =>
			tried('The food did not change', () => setDifferent(host, path, staple)),
		setStaple: (path: string, label: StapleLabel) =>
			tried('The staple did not change', () => setStaple(host, path, label))
	};
}
