// Fresh food: the packages of the pantry with a use-by date that is near. A recipe can use up all the
// ground beef, and only a splash of the milk, so each use has its amount and its share. Food past its
// date is old food: the plugin asks about it, and does not plan a meal for it.

import { pickFood } from '../cook/pick-food';
import { daysBetween } from '../dates';
import type { IngredientMatch } from '../match/match';
import type { FoodNote } from '../note';
import { withFood } from '../pantry/empty-row';
import { isPast, pastPackages } from '../pantry/past-date';
import { available, firstUseBy, givenBy, totalOf } from '../pantry/total';
import type { Stock } from '../pantry/types';
import { compares, measure, showMeasure, type Measure } from '../units';
import type { RecipeEntry } from './types';

export type FreshFood = {
	food: FoodNote;
	// Its fresh packages: rows of the food item, and not copies.
	packages: Stock[];
	// The first use-by date of these packages.
	useBy: string;
	// What the fresh packages have. Null: no package has a number, such as "some".
	amount: Measure | null;
};

// Food past its date: what the old packages have, and the first date of them.
export type OldFood = { food: FoodNote; amount: string; useBy: string };

export type FreshUse = {
	path: string;
	name: string;
	// Null: the plugin cannot count the use, such as 2 slices of a bread of 680 g.
	amount: Measure | null;
	// The part of the fresh food that this uses, from 0 to 1.
	share: number;
};

// A recipe that uses less than this of each fresh food does not save it: 120 ml of a full jug of
// milk is not a reason to cook.
const GOOD_PART = 0.25;

// Food with a use-by date in `soonDays` days, or less, is fresh food. The freezer pack of the beef
// has a later date, so it does not count.
export function freshFoods(foods: FoodNote[], today: string, soonDays: number): FreshFood[] {
	return foods
		.flatMap((food): FreshFood[] => {
			const packages = withFood(food.item.stocks).filter(
				(stock) =>
					stock.useBy && !isPast(stock, today) && daysBetween(today, stock.useBy) <= soonDays
			);
			const useBy = firstUseBy(packages);
			if (!useBy) return [];
			const kind = packages.flatMap(({ amount }) => (amount ? [measure(amount).kind] : []))[0];
			const amount = kind === undefined ? null : { kind, value: available(packages, kind) };
			return [{ food, packages, useBy, amount }];
		})
		.sort(
			(a, b) =>
				a.useBy.localeCompare(b.useBy) || a.food.item.name.localeCompare(b.food.item.name)
		);
}

// The last date first: food that is one day old can be good, and you decide about it soon.
export function oldFoods(foods: FoodNote[], today: string): OldFood[] {
	return foods
		.flatMap((food): OldFood[] => {
			const packages = pastPackages(food.item.stocks, today);
			const useBy = firstUseBy(packages);
			return useBy ? [{ food, amount: totalOf(packages), useBy }] : [];
		})
		.sort(
			(a, b) =>
				b.useBy.localeCompare(a.useBy) || a.food.item.name.localeCompare(b.food.item.name)
		);
}

// What the fresh packages give of an amount. The end of a meal takes the open package first, so an
// open jug with a later date can give the milk, and then the fresh jug gives nothing.
function givenFresh({ food, packages }: FreshFood, need: Measure): number {
	return givenBy(food.item.stocks, need)
		.filter(({ stock }) => packages.includes(stock))
		.reduce((sum, { taken }) => sum + taken, 0);
}

// What the ingredients use of each fresh food, with the largest share first. The ingredients can be
// of one recipe, or of each dish of the week.
export function usesOf(ingredients: IngredientMatch[], fresh: FreshFood[]): FreshUse[] {
	const needs = new Map<string, (Measure | null)[]>();
	for (const one of ingredients) {
		// "Pasta" can be two food items, and Cook Mode takes the one with the first date.
		const food = one.isMade ? null : (pickFood(one) ?? one.food);
		if (food) needs.set(food.path, [...(needs.get(food.path) ?? []), one.need]);
	}

	return fresh
		.flatMap((one): FreshUse[] => {
			const { food, amount: has } = one;
			const wanted = needs.get(food.path);
			if (!wanted) return [];
			const counted = wanted.flatMap((need) =>
				need && has && compares(need.kind, has.kind) ? [need.value] : []
			);
			const facts = { path: food.path, name: food.item.name };
			if (!has || !counted.length) return [{ ...facts, amount: null, share: 0 }];
			const need = { kind: has.kind, value: counted.reduce((sum, part) => sum + part, 0) };
			const value = givenFresh(one, need);
			if (!value) return [];
			return [{ ...facts, amount: { kind: has.kind, value }, share: value / has.value }];
		})
		.sort((a, b) => b.share - a.share);
}

export const isGoodPart = (use: { share: number }) => use.share >= GOOD_PART;

export const savesFood = (entry: RecipeEntry) => entry.fresh.some(isGoodPart);

export const savedShare = (entry: RecipeEntry) =>
	entry.fresh.reduce((sum, use) => sum + use.share, 0);

// Two amounts in one unit, so that you compare them: "450 of 454 g", and "0.5 of 3.8 l".
function showBoth(used: Measure, has: Measure): string {
	if (has.kind !== 'mass' && has.kind !== 'volume') {
		return `${Number(used.value.toFixed(2))} of ${showMeasure(has)}`;
	}
	const [small, large] = has.kind === 'mass' ? ['g', 'kg'] : ['ml', 'l'];
	if (has.value < 1000) return `${Math.round(used.value)} of ${Math.round(has.value)} ${small}`;
	const inLarge = (value: number) => Math.round(value / 100) / 10;
	return `${inLarge(used.value)} of ${inLarge(has.value)} ${large}`;
}

// "946 ml", and "4.7 l". A count keeps its number, such as half a lemon.
function showWhole(has: Measure): string {
	if (has.kind !== 'mass' && has.kind !== 'volume') return showMeasure(has);
	const step = has.value < 1000 ? 1 : 100;
	return showMeasure({ ...has, value: Math.round(has.value / step) * step });
}

// What the week uses of a fresh food, as the board shows it.
export function showUse({ amount: has }: FreshFood, use: FreshUse | undefined): string {
	if (!has) return use ? 'In the week' : '';
	if (!use) return showWhole(has);
	if (!use.amount) return `Some of ${showWhole(has)}`;
	return use.share === 1 ? `All ${showWhole(has)}` : showBoth(use.amount, has);
}
