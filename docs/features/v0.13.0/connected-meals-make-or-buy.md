---
title: Make the food that a recipe needs, or buy it
summary: "When a recipe needs food that a different recipe makes, the plugin plans to make it, and one tap changes it to buy."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Planner
depends-on: [connected-meals-finish-the-dishes.md]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Make the food that a recipe needs, or buy it

# Make the food that a recipe needs, or buy it

As the [planner](../../personas.md), I want the plugin to know that I can make the turkey stock for the gravy, so that the list has the food for the stock.

## Requirements

1. An ingredient finds the recipe that makes it by a link to that recipe, or by the title of that recipe
2. When the pantry does not have enough of the food, the meal has a line for it: "Turkey stock", "You make it, for Turkey gravy", and "Buy it"
   - a. The list has the ingredients of that recipe, and not the food
   - b. Two meals that need the same made food put its ingredients on the list one time
3. "Buy it" puts the food on the list in place of the ingredients. The line then has "Make it"
4. The food is a dish of the meal, before the main dish
   - a. Its last page asks how much goes into the pantry. The field has the yield of the recipe
   - b. "Done" puts that amount into the pantry. The dish that needs the food then takes its part
5. The occasion screen shows the food that your dishes need under "Also to make", with "Add as a dish" and "Buy it"
   - a. With no tap, the list has the ingredients of that recipe

## Acceptance criteria

1. GIVEN the recipe Turkey gravy with "2 cups turkey stock", the recipe Turkey stock, and no stock in the pantry WHEN the planner adds the gravy to the week THEN the list has the ingredients of the stock, and no turkey stock
2. GIVEN the meal WHEN the planner taps "Buy it" THEN the list has the turkey stock, and not the ingredients of the stock
   - a. AND the plan note has the line `- buy: [[Recipes/Turkey stock|Turkey stock]]`
3. GIVEN the last page of the turkey stock with "8 cups" WHEN the cook taps "Done" THEN the pantry has 8 cups of turkey stock
4. GIVEN 8 cups of turkey stock WHEN the cook finishes the gravy THEN the pantry has the rest of the stock
5. GIVEN 8 cups of turkey stock in the pantry WHEN the planner adds the gravy to the week THEN the meal has no line for the stock

## Depends on

- [Finish each dish and then the meal](connected-meals-finish-the-dishes.md): how a dish ends.

## Architecture

- [Made food](../../architecture/made-food.md): how a food finds its recipe.
- [Plan note](../../architecture/plan-note.md): the lines "make" and "buy".
- [Occasion](../../architecture/occasion.md): "Also to make".
