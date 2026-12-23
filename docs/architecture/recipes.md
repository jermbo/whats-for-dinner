---
title: Recipes
summary: "How a note becomes a recipe, how each ingredient finds its food, and why the pantry decides which recipe comes first."
parent: ../README.md
updated: 2026-12-23
---

[Wiki](../README.md) / Recipes

# Recipes

A recipe viewer shows your recipes by name. This plugin shows them by what you can cook now. This page tells how a recipe gets into the list, and how it gets its position there.

## A recipe is a note in a public format

A recipe is a plain note in the [RecipeMD](https://recipemd.org/specification.html) format: a title, a description, tags, the yield, the ingredients, and the instructions. The amount of an ingredient is in italics:

```markdown
- _500 g_ chicken thighs
- _1 can_ coconut milk
- salt
```

The format does not come from the plugin, so your recipes do not depend on it. The [recipe note](recipe-note.md) page gives its exact form. A note that does not follow the format is not lost. The end of the list shows it, with the reason, and "[Convert](convert.md)" makes it a recipe. "[Edit](edit.md)" on a card opens a recipe in intake again.

## Each ingredient looks for its food

The plugin compares each ingredient with the [pantry](pantry.md). This comparison is the [match](match.md). First the name of the ingredient finds a food item. Then the amounts decide: the ingredient is in the pantry, it is low, or it is missing.

An ingredient can also be [made food](made-food.md): food that a different recipe makes. The open card then says "You can make it".

## The list starts from your pantry

The first thing in the part is the [fresh food](fresh-food.md): the food that goes bad soon, and how much of it your week uses. "Fill my week" adds the meals that use the most of it.

Below it, the sequence "Best for the pantry" has four groups. The title of a group tells what you can do with its recipes:

| Group                      | The recipes in it                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------- |
| "Uses the most fresh food" | They use a quarter or more of a fresh food, and need 3 things or fewer from the store. |
| "Cook now"                 | The pantry has each ingredient.                                                     |
| "Get 1 or 2 things"        | 1 or 2 ingredients are low or not there.                                            |
| "Needs a real shop"        | 3 or more are low or not there.                                                     |

The recipe that uses the most fresh food comes first. In the other groups, the recipes with the largest part of their ingredients in the pantry come first. The sequence does not change when you add a meal, so no row moves under your thumb.

Each other sequence, such as by rating, has no such groups. A filter shows only the recipes that you can cook now, or one type. The type of a recipe is its first tag, such as "dinner".

## A row has a name and one fact

A row has the name of the recipe, the fresh food that it saves, and what you must do: "Get parmesan", "Make turkey stock", "Low on apples", or "Check salt". With 3 things or more, the row has only the number: "Get 3 things". A recipe with nothing to get or check has only its name. The button "+" adds the recipe to the week.

Each text of the row wraps in its own column, so a long name or a long list of food cannot cover the button.

The cards flow down in columns, as the bins of the [pantry](pantry.md): the sequence goes down the first column, then down the next. A column is 22 rem or wider, so a phone has one column. An open card makes only its own column longer, so no space is empty next to it. When the part opens, the cards come in one after the other.

## An open recipe shows what you lack first

A tap opens one recipe as an [open card](open-card.md). Its head has the tags, the servings, and the rating. First come the rows "To get or check": none first, then low, then check. Then the food that you have, as small chips. The description, the preparation, and "Cook" come last. A recipe that is in the week also has its [sides](plan.md) there. They are below the food, or in a column next to it when there is room.

## What the plugin writes in a recipe note

You can write a recipe by hand, or the plugin writes it for you at [intake](intake.md), from what you type one line at a time. After that, the plugin does not change the text of your recipe. It adds only photos: a [step photo](steps.md) below its step, and its mark "best". After a meal, it adds a record at the end of the note: the date, your rating, your note, and the photo. [Cook Mode](cook-mode.md) writes it, and the [gallery](gallery.md) shows each record with a photo.

A recipe can also tell its [preparation](preparation.md): the work that it needs before the day of the meal.

## Further reading

- [Plan](plan.md): how a recipe becomes a meal of the week. "Add a meal" in the Plan opens this list in the sequence "Best for the pantry".
- [Notes of the kitchen](notes-of-the-kitchen.md): how the plugin finds the notes that are recipes.
