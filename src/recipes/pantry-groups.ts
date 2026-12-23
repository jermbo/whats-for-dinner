// The groups of the sequence "Best for the pantry". The title of a group tells what you can do with
// its recipes, so that a row needs only its name and one fact.

import { toGetFirst } from './to-get';
import { savedShare, savesFood } from './fresh-food';
import type { RecipeEntry } from './types';

export type RecipeGroup = { title: string; entries: RecipeEntry[] };

// Tacos can save the beef and need three things from the store. A recipe that needs more is a shop
// of its own, so fresh food does not bring it to the top.
const FEW_FOR_FRESH = 3;
const FEW = 2;

export const lacking = (entry: RecipeEntry) =>
	toGetFirst(entry.match.ingredients).filter(({ status }) => status !== 'unknown');

export const needsFew = (entry: RecipeEntry) => lacking(entry).length <= FEW_FOR_FRESH;

const isWorthIt = (entry: RecipeEntry) => savesFood(entry) && needsFew(entry);

export function pantryGroups(entries: RecipeEntry[]): RecipeGroup[] {
	const fresh = entries
		.filter(isWorthIt)
		.sort((a, b) => savedShare(b) - savedShare(a) || lacking(a).length - lacking(b).length);
	const others = entries.filter((entry) => !isWorthIt(entry));
	const between = (from: number, to: number) =>
		others.filter((entry) => lacking(entry).length >= from && lacking(entry).length <= to);

	return [
		{ title: 'Uses the most fresh food', entries: fresh },
		{ title: 'Cook now', entries: between(0, 0) },
		{ title: 'Get 1 or 2 things', entries: between(1, FEW) },
		{ title: 'Needs a real shop', entries: between(FEW + 1, Infinity) }
	].filter((group) => group.entries.length);
}
