---
title: Add the sides that you cooked before
summary: "The cook adds the sides of a meal with one tap each, from the dishes of the last meals, on the card of the recipe or of the meal."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Cook
depends-on: []
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Add the sides that you cooked before

# Add the sides that you cooked before

As the [cook](../../personas.md), I want the sides that I cooked with a dish before to be one tap away, so that tacos, refried beans, and Mexican rice become one meal with no search.

## Requirements

1. The record of a cooked meal names its sides, after the stars: `sides: [[Recipes/Refried beans|Refried beans]], Salad`
   - a. The note of the cook does not have this part
2. A meal shows its suggested sides as chips, such as "+ Refried beans"
   - a. They are the dishes of the records of the main dish, the last meal first, each one time
   - b. A dish that the meal has already has no chip. A recipe that is gone from the vault has no chip
   - c. There are 5 chips or less
   - d. A tap adds the side, and its chip goes
3. "+ Side" opens the field of sides, and the field stays open after each side
   - a. "Done" closes it
4. The sides, the chips, and "+ Side" are on the card of a meal in the Plan, and on the open card of a recipe that is in the week

## Acceptance criteria

1. GIVEN a record of the beef tacos with the sides Refried beans and "Salad" WHEN the cook looks at the beef tacos in the Plan THEN there are the chips "+ Refried beans" and "+ Salad"
2. GIVEN the chips WHEN the cook taps "+ Refried beans" THEN the plan note has the line `- [[Recipes/Refried beans|Refried beans]]` below the beef tacos
   - a. AND the chip "+ Refried beans" is gone
3. GIVEN the open field of sides WHEN the cook taps "Mexican rice" THEN the meal has the side, and the field is still open
4. GIVEN the beef tacos in the week WHEN the cook opens their card in Recipes THEN the card has the sides and the chips
5. GIVEN a recipe with no record WHEN the cook looks at its meal THEN there is no chip, and there is "+ Side"
6. GIVEN a record with sides and the note "less salt" WHEN the cook opens Cook Mode THEN "Your note" says "less salt"

## Depends on

- Nothing.

## Architecture

- [Plan](../../architecture/plan.md): where the suggested sides come from.
- [End of a meal](../../architecture/end-of-a-meal.md): the record with the sides.
