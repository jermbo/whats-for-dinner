// The recipes that make a food for a different recipe: the gravy needs "turkey stock", and the vault
// has the recipe "Turkey stock". A link to that recipe finds it, and its title finds it too, so that
// you do not have to write a link.

import type { Maker, RecipeMatch } from '../match/match';
import { foodKey, foodNameOf, showName } from '../match/names';
import type { Note } from '../note';
import type { Ingredient } from '../recipemd/types';

export type MakerIndex = Map<string, Maker>;

const noteName = (path: string) => (path.split('/').pop() ?? path).replace(/\.md$/, '');

// A recipe has the name of its title and the name of its note. The title comes first.
export function indexMakers(notes: Note[]): MakerIndex {
	const makers = notes.flatMap(({ path, result }) =>
		result.ok ? [{ path, name: showName(result.recipe.title) }] : []
	);
	const index: MakerIndex = new Map();
	for (const maker of makers) index.set(foodKey(noteName(maker.path)), maker);
	for (const maker of makers) index.set(foodKey(maker.name), maker);
	return index;
}

// A link of the web can have a "%" that is no code, and then the link stays as it is.
function linkedName(link: string): string {
	try {
		return noteName(decodeURIComponent(link));
	} catch {
		return noteName(link);
	}
}

function makerOf({ name, link }: Ingredient, index: MakerIndex, own: string): Maker | null {
	const names = [link ? linkedName(link) : null, foodNameOf(name)];
	const found = names.map((one) => (one ? index.get(foodKey(one)) : undefined)).find(Boolean);
	return found && found.path !== own ? found : null;
}

export function withMakers(path: string, match: RecipeMatch, index: MakerIndex): RecipeMatch {
	const ingredients = match.ingredients.map((one) =>
		one.maker ? one : { ...one, maker: makerOf(one.ingredient, index, path) }
	);
	return { ...match, ingredients };
}
