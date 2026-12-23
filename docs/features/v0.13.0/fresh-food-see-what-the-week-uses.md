---
title: See how much fresh food the week uses
summary: "A board at the top of Recipes shows each food that goes bad soon, and each meal of the week fills its bar."
parent: fresh-food-stories.md
updated: 2026-12-23
persona: Planner
depends-on: []
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Fresh food stories](fresh-food-stories.md) / See how much fresh food the week uses

# See how much fresh food the week uses

As the [planner](../../personas.md), I want to see how much of my fresh food the week uses, so that I plan a meal for the food that nobody uses.

## Requirements

1. The Recipes part starts with "Fresh food": one line for each food with packages whose use-by date is today or in the next 5 days
   - a. Only these packages count. The pack in the freezer with a later date does not, and a pack [past its date](fresh-food-is-it-still-good.md) does not
   - b. The first date is first. A food that no recipe uses is last
   - c. The board shows 4 foods, and "Show all" shows the others
2. A line has the name, the days, the amount that the week uses, and a bar
   - a. Amounts that do not compare show "Some of"
   - b. The amount follows the sequence of the pantry: a meal takes from the open package first
3. A tap on a line shows only the recipes that use the food, and a second tap shows all recipes
4. With no fresh food, the board says "No food goes bad in the next 5 days."
5. The board is not there while the find field has text

## Acceptance criteria

The date is 20 October 2026.

1. GIVEN 454 g of ground beef in the fridge until 21 October and 454 g in the freezer until 10 January WHEN the planner opens Recipes THEN the line "Ground beef" says "454 g"
2. GIVEN the board WHEN the planner adds Beef tacos to the week THEN the line says "450 of 454 g", and its bar is almost full
3. GIVEN Banana oat muffins and Pancakes in the week WHEN the planner looks at Milk THEN it says "420 of 946 ml"
4. GIVEN Timer test toast in the week WHEN the planner looks at Bread THEN it says "Some of 680 g"
5. GIVEN the board WHEN the planner taps "Spinach" THEN the list has the title "With Spinach" and only Spinach omelette
6. GIVEN a full jug of 1 l until 22 October and an open jug with 500 ml until 10 November WHEN the planner adds a meal with 400 ml of milk THEN the bar of the milk stays empty
   - a. AND it says 400 ml of the full jug when a second meal needs 500 ml

## Depends on

- Nothing.

## Architecture

- [Fresh food](../../architecture/fresh-food.md): the rule of each count.
