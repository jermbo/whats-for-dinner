import { describe, expect, it } from 'vitest';
import type { FoodNote } from '../../src/note';
import { recipesOf } from '../../src/kitchen/recipes-view';
import { readFoodItem } from '../../src/pantry/food-item';
import { dishesOf } from '../../src/plan/dishes';
import { madeAmount } from '../../src/plan/made-amount';
import { withMarks } from '../../src/plan/meal-session';
import { mealOf, type Meal } from '../../src/plan/types';
import { readRecipe } from '../../src/recipemd/parse';
import { sectionsOf } from '../../src/recipes/sections';
import { calculatedList, mealNeeds } from '../../src/shop/calculated-list';

const STOCK = `# Turkey stock

**8 cups**

---

- *1 kg* turkey bones
- *2.5 l* cold water

---

1. Simmer the stock for 3 hours.
`;

const GRAVY = `# Turkey gravy

**2 cups**

---

- *40 g* butter
- *2 cups* turkey stock

---

1. Melt the butter.
2. Add the stock.
`;

// One note with three recipes, as a page of the web has them.
const THANKSGIVING = `# Thanksgiving turkey

**8 servings**

---

- *2 tbsp* olive oil

## Turkey

- *5 kg* turkey

## Stock

- *1* onion

## Gravy

- *60 g* flour
- *4 cups* turkey stock

---

## Turkey

1. Put the turkey in the oven.
2. Let it rest.

## Stock

1. Simmer the stock.

## For the gravy

1. Mix the flour in.
2. Add the stock.

## Cooked

- 2026-11-26 · ★★★★☆ · less salt
`;

const HEADER = '| Place | Left | Size | Use by |\n| ----- | ---- | ---- | ------ |';
const food = (name: string, row: string): FoodNote => ({
	path: `Larder/Pantry/${name}.md`,
	item: readFoodItem(name, {}, `${HEADER}\n${row}`)
});
const FULL_STOCK = food('Turkey stock', '| Freezer | 8 cups | | |');

const NOTES = { 'Turkey stock': STOCK, 'Turkey gravy': GRAVY, 'Thanksgiving turkey': THANKSGIVING };

function kitchen(pantry: FoodNote[]) {
	const notes = Object.entries(NOTES).map(([name, text]) => ({
		path: `Recipes/${name}.md`,
		result: readRecipe(text)
	}));
	const recipes = recipesOf(notes, pantry, []);
	const entry = (name: string) => {
		const found = recipes.find((one) => one.path === `Recipes/${name}.md`);
		if (!found) throw new Error(name);
		return found;
	};
	const listOf = (meals: Meal[]) =>
		calculatedList(mealNeeds(meals, { recipes, pantryFolder: 'Larder/Pantry' }), '2026-12-23')
			.missing.map((row) => row.name.toLowerCase())
			.sort();
	return { recipes, entry, listOf };
}

const namesOf = (meal: Meal, recipes: ReturnType<typeof kitchen>['recipes']) =>
	dishesOf(meal, recipes).dishes.map((dish) => dish.name);

const PATH = 'Recipes/Turkey stock.md';

describe('food that a different recipe makes', () => {
	it('the gravy with no stock in the pantry has the stock as its first dish', () => {
		const { recipes, entry } = kitchen([]);
		expect(namesOf(mealOf(entry('Turkey gravy')), recipes)).toEqual(['Turkey stock', 'Turkey gravy']);
	});

	it('the list has the turkey bones, and not the stock and the water', () => {
		const { entry, listOf } = kitchen([]);
		expect(listOf([mealOf(entry('Turkey gravy'))])).toEqual(['butter', 'turkey bones']);
	});

	it('with "Buy it", the list has the stock, and not the bones', () => {
		const { recipes, entry, listOf } = kitchen([]);
		const meal = {
			...mealOf(entry('Turkey gravy')),
			foods: [{ path: PATH, name: 'Turkey stock', buy: true, done: [] }]
		};
		expect(namesOf(meal, recipes)).toEqual(['Turkey gravy']);
		expect(listOf([meal])).toEqual(['butter', 'turkey stock']);
	});

	it('with 8 cups of stock in the pantry, the gravy is one dish', () => {
		const { recipes, entry } = kitchen([FULL_STOCK]);
		expect(namesOf(mealOf(entry('Turkey gravy')), recipes)).toEqual(['Turkey gravy']);
	});

	it('the stock that you cooked for the meal stays a dish when the pantry has it', () => {
		const { recipes, entry } = kitchen([FULL_STOCK]);
		const meal = withMarks(mealOf(entry('Turkey gravy')), { [`food#${PATH}`]: true });
		expect(namesOf(meal, recipes)).toEqual(['Turkey stock', 'Turkey gravy']);
	});

	it('the stock that is a side already is not a dish two times', () => {
		const { recipes, entry } = kitchen([]);
		const side = { path: PATH, name: 'Turkey stock', done: [], entry: entry('Turkey stock') };
		const meal = { ...mealOf(entry('Turkey gravy')), sides: [side] };
		expect(namesOf(meal, recipes)).toEqual(['Turkey gravy', 'Turkey stock']);
	});

	it('the last page of the stock says 8 cups, the yield of the recipe', () => {
		const { recipes, entry } = kitchen([]);
		const [stock, gravy] = dishesOf(mealOf(entry('Turkey gravy')), recipes).dishes;
		expect([madeAmount(stock), madeAmount(gravy)]).toEqual(['8 cups', null]);
	});
});

describe('the recipe sections of one note', () => {
	const { recipes, entry, listOf } = kitchen([]);
	const sections = sectionsOf(entry('Thanksgiving turkey'));

	it('the Thanksgiving turkey has the sections Turkey, Stock, and Gravy', () => {
		expect(sections.map((section) => section.name)).toEqual(['Turkey', 'Stock', 'Gravy']);
	});

	it('the first section has the ingredients with no group too', () => {
		const names = sections.map(({ entry: own }) =>
			own.match.ingredients.map((one) => one.ingredient.name)
		);
		expect(names).toEqual([['olive oil', 'turkey'], ['onion'], ['flour', 'turkey stock']]);
	});

	it('the gravy starts after the 3 steps of the note above it', () => {
		expect(sections.map((section) => section.firstStep)).toEqual([0, 2, 3]);
	});

	it('the turkey stock comes from the section Stock, so it is not on the list', () => {
		expect(listOf([mealOf(entry('Thanksgiving turkey'))])).toEqual(['flour', 'olive oil', 'onion', 'turkey']);
	});

	it('the cooked section Stock is done, and the two others are not', () => {
		const meal: Meal = { ...mealOf(entry('Thanksgiving turkey')), done: ['Stock'] };
		expect(dishesOf(meal, recipes).dishes.map((dish) => dish.done)).toEqual([false, true, false]);
	});

	it('the gravy with one recipe has one section', () => {
		expect(sectionsOf(entry('Turkey gravy')).map((section) => section.name)).toEqual([null]);
	});
});
