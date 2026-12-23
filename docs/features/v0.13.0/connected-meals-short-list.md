---
title: Keep salt and water off the list
summary: "Water is never on the list, two names of one food become one, and a short question replaces the staples that you seldom buy."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Shopper
depends-on: []
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Keep salt and water off the list

# Keep salt and water off the list

As the [shopper](../../personas.md), I want a list with no salt and water, so that each row is food that I must take.

## Requirements

1. Water is always there. "Cold water", "lukewarm water", and "hot water" are water
   - a. No recipe says that you lack water, and the list and the suggestions do not have it
   - b. Coconut water is a food of its own
2. A word of state is not part of a name: "cold butter", "room temperature eggs", and "freshly ground black pepper" find Butter, Eggs, and Black pepper
3. Extras asks "Same food?" for a food that is on the list, that you never bought, and whose name ends with the name of a staple
   - a. "Same as Salt" makes the name a different name of Salt. The row goes from the list, and the note of the new name does not show in the kitchen
   - b. "Different" keeps the food on the list, and the question does not come again
   - c. Intake has "Same as Salt" below such a line
4. Extras asks "Do you have these?" for each staple with the kind "Seldom" that a meal needs and that is out, low, or short
   - a. Such a staple is not on the list by itself
   - b. "Have it" takes it off for this trip. A staple that is out gets a row with "some" in the pantry
   - c. "Buy" puts it on the list
5. The count on "Extras" counts the questions too, and the Shop opens on Extras while there is a question and the cart is empty

## Acceptance criteria

1. GIVEN a recipe with "cold water", "lukewarm water", and "water" in the week WHEN the shopper opens the list THEN the list has no water
2. GIVEN a recipe with "kosher salt" in the week, and the staple Salt WHEN the shopper opens Extras THEN "Same food?" has "Kosher salt" with "Same as Salt" and "Different"
3. GIVEN the question WHEN the shopper taps "Same as Salt" THEN the note Salt has the alias "Kosher salt", and the list has no kosher salt
4. GIVEN the staple Sugar with the kind "Seldom" at 1/4, and a meal that needs sugar WHEN the shopper opens Extras THEN "Do you have these?" has Sugar, and the list does not
5. GIVEN the question WHEN the shopper taps "Buy" THEN the list has Sugar
6. GIVEN the question WHEN the shopper taps "Have it" THEN Sugar is not on the list, and the question is gone

## Depends on

- Nothing.

## Architecture

- [Match](../../architecture/match.md): water, and the words of state.
- [Staples](../../architecture/staples.md): the question for seldom staples.
- [Suggestions](../../architecture/suggestions.md): the questions in Extras.
