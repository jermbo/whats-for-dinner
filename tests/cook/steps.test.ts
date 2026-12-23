import { describe, expect, it } from 'vitest';
import { readSteps } from '../../src/cook/steps';
import { readRecipe } from '../../src/recipemd/parse';

function stepsOf(instructions: string, ingredients = '- eggs') {
	const result = readRecipe(`# Cornbread\n\n---\n\n${ingredients}\n\n---\n\n${instructions}\n`);
	if (!result.ok) throw new Error(result.reason);
	return readSteps(result.recipe).map((step) => [step.heading, step.text]);
}

describe('the headings of the steps', () => {
	it('the numbers below "Bake" are steps, and the bullets below "Tips" are not', () => {
		const text = '## Mix\n\n1. Mix the eggs.\n\n## Bake\n\n1. Bake it.\n\n## Tips\n\n- Eat it warm.';
		expect(stepsOf(text)).toEqual([
			['Mix', 'Mix the eggs.'],
			['Bake', 'Bake it.']
		]);
	});

	it('the bullets below "For the sauce" are steps, because a group of ingredients has that name', () => {
		const text = '1. Mix the eggs.\n\n## For the sauce\n\n- Melt the butter.';
		expect(stepsOf(text, '- eggs\n\n## Sauce\n\n- butter')).toEqual([
			[null, 'Mix the eggs.'],
			['For the sauce', 'Melt the butter.']
		]);
	});

	it('the records below "Cooked" are not steps', () => {
		expect(stepsOf('1. Mix the eggs.\n\n## Cooked\n\n1. 2026-10-20')).toEqual([[null, 'Mix the eggs.']]);
	});
});
