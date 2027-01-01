// The one line below the name of a recipe in the list: the fresh food that it uses, and what you
// must get or check.

import type { IngredientMatch } from '../match/match';
import { foodNameOf, showName } from '../match/names';
import { showMeasure } from '../units';
import { isGoodPart } from './fresh-food';
import { lacking } from './pantry-groups';
import type { RecipeEntry } from './types';

// More names than this make a line that you must read. A number tells enough.
const MOST_NAMES = 2;

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const namesOf = (matches: IngredientMatch[]) =>
	matches.map(({ ingredient }) => lowerFirst(showName(foodNameOf(ingredient.name)))).join(', ');

// "Ground beef 450 g". A food that the recipe uses only a little of is not a reason to cook it.
export function freshFact(entry: RecipeEntry): string {
	const uses = entry.fresh
		.filter(isGoodPart)
		.map(({ name, amount }) => `${lowerFirst(name)}${amount ? ` ${showMeasure(amount)}` : ''}`);
	return uses.length ? `Uses ${uses.join(', ')}` : '';
}

// "Get parmesan · low on tortillas", "Get 3 things", or "Check salt".
export function getFact(entry: RecipeEntry): string {
	if (!entry.match.ingredients.length) return 'No ingredients';
	const needs = lacking(entry);
	if (needs.length > MOST_NAMES) return `Get ${needs.length} things`;
	if (needs.length) {
		const toMake = needs.filter(({ maker }) => maker);
		const toBuy = needs.filter(({ maker, status }) => !maker && status === 'missing');
		const low = needs.filter(({ maker, status }) => !maker && status === 'short');
		return upperFirst(
			[
				toBuy.length ? `get ${namesOf(toBuy)}` : '',
				toMake.length ? `make ${namesOf(toMake)}` : '',
				low.length ? `low on ${namesOf(low)}` : ''
			]
				.filter(Boolean)
				.join(' · ')
		);
	}
	const toCheck = entry.match.ingredients.filter(({ status }) => status === 'unknown');
	if (!toCheck.length) return '';
	return toCheck.length > MOST_NAMES
		? `Check ${toCheck.length} things`
		: `Check ${namesOf(toCheck)}`;
}
