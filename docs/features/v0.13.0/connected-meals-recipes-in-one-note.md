---
title: Cook a note that has a few recipes
summary: "A note with a turkey, a stock, and a gravy gives three dishes on the stove, and no step is lost."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Cook
depends-on: [connected-meals-cook-the-full-meal.md]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Cook a note that has a few recipes

# Cook a note that has a few recipes

As the [cook](../../personas.md), I want each recipe of a note as a dish of its own, so that the turkey, the stock, and the gravy each have their steps.

## Requirements

1. A heading in the instructions with the name of a group of ingredients starts a recipe section
   - a. "For the gravy" and "Gravy" are the same name
   - b. The ingredients and steps with no such heading are the first section, with the title of the recipe
2. "Cook" shows each section as a dish, with only its ingredients and its steps
3. Food that a section makes is not on the list when a different section needs it, such as "turkey stock" for the section "Stock"
4. A numbered list below a later heading is steps, and the page of the step shows the heading
   - a. A list with bullets and other text below a later heading is not a step
5. In intake, a step that ends with a colon, such as "Gravy:", is a heading of the note
   - a. "Edit" shows each heading in that form, and "Save" keeps it

## Acceptance criteria

1. GIVEN the recipe Thanksgiving turkey with the groups "Turkey", "Stock", and "Gravy" and the same headings in the steps WHEN the cook taps "Cook" THEN the chips are "Meal", "Turkey", "Stock", and "Gravy"
2. GIVEN the dish "Gravy" WHEN the cook opens "Get out" THEN the page has only the ingredients of the gravy
3. GIVEN "4 cups turkey stock" in the gravy WHEN the planner adds the recipe to the week THEN the list has no turkey stock
4. GIVEN a recipe with the later heading "Bake" and a numbered list below it WHEN the cook gets to those steps THEN each page shows "Bake" above the step
5. GIVEN a later heading "Tips" with bullets WHEN the cook goes to the last step THEN no page has a tip

## Depends on

- [Cook the full meal on one screen](connected-meals-cook-the-full-meal.md): the screen of the dishes.

## Architecture

- [Steps](../../architecture/steps.md): the headings and the steps.
- [Recipe note](../../architecture/recipe-note.md): a note with recipe sections.
