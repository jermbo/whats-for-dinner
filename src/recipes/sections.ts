// The recipe sections of a note. A note from the web often has a few recipes: the turkey, the stock,
// and the gravy. A group of ingredients and a heading of the steps with the same name are one
// section, and each section is a dish of its own on the stove.

import { RECORD_HEADING, readSteps, sectionKey, stepParts } from '../cook/steps';
import { allIngredients, countInPantry, type IngredientMatch, type RecipeMatch } from '../match/match';
import { foodKey, foodNameOf, showName } from '../match/names';
import type { IngredientGroup, Recipe } from '../recipemd/types';
import type { RecipeEntry } from './types';

export type RecipeSection = {
	// Null: the note has only one recipe.
	name: string | null;
	// The recipe of the section only: its ingredients, its matches, and its steps.
	entry: RecipeEntry;
	// How many steps of the note come before this section. A step photo needs its place in the note.
	firstStep: number;
};

type Cut = { name: string; group: IngredientGroup | null; start: number };

const isRecord = (line: string) => new RegExp(`^#+ ${RECORD_HEADING}\\s*$`).test(line);

// Where each section starts in the instructions. The text before the first section heading is a
// section with the title of the recipe.
function cutsOf(recipe: Recipe, lines: string[]): Cut[] {
	const groupOf = new Map(recipe.groups.map((group) => [sectionKey(group.title), group]));
	const cuts: Cut[] = [];
	for (const { heading, blocks } of stepParts(lines, recipe.groups.map((group) => group.title))) {
		const group = heading ? (groupOf.get(sectionKey(heading.text)) ?? null) : null;
		const start = heading?.start ?? blocks[0].start;
		if (group) cuts.push({ name: showName(group.title), group, start });
		else if (!cuts.length) cuts.push({ name: showName(recipe.title), group: null, start });
	}
	return cuts;
}

// The recipes of the note. The first section also gets the ingredients that no section has.
function recipesIn(recipe: Recipe): { name: string; recipe: Recipe }[] {
	const lines = (recipe.instructions ?? '').split(/\r?\n/);
	const cuts = cutsOf(recipe, lines);
	const record = lines.findIndex(isRecord);
	const end = record === -1 ? lines.length : record;
	const used = new Set(cuts.map((cut) => cut.group));

	return cuts.map(({ name, group, start }, at) => {
		const isFirst = at === 0;
		const others = isFirst ? recipe.groups.filter((one) => !used.has(one)) : [];
		return {
			name,
			recipe: {
				...recipe,
				title: name,
				ingredients: [...(isFirst ? recipe.ingredients : []), ...(group?.ingredients ?? [])],
				groups: [...(group?.groups ?? []), ...others],
				instructions: lines.slice(isFirst ? 0 : start, cuts[at + 1]?.start ?? end).join('\n').trim()
			}
		};
	});
}

export function sectionsOf(entry: RecipeEntry): RecipeSection[] {
	const recipes = recipesIn(entry.recipe);
	if (recipes.length < 2) return [{ name: null, entry, firstStep: 0 }];

	const matchOf = new Map(entry.match.ingredients.map((match) => [match.ingredient, match]));
	let firstStep = 0;
	return recipes.map(({ name, recipe }) => {
		const ingredients = allIngredients(recipe).flatMap((one) => matchOf.get(one) ?? []);
		const match = { ...entry.match, ingredients, inPantry: countInPantry(ingredients) };
		const section = { name, entry: { ...entry, recipe, match }, firstStep };
		firstStep += readSteps(recipe).length;
		return section;
	});
}

// "Turkey stock" is the food of the section "Stock", and "stock" is the food of "Turkey stock". But
// "butter" is not the food of "Brown butter", so a name that is only near counts when the pantry
// does not have the food.
function isFoodOf(food: string, section: string, inPantry: boolean): boolean {
	if (food === section) return true;
	return !inPantry && (food.endsWith(` ${section}`) || section.endsWith(` ${food}`));
}

// Food that a section makes for a different section is not in the pantry, and you do not buy it.
export function withSectionFood(path: string, recipe: Recipe, match: RecipeMatch): RecipeMatch {
	const sections = recipesIn(recipe);
	if (sections.length < 2) return match;

	const sectionOf = new Map(
		sections.flatMap((section) => allIngredients(section.recipe).map((one) => [one, section]))
	);
	const named = sections.filter((section) => section.name !== showName(recipe.title));
	const ingredients = match.ingredients.map((one): IngredientMatch => {
		const food = foodKey(foodNameOf(one.ingredient.name));
		const inPantry = one.status === 'enough' || one.status === 'unknown';
		const name = named.find(
			(section) =>
				section !== sectionOf.get(one.ingredient) &&
				isFoodOf(food, sectionKey(section.name), inPantry)
		)?.name;
		if (name === undefined) return one;
		return { ...one, candidates: [], food: null, status: 'enough', maker: { path, name }, isMade: true };
	});
	return { ...match, ingredients, inPantry: countInPantry(ingredients) };
}
