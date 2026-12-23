---
title: Fresh food
summary: "How the plugin counts how much of the food that goes bad a recipe and the week use, and how Fill my week selects the meals."
parent: recipes.md
updated: 2026-12-23
---

[Wiki](../README.md) / [Recipes](recipes.md) / Fresh food

# Fresh food

The spinach has one day left, and you have no plan for it. The Recipes part starts with such food, and each meal that you add to the week uses some of it. This page tells what counts as fresh food, how the plugin counts its use, and how "Fill my week" selects meals.

## What fresh food is

Fresh food is each package with a [use-by date](use-soon.md) that is today or soon. The setting for "soon" starts at 5 days. The ground beef has one pack in the fridge until 21 October and one in the freezer until January. On 20 October, only the pack in the fridge is fresh food: 454 g.

Food with no date is not fresh food, because the plugin does not know when it goes bad. Food past its date is not fresh food either, because the plugin does not know if you can still eat it.

## Old food gets a question

Below the board, "Still good?" has one line for each food with a package past its date, such as "Milk · 946 ml · use by 18 Oct". The date that passed last is first, because that food is most likely still good. The list shows 2 foods, and "Show all" shows the others.

| Answer       | What the plugin writes                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| "Still good" | The old packages get a new use-by date, 3 days from today. The food goes to the board, and it comes back as a question when the 3 days are over. |
| "Gone"       | The rows of the old packages go out of the [food item note](food-item-note.md). Each other package stays. |

"Undo" takes the last answer back. With no answer, "Fill my week" does not count the old food, and no recipe comes first because of it. The pantry still has the food, so a recipe that needs it can be in "Cook now".

## The board

The board is the first thing in the Recipes part. It has one line for each fresh food, the first date first: its name, its days, how much of it the week uses, and a bar. A food that no recipe uses comes last. The board shows 4 foods, and "Show all" shows the others.

| The line says    | Meaning                                                                         |
| ---------------- | ------------------------------------------------------------------------------- |
| "454 g"          | No meal of the week uses it.                                                    |
| "450 of 454 g"   | The meals use 450 g.                                                            |
| "All 454 g"      | The meals need all of it, or more.                                              |
| "Some of 680 g"  | A meal uses it, but the amounts do not [compare](amounts.md): 2 slices of 680 g. |

The week is the meals of the [plan](plan.md) with their sides, and your dishes of an [occasion](occasion.md) that is 7 days away or less. A dish that you cooked is not in it, because its food left the pantry already.

The board counts the packages in the sequence in which a meal [takes them](end-of-a-meal.md): the open package first. A jug that is open until 10 November gives its milk before a full jug that is good until 22 October. So a meal that empties only the open jug does not fill the bar of the milk, because the full jug still needs a meal.

A tap on a food shows only the recipes that use it, the one that uses the most first. A second tap shows all recipes again. The board is not there while you type in the find field, so the results are at the top.

## A recipe saves a food, or it does not

Each recipe has a share of each fresh food: what it needs, divided by what the fresh packages have. The omelette needs 50 g of 71 g of spinach, so its share is 70%. The muffins need 120 ml of 946 ml of milk, which is 13%.

A recipe saves a food when its share is a quarter or more. Only such food is on the row of the recipe: "Uses bananas 3", and not the milk. The meal card of the Plan names only such food too.

"Pasta" can be two food items. Then the recipe uses the one that [Cook Mode](cook-mode.md) selects.

## "Fill my week"

The button takes the recipe that uses the most of the fresh food. It adds the recipe to the week, counts again, and takes the next one. So after the tacos, a second recipe with ground beef is no gain. It stops when no recipe saves a food that is left, or after 5 meals.

It does not offer these recipes:

- A recipe that needs more than 3 things from the store.
- A side, a snack, a dessert, a drink, or a sauce, by the [type](recipes.md) of the recipe.
- A recipe with the tag "holiday".
- A meal of the week, and a meal that you took out while the part is open.

The button tells how many meals it will add. After the tap, the board names them, and "Undo" takes them out. The same pantry always gives the same meals, because the plugin only counts.

## An example

On 20 October, the fresh food is spinach, milk, and bread. The ground beef of 17 October and the bananas of 18 October are below, in "Still good?". You smell the beef, and you tap "Still good". You tap "Still good" for the bananas too.

"Fill my week" adds 4 meals: Beef tacos, Spinach omelette, Banana oat muffins, and Pancakes. The board then says "450 of 454 g" for the beef, "50 of 71 g" for the spinach, "3 of 6" for the bananas, and "420 of 946 ml" for the milk. The bread stays at "680 g", so you see that it still needs a meal.

## Further reading

- [Use soon](use-soon.md): what a use-by date does in the other parts.
- [Food past its date](past-its-date.md): what the Shop part does with old food that a meal needs.
- [Shopping](shopping.md): how the meals that you add change the list.
