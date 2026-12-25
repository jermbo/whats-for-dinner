import { describe, expect, it } from 'vitest';
import { convertNote } from '../../src/intake/convert';
import { recipeText, type IntakeDraft } from '../../src/intake/recipe-text';
import { readRecipe } from '../../src/recipemd/parse';

// "Save" with no change of a field, and the recipe that the kitchen reads from the note.
function converted(note: string) {
	const start = convertNote(note, 'Lemonade');
	const draft: IntakeDraft = {
		...start,
		ingredients: start.ingredients.map(({ text }) => ({ is: 'food', text, link: null, isNew: false, raw: null }))
	};
	const result = readRecipe(recipeText(draft));
	if (!result.ok) throw new Error(result.reason);
	return result.recipe;
}

const LISTS = '## Ingredients\n\n- 3 lemons\n- 200 g sugar\n\n## Directions\n\n1. Mix the sugar with water.\n';

describe('a note that "Convert" makes a recipe', () => {
	it('the lemonade with a line "---" above its lists keeps its 2 ingredients', () => {
		const recipe = converted(`Cold and sweet.\n\n---\n\n${LISTS}`);
		expect(recipe.ingredients.map(({ name }) => name)).toEqual(['lemons', 'sugar']);
		expect(recipe.description).toBe('Cold and sweet.');
	});

	it('a line "---" below the source of the lemonade does not end the description', () => {
		const recipe = converted(`## Source\n\nGrandma\n\n---\n\n${LISTS}`);
		expect(recipe.ingredients).toHaveLength(2);
		expect(recipe.description).toBe('Source: Grandma');
	});

	it('the bold line "Notes" and a line in italics stay as text, and are not the yields and the tags', () => {
		const recipe = converted(`**Notes**\n\n*From Grandma*\n\n${LISTS}`);
		expect(recipe.description).toBe('Notes\n\nFrom Grandma');
		expect([recipe.tags, recipe.yields]).toEqual([[], []]);
		expect(recipe.ingredients).toHaveLength(2);
	});
});
