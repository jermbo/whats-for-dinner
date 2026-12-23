import { addRecord } from '../cook/record';
import type { FoodChange } from '../cook/food-change';
import { putBack } from '../cook/food-change';
import type { Counted } from '../cook/out-of-pantry';
import { foodNameOf, showName } from '../match/names';
import { makeStock, readStocks } from '../pantry/food-item';
import { takeOut } from '../pantry/total';
import type { Stock } from '../pantry/types';
import { addPackages, replaceStocks } from '../pantry/write';
import type { MealDish } from '../plan/dishes';
import { markDish, removeMeal, type NewSide } from '../plan/plan-note';
import type { Meal } from '../plan/types';
import type { CookActionsHost } from './cook-actions';
import { foodPath, setCheck } from './pantry-actions';
import { savePhoto } from './photo-actions';
import { isPlanned } from './plan-actions';
import { tried, triedFor } from './tried';

export type MealActionsHost = CookActionsHost & { newPlace: string };

export type DishResult = {
	used: Counted[];
	// The food items that the dish could not take food from, by the path of the note.
	check: string[];
	// How much of the food you made, such as "8 cups". Null: the dish does not make food.
	made: string | null;
};

export type MealResult = {
	// The recipes that you cooked, by the path of the note, with the stars.
	ratings: Map<string, number | null>;
	note: string;
	photo: Blob | null;
	// The food that goes back into the pantry.
	back: FoodChange[];
	// The sides that were on the table.
	sides: NewSide[];
};

// The new rows come from the text of the note, so two dishes that use one food do not mix.
async function changeFood(
	host: MealActionsHost,
	path: string,
	change: (stocks: Stock[]) => Stock[]
): Promise<Pick<FoodChange, 'before' | 'after'>> {
	let rows: Pick<FoodChange, 'before' | 'after'> = { before: [], after: [] };
	await host.processFile(path, (text) => {
		const before = readStocks(text);
		rows = { before, after: change(before) };
		return replaceStocks(text, rows.after);
	});
	return rows;
}

// The food that you made goes into the pantry, and the dish that needs it takes its part later.
async function addMade(host: MealActionsHost, dish: MealDish, amount: string): Promise<FoodChange[]> {
	if (!dish.makes || !amount.trim()) return [];
	const { ingredient, food } = dish.makes.need;
	const name = showName(foodNameOf(ingredient.name));
	const path = food?.path ?? foodPath(host, name);
	const stock = makeStock(food?.item.stocks[0]?.place ?? host.newPlace, amount, '');
	if (!host.fileAt(path)) {
		await host.makeFolderOf(path);
		await host.createFile(path, addPackages('', [stock]));
		return [{ path, name, need: null, before: [], after: [stock] }];
	}
	return [{ path, name, need: null, ...(await changeFood(host, path, (rows) => [...rows, stock])) }];
}

async function mark(host: MealActionsHost, meal: Meal, dish: MealDish, cooked: boolean) {
	if (isPlanned(host, meal.path)) {
		await host.writePlan((text) => markDish(text, meal.path, dish, cooked));
	}
}

// The food leaves the pantry now, and not at the end of the meal, so that the pantry is right when
// you never open the last page.
async function cookDish(host: MealActionsHost, meal: Meal, dish: MealDish, result: DishResult) {
	const changes: FoodChange[] = [];
	for (const { name, need, first } of result.used) {
		const rows = await changeFood(host, first.path, (stocks) => takeOut(stocks, need));
		changes.push({ path: first.path, name, need, ...rows });
	}
	for (const path of result.check) await setCheck(host, path, true);
	if (result.made !== null) changes.push(...(await addMade(host, dish, result.made)));
	await mark(host, meal, dish, true);
	return changes;
}

// The last change goes back first, because it started from the rows of the change before it.
async function giveBack(host: MealActionsHost, changes: FoodChange[]) {
	for (const change of [...changes].reverse()) {
		await changeFood(host, change.path, (stocks) => putBack(stocks, change));
	}
}

async function undoDish(host: MealActionsHost, meal: Meal, dish: MealDish, changes: FoodChange[]) {
	await giveBack(host, changes);
	await mark(host, meal, dish, false);
}

// Each recipe that you cooked gets its record. The note, the photo, and the sides go to the main
// dish, or to the first recipe when you did not cook the main dish.
async function finishMeal(host: MealActionsHost, meal: Meal, result: MealResult) {
	await giveBack(host, result.back);
	const { ratings, note, photo, sides } = result;
	const lead = ratings.has(meal.path) ? meal.path : [...ratings.keys()][0];

	for (const [path, rating] of ratings) {
		const file = host.fileAt(path);
		const entry = host.recipes.find((recipe) => recipe.path === path);
		if (!file || !entry) continue;
		const isLead = path === lead;
		const name = isLead && photo ? await savePhoto(host, photo, file.basename, { is: 'meal' }) : null;
		const record = {
			date: host.today,
			rating,
			note: isLead ? note : '',
			photo: name,
			sides: path === meal.path ? sides : []
		};
		const hasInstructions = entry.recipe.instructions !== null;
		await host.app.vault.process(file, (text) => addRecord(text, hasInstructions, record));
	}
	if (isPlanned(host, meal.path)) await host.writePlan((text) => removeMeal(text, meal.path));
}

// What the screen of a full meal can write. Each write tells you in a notice when it fails.
export function mealActions(host: MealActionsHost) {
	return {
		// The food that the dish took, or null when the write failed.
		cookDish: (meal: Meal, dish: MealDish, result: DishResult) =>
			triedFor<FoodChange[] | null>('The dish is not saved', () => cookDish(host, meal, dish, result), null),
		undoDish: (meal: Meal, dish: MealDish, changes: FoodChange[]) =>
			tried('The food did not go back', () => undoDish(host, meal, dish, changes)),
		finishMeal: (meal: Meal, result: MealResult) =>
			tried('The meal is not saved', () => finishMeal(host, meal, result))
	};
}
