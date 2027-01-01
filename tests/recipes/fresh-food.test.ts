import { describe, expect, it } from 'vitest';
import { recipesOf } from '../../src/kitchen/recipes-view';
import type { FoodNote } from '../../src/note';
import { readFoodItem } from '../../src/pantry/food-item';
import { readRecipe } from '../../src/recipemd/parse';
import { fillWeek } from '../../src/recipes/fill-week';
import { freshFoods, oldFoods, showUse, usesOf } from '../../src/recipes/fresh-food';
import { pantryGroups } from '../../src/recipes/pantry-groups';
import { freshFact, getFact } from '../../src/recipes/row-fact';

const TODAY = '2026-10-20';
const HEADER = '| Place | Left | Size | Use by |\n| ----- | ---- | ---- | ------ |';

const food = (name: string, ...rows: string[]): FoodNote => ({
	path: `Larder/Pantry/${name}.md`,
	item: readFoodItem(name, {}, [HEADER, ...rows].join('\n'))
});

const PANTRY = [
	food('Bananas', '| Kitchen pantry | 6 | 6 | 2026-10-22 |'),
	food('Bread', '| Kitchen pantry | full | 680 g | 2026-10-23 |'),
	food('Butter', '| Fridge | full | 454 g | 2026-10-24 |'),
	food('Cheddar cheese', '| Fridge | 1/2 | 227 g | 2026-10-12 |', '| Fridge | full | 227 g | 2026-12-01 |'),
	food('Eggs', '| Fridge | 12 | 12 | 2026-11-16 |'),
	food('Ground beef', '| Fridge | full | 454 g | 2026-10-21 |', '| Freezer | full | 454 g | 2027-01-10 |'),
	food('Milk', '| Fridge | 1/4 | 1 gal | 2026-10-22 |', '| Fridge | full | 1 gal | 2026-10-29 |'),
	food('Spinach', '| Fridge | 1/4 | 284 g | 2026-10-21 |')
];

const recipe = (title: string, tags: string, ingredients: string[]) => ({
	path: `Recipes/${title}.md`,
	result: readRecipe(
		[`# ${title}`, `*${tags}*`, '---', ingredients.map((one) => `- ${one}`).join('\n'), '---', '1. Cook it.'].join('\n\n')
	)
});

const NOTES = [
	recipe('Beef tacos', 'dinner', ['*450 g* ground beef', '*1 head* lettuce', '*120 ml* sour cream', '*8* tortillas']),
	recipe('Spinach omelette', 'breakfast', ['*3* eggs', '*50 g* spinach']),
	recipe('Banana oat muffins', 'baking', ['*3* bananas', '*120 ml* milk']),
	recipe('Pancakes', 'breakfast', ['*300 ml* milk', '*2* eggs']),
	recipe('Toast', 'breakfast', ['*2 slices* bread', '*10 g* butter']),
	recipe('Boiled eggs', 'breakfast', ['*2* eggs']),
	recipe('Buttered carrots', 'side', ['*200 g* butter', '*500 g* carrots']),
	recipe('Roast turkey', 'dinner, holiday', ['*300 g* butter', '*5 kg* turkey']),
	recipe('Stuffed peppers', 'dinner', ['*300 g* ground beef', '*4* peppers', '*200 g* feta', '*1 bunch* dill', '*1* lemon'])
];

const FRESH = freshFoods(PANTRY, TODAY, 5);
const RECIPES = recipesOf(NOTES, PANTRY, FRESH);
const entry = (title: string) => {
	const found = RECIPES.find((one) => one.recipe.title === title);
	if (!found) throw new Error(`No recipe ${title}`);
	return found;
};
const freshOf = (name: string) => {
	const found = FRESH.find((one) => one.food.item.name === name);
	if (!found) throw new Error(`No fresh food ${name}`);
	return found;
};
const useText = (name: string, ...titles: string[]) => {
	const uses = usesOf(titles.flatMap((title) => entry(title).match.ingredients), FRESH);
	return showUse(freshOf(name), uses.find((use) => use.name === name));
};

describe('the fresh food', () => {
	it('has the food with a date in 5 days or less, the first date first', () => {
		expect(FRESH.map((one) => one.food.item.name)).toEqual([
			'Ground beef', 'Spinach', 'Bananas', 'Milk', 'Bread', 'Butter'
		]);
	});

	it('counts the beef of the fridge, and not the pack of the freezer', () => {
		expect(freshOf('Ground beef').amount?.value).toBe(454);
	});
});

describe('food past its date', () => {
	it('is not fresh food, and the plugin asks about its old packages only', () => {
		expect(oldFoods(PANTRY, TODAY).map(({ food, amount, useBy }) => [food.item.name, amount, useBy])).toEqual([
			['Cheddar cheese', '114 g', '2026-10-12']
		]);
	});

	it('has the date that passed last at the top', () => {
		const old = [
			food('Yogurt', '| Fridge | full | 500 g | 2026-09-30 |'),
			food('Ham', '| Fridge | full | 200 g | 2026-10-19 |')
		];
		expect(oldFoods(old, TODAY).map((one) => one.food.item.name)).toEqual(['Ham', 'Yogurt']);
	});
});

