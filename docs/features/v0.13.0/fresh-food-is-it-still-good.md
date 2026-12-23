---
title: Say if old food is still good
summary: "The planner answers Still good or Gone for each food past its date, and the plugin plans no meal for it before that."
parent: fresh-food-stories.md
updated: 2026-12-23
persona: Planner
depends-on: [see-what-the-week-uses]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Fresh food stories](fresh-food-stories.md) / Say if old food is still good

# Say if old food is still good

As the [planner](../../personas.md), I want to say with one tap if old food is still good, so that my week has no meal with food that I must throw away.

## Requirements

1. Below the board, "Still good?" has a line for each food with a package past its date: its name, the amount of these packages, and the date
   - a. The date that passed last is first
   - b. The list shows 2 foods, and "Show all" shows the others
2. "Still good" gives each old package a use-by date 3 days from today
3. "Gone" takes the old packages out of the pantry. Each other package stays
4. "Undo" takes the last answer back
5. Before an answer, the food is not on the board, no recipe is in "Uses the most fresh food" because of it, and "Fill my week" does not count it

## Acceptance criteria

The date is 20 October 2026.

1. GIVEN 454 g of ground beef in the fridge until 17 October WHEN the planner opens Recipes THEN "Still good?" has the line "Ground beef", with "454 g · use by 17 Oct"
   - a. AND Beef tacos is not in "Uses the most fresh food"
2. GIVEN this line WHEN the planner taps "Still good" THEN the ground beef is on the board with "3 days", and Beef tacos is the first recipe
   - a. AND the note of the ground beef has the date 2026-10-23
3. GIVEN this line and a pack in the freezer until 10 January WHEN the planner taps "Gone" THEN the note has only the pack in the freezer
4. GIVEN one of these answers WHEN the planner taps "Undo" THEN the note is as before, and the question is back
5. GIVEN milk with the date of today WHEN the planner opens Recipes THEN the milk is on the board with "Use today", and not in "Still good?"

## Depends on

- [See how much fresh food the week uses](fresh-food-see-what-the-week-uses.md): the board that the food goes to.

## Architecture

- [Fresh food](../../architecture/fresh-food.md#old-food-gets-a-question): the question and its answers.
