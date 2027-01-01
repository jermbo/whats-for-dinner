// Changes of the pantry that are one part of a larger step, such as the end of a meal. A later part
// can fail, and then you try again. So the food of a failed step goes back first, and no food
// leaves the pantry, or goes into it, two times.

import { readStocks } from '../pantry/food-item';
import { putBack, type FoodChange } from '../cook/food-change';
import type { Stock } from '../pantry/types';
import { replaceStocks } from '../pantry/write';
import type { PantryActionsHost } from './pantry-actions';

export type FoodRows = Pick<FoodChange, 'path' | 'before' | 'after'>;
export type ChangeFood = (path: string, change: (rows: Stock[]) => Stock[]) => Promise<FoodRows>;

type FileHost = Pick<PantryActionsHost, 'processFile'>;

// The new rows come from the text of the note, so two dishes that use one food do not mix, and a
// screen that opened some time ago does not write old rows.
async function changeFood(host: FileHost, path: string, change: (rows: Stock[]) => Stock[]) {
	const rows: FoodRows = { path, before: [], after: [] };
	await host.processFile(path, (text) => {
		rows.before = readStocks(text);
		rows.after = change(rows.before);
		return replaceStocks(text, rows.after);
	});
	return rows;
}

// Runs a step that changes food with `change`. When the step fails, each of its changes goes back,
// the last one first.
export async function allOrNone<T>(host: FileHost, step: (change: ChangeFood) => Promise<T>): Promise<T> {
	const done: FoodRows[] = [];
	try {
		return await step(async (path, change) => {
			const rows = await changeFood(host, path, change);
			done.push(rows);
			return rows;
		});
	} catch (error) {
		for (const rows of done.reverse()) {
			await changeFood(host, rows.path, (now) => putBack(now, { ...rows, name: '', need: null }));
		}
		throw error;
	}
}

type NewNoteHost = Pick<PantryActionsHost, 'fileAt' | 'makeFolderOf' | 'createFile'>;

// A food item with no note gets an empty one, so that its first package is a change as each other.
export async function makeFoodNote(host: NewNoteHost, path: string) {
	if (host.fileAt(path)) return;
	await host.makeFolderOf(path);
	await host.createFile(path, '');
}
