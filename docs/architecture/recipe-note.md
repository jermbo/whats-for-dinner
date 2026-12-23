---
title: Recipe note
summary: "The exact form of a recipe note: the parts of the RecipeMD format, what the plugin permits more, and why a note is not a recipe."
parent: recipes.md
updated: 2026-12-23
---

[Wiki](../README.md) / [Recipes](recipes.md) / Recipe note

# Recipe note

A recipe is a note in the [RecipeMD](https://recipemd.org/specification.html) format, version 2.4.0. This page gives the parts of that format in their sequence, and the few things that the plugin adds.

## A complete note

```markdown
# Chicken curry

A mild curry with coconut milk.

_dinner, chicken, one pot_

**4 servings**

---

- _500 g_ chicken thighs
- _1 can_ coconut milk
- salt

---

1. Cook the chicken thighs for 5 minutes.
2. Add the coconut milk. Cook for 15 minutes.
```

## The parts, in their sequence

| Part         | Form                                                                        | Necessary |
| ------------ | --------------------------------------------------------------------------- | --------- |
| Title        | A heading of level 1. It is the first block of the note.                    | Yes       |
| Description  | Text below the title.                                                       | No        |
| Tags         | One paragraph that is fully in italics, with commas between the tags.       | No        |
| Yield        | One paragraph that is fully in bold. Each yield has a number.               | No        |
| Rule         | A line `---`.                                                               | Yes       |
| Ingredients  | Lists. An item can start with its amount in italics.                        | No        |
| Instructions | All text after the ingredients. A second rule before this text is optional. | No        |

A heading between the ingredients starts a group, such as "Dry" and "Wet". So if your instructions start with a heading, write the second rule. Without it, the plugin reads that heading as a group.

## A note can have a few recipes

A page of the web often has a turkey, a stock, and a gravy in one recipe. When a heading of the instructions has the name of a group of ingredients, the two are a recipe section:

```markdown
## Stock

- _1_ onion
- _2 l_ water

## Gravy

- _60 g_ flour
- _4 cups_ turkey stock

---

## Stock

1. Simmer the stock for 90 minutes.

## For the gravy

1. Mix the flour in. Add the stock.
```

"The", "for the", and "to make the" are not a part of the name. The ingredients and the steps that are in no section go to the first dish. When steps come before the first such heading, that dish has the title of the note.

Each section is a dish of its own when you [cook the meal](cook-a-meal.md). Food that one section makes for a different one is [made food](made-food.md). In the recipe list and in the plan, the note is still one recipe.

## What the plugin permits more

- **Properties.** The note can have properties above the title. The plugin reads the recipe below them, but it never writes a property.
- **A link as a name.** An ingredient can be a link to its food item: `*300 g* [[Pantry/Rice|rice]]`. [Intake](intake.md) writes these links.
- **A link as the title.** Some writers make the title a link, such as `# [[Apple Pie]]`, so that the title and the file name stay the same. The kitchen shows each link of the title as Obsidian does in reading view: "Apple Pie", or the name after `|`. The note keeps its brackets: "Edit" writes the title back as it was, and the link in the [meal plan note](plan-note.md) gets the name with no brackets.
- **The source.** The first line of the description can be "Source: One Pan Wonders, page 46", with a source photo on each line below it. The description is free text in the format, so this is correct RecipeMD.
- **Preparation.** A callout of the type "prep" tells what you must do [before you cook](preparation.md).
- **Step photos.** A link to an image below the text of a step is a [step photo](steps.md), and `|best` marks the best one.
- **The record.** The heading "Cooked" at the end of the note has one line for [each meal that you cooked](end-of-a-meal.md). The stars of the newest line with stars are the rating of the recipe.

A link, a callout, and a heading are plain Markdown, so the note stays a correct recipe. Properties are the one exception: the RecipeMD format does not have them. Thus the plugin reads them, but it does not add them.

## Why a note is not a recipe

The recipe list shows each note that fails, with its reason and the button "[Convert](convert.md)":

- The first block is not a title.
- The note has no rule before the ingredients.
- The note has two paragraphs of tags, or two paragraphs of yields.
- A yield, or an amount in italics, has no number.
- An ingredient has no name.

## Further reading

- [Amounts](amounts.md): the forms of a number and the units that the plugin reads.
- [Steps](steps.md): how the plugin divides the instructions for Cook Mode.
