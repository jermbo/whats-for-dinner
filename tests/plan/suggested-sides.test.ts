import { describe, expect, it } from 'vitest';
import { suggestedSides } from '../../src/plan/suggested-sides';
import { mealOf } from '../../src/plan/types';
import { readRecipe } from '../../src/recipemd/parse';
import type { RecipeEntry } from '../../src/recipes/types';

const TACOS = `# Beef tacos

---

- *500 g* ground beef

---

1. Cook the beef.

## Cooked

- 2026-11-01 · ★★★★☆ · sides: [[Recipes/Mexican rice|Mexican rice]], [[Recipes/Corn salad|Corn salad]]
- 2026-12-01 · ★★★★★ · sides: [[Recipes/Refried beans|Refried beans]], [[Recipes/Mexican rice|Mexican rice]], Salad
`;

function entryOf(name: string, text = `# ${name}\n\n---\n\n- salt\n`): RecipeEntry {
	const result = readRecipe(text);
	if (!result.ok) throw new Error(result.reason);
	const match = { ingredients: [], inPantry: 0 };
	return { path: `Recipes/${name}.md`, recipe: result.recipe, rating: null, match, fresh: [], prep: null, photo: null };
}

// The vault has no corn salad now.
const RECIPES = [entryOf('Beef tacos', TACOS), entryOf('Refried beans'), entryOf('Mexican rice')];

describe('the suggested sides of the beef tacos', () => {
	it('are the sides of the last meal first, each one time, with no recipe that is gone', () => {
		expect(suggestedSides(mealOf(RECIPES[0]), RECIPES).map((side) => side.name)).toEqual([
			'Refried beans',
			'Mexican rice',
			'Salad'
		]);
	});

	it('do not have a side that the meal has already', () => {
		const side = { path: 'Recipes/Refried beans.md', name: 'Refried beans', done: [], entry: null };
		const meal = { ...mealOf(RECIPES[0]), sides: [side] };
		expect(suggestedSides(meal, RECIPES).map((one) => one.name)).toEqual(['Mexican rice', 'Salad']);
	});

	it('a recipe with no record has none', () => {
		expect(suggestedSides(mealOf(RECIPES[1]), RECIPES)).toEqual([]);
	});
});
