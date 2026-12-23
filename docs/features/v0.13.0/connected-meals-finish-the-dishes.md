---
title: Finish each dish and then the meal
summary: "One tap takes the food of a dish out of the pantry, and the last page of the meal shows all of it for a check."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Cook
depends-on: [connected-meals-cook-the-full-meal.md]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Finish each dish and then the meal

# Finish each dish and then the meal

As the [cook](../../personas.md), I want one tap to finish a dish, so that the pantry is right, also when I never open the last page.

## Requirements

1. The last page of a dish shows its food, each with a check, and the button "Done"
   - a. "Done" takes the food with a check out of the pantry, and marks the dish as cooked in the plan note
   - b. The food of a cooked dish does not come back on the list
2. The check of a dish on "Meal" does the same with one tap, for all its food
   - a. A second tap puts the food back and takes the mark away
3. "Finish the meal" opens the last page of the meal. It opens by itself when the last dish is done
   - a. The page shows the food that each dish took, each with a check. A food with no check goes back into the pantry
   - b. The page names each dish that is not done: its food stays in the pantry
   - c. The page has the stars for each cooked dish, the note, and the photo
4. "Finish" writes the record, and the meal leaves the plan
   - a. The note, the photo, and the names of the sides go into the note of the main dish
   - b. Each other dish that is cooked gets a record with its stars
5. Food goes back as it was. When the food item changed after the dish, the amount goes back as a row of its own

## Acceptance criteria

1. GIVEN the last page of the refried beans WHEN the cook taps "Done" THEN the pinto beans have less in the pantry
   - a. AND the side in the plan note ends with "· cooked"
   - b. AND the list does not have the pinto beans
2. GIVEN "Meal" WHEN the cook taps the check of the Mexican rice THEN the rice has less in the pantry
3. GIVEN the cooked Mexican rice WHEN the cook taps its check again THEN the rice has the amount of before
4. GIVEN the last page of the meal WHEN the cook takes the check of the rice off and taps "Finish" THEN the rice has the amount of before
5. GIVEN the beef tacos and the refried beans done, and the Mexican rice not done WHEN the cook taps "Finish the meal" THEN the page says "Not cooked: Mexican rice"
   - a. AND after "Finish", the record of the beef tacos names the refried beans, and not the Mexican rice

## Depends on

- [Cook the full meal on one screen](connected-meals-cook-the-full-meal.md): the screen of the meal.

## Architecture

- [End of a meal](../../architecture/end-of-a-meal.md): what leaves the pantry, and when.
- [Plan note](../../architecture/plan-note.md): the word "cooked".
