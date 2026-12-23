---
title: Made food
summary: "How the plugin finds the recipe that makes an ingredient, when it plans to make that food, and how you change it to buy."
parent: recipes.md
updated: 2026-12-23
---

[Wiki](../README.md) / [Recipes](recipes.md) / Made food

# Made food

A gravy needs turkey stock, and you have a recipe for turkey stock. With no connection between the two, the list tells you to buy stock. This page tells how the plugin finds that connection, and what it does with it.

## An ingredient finds its recipe

Two things can make a food:

- **A different recipe.** The plugin looks for the target of a link first, and then for a recipe with the name of the food. "2 cups turkey stock" finds the recipe "Turkey stock", so you do not have to write a link.
- **A recipe section of the same note.** "Turkey stock" in the group "Gravy" finds the section "Stock". The name of the section can be shorter or longer than the name of the food, unless the pantry has the food. So "butter" is not the food of a section "Brown butter" while the pantry has butter.

The names are compared as in the [match](match.md).

## You make it, if the pantry does not have it

When the pantry has less than the recipe needs, the plugin plans to make the food:

- The food is a dish of the meal, before the main dish. See [Cook a meal](cook-a-meal.md).
- The [list](shopping.md) has the ingredients of its recipe, and not the food.
- The card of the meal has a line: "Turkey stock", "You make it, for Turkey gravy", and "Buy it".

A recipe that makes food can need made food too, and the same rule applies. Two meals that need the same stock put its ingredients on the list one time.

"Buy it" puts the food on the list in place of the ingredients. The line then has "Make it". The decision is in the [plan note](plan-note.md), on a line "buy" or "make" below the meal.

Food of a recipe section is always made in its own note, so it is never on the list and has no such line.

## What you make goes into the pantry

The last page of the dish asks "How much goes into the pantry?". The field has the yield of the recipe, if the plugin can compare it with the need: "8 cups" for a need of 2 cups. If not, it has the amount that the dish needs. An empty field puts nothing into the pantry.

"Done" adds a row to the food item, or makes a new one. The gravy then takes its 2 cups, and 6 cups stay for a soup.

Food of a recipe section does not go into the pantry, because the same note uses it.

## In an occasion

The screen of an [occasion](occasion.md) has the part "Also to make", with the food that your dishes need. With no tap, the list has the ingredients of its recipe. "Add as a dish" gives the food a line of its own, so that you can cook it on any day before the party. "Buy it" writes the recipe into the property `buy` of the [occasion note](occasion-note.md).

## Further reading

- [Recipe note](recipe-note.md): the form of a note with recipe sections.
- [Match](match.md): how an ingredient finds its food item.
