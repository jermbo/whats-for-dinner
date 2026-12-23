import { lastRating, photoRecords } from '../cook/record';
import { indexFoods, matchRecipe } from '../match/match';
import { showName } from '../match/names';
import type { FoodNote, Note } from '../note';
import { savesFood, usesOf, type FreshFood } from '../recipes/fresh-food';
import { indexMakers, withMakers } from '../recipes/makers';
import { readPrep } from '../recipes/prep';
import { withSectionFood } from '../recipes/sections';
import type { RecipeEntry } from '../recipes/types';

const share = (entry: RecipeEntry) =>
	entry.match.ingredients.length ? entry.match.inPantry / entry.match.ingredients.length : 0;

export function recipesOf(notes: Note[], foods: FoodNote[], freshFood: FreshFood[]): RecipeEntry[] {
	const index = indexFoods(foods);
	const makers = indexMakers(notes);
	return notes
		.flatMap(({ path, result }): RecipeEntry[] => {
			if (!result.ok) return [];
			const { recipe } = result;
			const found = matchRecipe(recipe, index);
			const match = withMakers(path, withSectionFood(path, recipe, found), makers);
			const fresh = usesOf(match.ingredients, freshFood);
			const rating = lastRating(recipe.instructions);
			const photo = photoRecords(recipe.instructions)[0]?.photo ?? null;
			return [{ path, recipe, rating, match, fresh, prep: readPrep(recipe), photo }];
		})
		.sort(
			(a, b) =>
				Number(savesFood(b)) - Number(savesFood(a)) ||
				share(b) - share(a) ||
				showName(a.recipe.title).localeCompare(showName(b.recipe.title))
		);
}

export function rejectedRecipes(notes: Note[]) {
	return notes
		.flatMap(({ path, result }) => (result.ok ? [] : [{ path, reason: result.reason }]))
		.sort((a, b) => a.path.localeCompare(b.path));
}
