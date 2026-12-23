---
title: Choose a recipe by what you can do
summary: "The recipes are in four groups, and each row has its name and one fact."
parent: fresh-food-stories.md
updated: 2026-12-23
persona: Planner
depends-on: [see-what-the-week-uses]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Fresh food stories](fresh-food-stories.md) / Choose a recipe by what you can do

# Choose a recipe by what you can do

As the [planner](../../personas.md), I want the recipes in groups by what I can do, so that I choose with no need to read each card.

## Requirements

1. The sequence "Best for the pantry" has the groups "Uses the most fresh food", "Cook now", "Get 1 or 2 things", and "Needs a real shop"
   - a. The first group has the recipes that use a quarter or more of a fresh food and need 3 things or fewer
   - b. A group with no recipe does not show
2. A row has the name, "Uses …" with the fresh food that it saves, one fact, and "+"
   - a. The fact is what to get, to make, or to check. From 3 things on, it is only a number
   - b. No text covers a different text or a button
3. The tags, the servings, and the rating are on the open card. The stars also show with the sequence "Best rating"
4. The card has no count, no meter, and no sticker for "Ready" or "Uses"
   - a. The meal card of the Plan has "Uses …" as text that wraps

## Acceptance criteria

The date is 20 October 2026.

1. GIVEN "Still good" for the ground beef WHEN the planner opens Recipes THEN Beef tacos is the first recipe, with "Uses ground beef 450 g" and "Get 3 things"
2. GIVEN the test vault WHEN the planner looks at "Cook now" THEN it has Boiled eggs with no second line
3. GIVEN the test vault WHEN the planner looks at "Get 1 or 2 things" THEN Garlic butter spaghetti says "Get parmesan"
4. GIVEN the test vault WHEN the planner looks at "Needs a real shop" THEN Roast turkey is there

## Depends on

- [See how much fresh food the week uses](fresh-food-see-what-the-week-uses.md): the same count decides the first group.

## Architecture

- [Fresh food](../../architecture/fresh-food.md): the rule of each count.
