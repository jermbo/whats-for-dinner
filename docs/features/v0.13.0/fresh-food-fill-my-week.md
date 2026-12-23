---
title: Fill the week with one tap
summary: "Fill my week adds the few meals that use the most of the fresh food, and Undo takes them out."
parent: fresh-food-stories.md
updated: 2026-12-23
persona: Planner
depends-on: [see-what-the-week-uses]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Fresh food stories](fresh-food-stories.md) / Fill the week with one tap

# Fill the week with one tap

As the [planner](../../personas.md), I want the plugin to select the meals that save the most food, so that I only change what I do not want.

## Requirements

1. "Fill my week" adds up to 5 meals. The button tells how many
   - a. Each meal saves a food that the week does not use yet. Food past its date does not count
   - b. Sides, snacks, desserts, drinks, sauces, and recipes with the tag "holiday" are not offered
   - c. A recipe that needs more than 3 things from the store is not offered
2. After the tap, the board names the meals, with "Undo"
3. A meal that the planner takes out is not offered again while the part is open
4. With nothing to add, the button is not there
5. "4 meals in the week" opens the Plan

## Acceptance criteria

The date is 20 October 2026.

1. GIVEN an empty week, and "Still good" for the ground beef and the bananas WHEN the planner taps "Fill my week · 4 meals" THEN the week has Beef tacos, Spinach omelette, Banana oat muffins, and Pancakes
   - a. AND the bars of the ground beef, the bananas, the spinach, and the milk fill
2. GIVEN these meals WHEN the planner taps "Undo" THEN the week is empty
3. GIVEN Beef tacos in the week WHEN the planner looks at the button THEN it says "Fill my week · 3 meals"
4. GIVEN the four meals WHEN the planner takes Pancakes out THEN the button does not offer Pancakes

## Depends on

- [See how much fresh food the week uses](fresh-food-see-what-the-week-uses.md): the bars show what the button did.

## Architecture

- [Fresh food](../../architecture/fresh-food.md): the rule of each count.
