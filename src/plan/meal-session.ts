// The cook session of a meal: which dishes you opened, where each one is, its timers, and the food
// that each finished dish took. It is saved on the device, as the session of Cook day.

import { isFoodChange, type FoodChange } from '../cook/food-change';
import { isCook, isList, isRecord, type SavedCook } from '../cook/saved-cook';
import type { MealDish } from './dishes';
import type { PlannedFood } from './plan-note';
import type { Meal } from './types';

export type MealSession = {
	v: 1;
	savedAt: number;
	// "meal", "finish", or the key of a dish.
	view: string;
	// The keys of the open dishes, in the sequence in which you opened them.
	order: string[];
	cooks: Record<string, SavedCook>;
	// The dishes that you marked, or whose mark you took off. A recipe that is not in the plan has no
	// other place for it.
	marks: Record<string, boolean>;
	taken: Record<string, FoodChange[]>;
};

// A meal of an earlier day is over, also when nobody tapped "Finish".
const LONGEST_MS = 36 * 60 * 60 * 1000;

const values = (value: unknown, is: (one: unknown) => boolean) =>
	isRecord(value) && Object.values(value).every(is);

// Null: there is no session, it is too old, or the text does not fit. The data of the prototype has
// no migration.
export function readMealSession(text: unknown, now: number): MealSession | null {
	if (typeof text !== 'string') return null;
	try {
		const value: unknown = JSON.parse(text);
		if (!isRecord(value) || value.v !== 1 || typeof value.savedAt !== 'number') return null;
		if (typeof value.view !== 'string' || !isList(value.order, (one) => typeof one === 'string')) return null;
		if (!values(value.cooks, isCook) || !values(value.marks, (one) => typeof one === 'boolean')) return null;
		if (!values(value.taken, (one) => isList(one, isFoodChange))) return null;
		return now - value.savedAt < LONGEST_MS ? (value as MealSession) : null;
	} catch {
		return null;
	}
}

// The meal with the marks of the session. The stock that you made is in the pantry now, so only its
// mark tells that it is a dish of this meal.
export function withMarks(meal: Meal, marks: Record<string, boolean>): Meal {
	const paths = Object.entries(marks).flatMap(([key, done]) => {
		const [role, path] = key.split('#');
		return done && role === 'food' ? [path] : [];
	});
	const missing = [...new Set(paths)].filter((path) => !meal.foods.some((food) => food.path === path));
	const foods = missing.map((path): PlannedFood => ({ path, name: path, buy: false, done: [''] }));
	return { ...meal, foods: [...meal.foods, ...foods] };
}

export const isMarked = (dish: MealDish, marks: Record<string, boolean>) => marks[dish.key] ?? dish.done;
