import { showName } from '../match/names';
import type { NewSide, PlannedMeal } from '../plan/plan-note';
import {
	addMeal,
	addSide,
	changeMeal,
	flagMeal,
	removeMeal,
	removeSide,
	setFood
} from '../plan/plan-note';
import type { Meal } from '../plan/types';
import type { RecipeEntry } from '../recipes/types';
import { tried } from './tried';

export type PlanActionsHost = {
	plan: PlannedMeal[];
	meals: Meal[];
	recipes: RecipeEntry[];
	today: string;
	notify(text: string): void;
	writePlan(change: (text: string) => string): Promise<void>;
	// The cook session of a meal ends when the meal leaves the plan.
	forgetMealSession(path: string): void;
};

export function isPlanned(host: PlanActionsHost, path: string) {
	return host.plan.some((meal) => meal.path === path && !meal.cooked);
}

function isTonight(host: PlanActionsHost, meal: Pick<PlannedMeal, 'cooked' | 'day'>) {
	return !meal.cooked && meal.day === host.today;
}

function titleOf(host: PlanActionsHost, path: string) {
	const entry = host.recipes.find((recipe) => recipe.path === path);
	return showName(entry?.recipe.title ?? path.replace(/\.md$/, ''));
}

// A few meals are one write, so that the bars of the fresh food fill together.
async function addToPlan(host: PlanActionsHost, paths: string[]) {
	await host.writePlan((text) =>
		paths.reduce((plan, path) => addMeal(plan, path, titleOf(host, path)), text)
	);
}

// The flag for tonight is the date of today. A meal with no date is an option again.
async function setTonight(host: PlanActionsHost, path: string, on: boolean) {
	await host.writePlan((text) =>
		on ? flagMeal(text, path, host.today) : changeMeal(text, path, { day: null })
	);
}

async function setPrepDone(host: PlanActionsHost, path: string, prepDone: boolean) {
	await host.writePlan((text) => changeMeal(text, path, { prepDone }));
}

async function removeFromPlan(host: PlanActionsHost, paths: string[]) {
	await host.writePlan((text) => paths.reduce((plan, path) => removeMeal(plan, path), text));
	for (const path of paths) host.forgetMealSession(path);
}

async function addSideTo(host: PlanActionsHost, path: string, side: NewSide) {
	await host.writePlan((text) => addSide(text, path, side));
}

async function removeSideOf(host: PlanActionsHost, path: string, index: number) {
	await host.writePlan((text) => removeSide(text, path, index));
}

// Food that a different recipe makes: you buy it, or you make it.
async function setBuy(
	host: PlanActionsHost,
	path: string,
	food: { path: string; name: string },
	buy: boolean
) {
	const { path: recipe, name } = food;
	await host.writePlan((text) => setFood(text, path, { path: recipe, name, buy, done: [] }));
}

// A cooked meal leaves the plan with its sides. Its record is in the recipe note.
export async function markCooked(host: PlanActionsHost, path: string) {
	await host.writePlan((text) => removeMeal(text, path));
}

// What a screen can do with the plan. Each write tells you in a notice when it fails.
export function planActions(host: PlanActionsHost) {
	return {
		isPlanned: (path: string) => isPlanned(host, path),
		isTonight: (meal: Pick<PlannedMeal, 'cooked' | 'day'>) => isTonight(host, meal),
		addToPlan: (...paths: string[]) =>
			tried('The plan did not change', () => addToPlan(host, paths)),
		setTonight: (path: string, on: boolean) =>
			tried('The plan did not change', () => setTonight(host, path, on)),
		setPrepDone: (path: string, prepDone: boolean) =>
			tried('The plan did not change', () => setPrepDone(host, path, prepDone)),
		removeFromPlan: (...paths: string[]) =>
			tried('The plan did not change', () => removeFromPlan(host, paths)),
		setBuy: (path: string, food: { path: string; name: string }, buy: boolean) =>
			tried('The plan did not change', () => setBuy(host, path, food, buy)),
		addSide: (path: string, side: NewSide) =>
			tried('The plan did not change', () => addSideTo(host, path, side)),
		removeSide: (path: string, index: number) =>
			tried('The plan did not change', () => removeSideOf(host, path, index))
	};
}