describe('a fresh jug next to an open jug with a later date', () => {
	const JUGS = [food('Milk', '| Fridge | full | 1 l | 2026-10-22 |', '| Fridge | 1/2 | 1 l | 2026-11-10 |')];
	const fresh = freshFoods(JUGS, TODAY, 5);
	const recipes = recipesOf(
		[recipe('Pancakes', 'breakfast', ['*400 ml* milk']), recipe('Rice pudding', 'dinner', ['*500 ml* milk'])],
		JUGS,
		fresh
	);
	const ingredientsOf = (...titles: string[]) =>
		recipes.filter((one) => titles.includes(one.recipe.title)).flatMap((one) => one.match.ingredients);

	it('gives nothing to the pancakes, because a meal takes from the open jug first', () => {
		expect(usesOf(ingredientsOf('Pancakes'), fresh)).toEqual([]);
	});

	it('gives 400 ml when the pancakes and the pudding need 900 ml, and the open jug has 500 ml', () => {
		expect(usesOf(ingredientsOf('Pancakes', 'Rice pudding'), fresh)[0].amount?.value).toBe(400);
	});

	it('is a reason to add the pudding when the pancakes are in the week', () => {
		const week = ingredientsOf('Pancakes');
		const picks = fillWeek(recipes, fresh, week, new Set(['Recipes/Pancakes.md']));
		expect(picks.map((one) => one.recipe.title)).toEqual(['Rice pudding']);
	});
});

describe('what the week uses', () => {
	it('is "454 g" with no meal, and "450 of 454 g" with the tacos', () => {
		expect([useText('Ground beef'), useText('Ground beef', 'Beef tacos')]).toEqual(['454 g', '450 of 454 g']);
	});

	it('is "946 ml" for a quarter of a gallon that no meal uses', () => {
		expect(useText('Milk')).toBe('946 ml');
	});

	it('adds two meals: 120 ml and 300 ml of the milk are "420 of 946 ml"', () => {
		expect(useText('Milk', 'Banana oat muffins', 'Pancakes')).toBe('420 of 946 ml');
	});

	it('is "3 of 6" for bananas', () => {
		expect(useText('Bananas', 'Banana oat muffins')).toBe('3 of 6');
	});

	it('stops at what is there: two meals with 750 g of beef use "All 454 g"', () => {
		expect(useText('Ground beef', 'Beef tacos', 'Stuffed peppers')).toBe('All 454 g');
	});

	it('is "Some of 680 g" for 2 slices of bread', () => {
		expect(useText('Bread', 'Toast')).toBe('Some of 680 g');
	});
});

describe('the groups of the recipes', () => {
	const groups = Object.fromEntries(
		pantryGroups(RECIPES).map(({ title, entries }) => [title, entries.map((one) => one.recipe.title)])
	);

	it('puts the recipes that save the most fresh food first', () => {
		expect(groups['Uses the most fresh food']).toEqual([
			'Beef tacos', 'Spinach omelette', 'Roast turkey', 'Banana oat muffins', 'Buttered carrots', 'Pancakes'
		]);
	});

	it('does not bring toast to the top for 10 g of butter', () => {
		expect(groups['Cook now']).toEqual(['Boiled eggs', 'Toast']);
	});

	it('leaves the peppers in "Needs a real shop", because they need 4 things', () => {
		expect(groups['Needs a real shop']).toEqual(['Stuffed peppers']);
	});
});

describe('the line of a recipe', () => {
	it('tells how much of the food it uses, and not a splash of milk', () => {
		expect(freshFact(entry('Banana oat muffins'))).toBe('Uses bananas 3');
	});

	it('names 1 or 2 things to get, and counts 3', () => {
		expect([getFact(entry('Roast turkey')), getFact(entry('Beef tacos'))]).toEqual(['Get turkey', 'Get 3 things']);
	});

	it('tells what to check', () => {
		expect(getFact(entry('Toast'))).toBe('Check bread');
	});
});

describe('"Fill my week"', () => {
	const titles = (skip: string[] = [], week: string[] = []) =>
		fillWeek(
			RECIPES,
			FRESH,
			week.flatMap((title) => entry(title).match.ingredients),
			new Set([...skip, ...week].map((title) => `Recipes/${title}.md`))
		).map((one) => one.recipe.title);

	it('picks the meals that use the most, and no side and no holiday turkey', () => {
		expect(titles()).toEqual(['Beef tacos', 'Spinach omelette', 'Banana oat muffins', 'Pancakes']);
	});

	it('does not offer the beef again when the tacos are in the week', () => {
		expect(titles([], ['Beef tacos'])).toEqual(['Spinach omelette', 'Banana oat muffins', 'Pancakes']);
	});

	it('leaves out a meal that you took out', () => {
		expect(titles(['Pancakes'])).not.toContain('Pancakes');
	});
});
