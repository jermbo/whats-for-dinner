// How much of the food you made, for the last page of its dish. The yield of the recipe is the first
// answer, if the dish that needs the food can count with it: "8 cups", and not "4 servings".

import { compares, measure } from '../units';
import type { MealDish } from './dishes';

export function madeAmount({ makes, entry }: MealDish): string | null {
	if (!makes) return null;
	const { need, ingredient } = makes.need;
	const { yields } = entry.recipe;
	const fits = yields.find((amount) => need && compares(measure(amount).kind, need.kind));
	return fits?.text ?? ingredient.amount?.text ?? yields[0]?.text ?? '';
}
