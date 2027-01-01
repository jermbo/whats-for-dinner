---
title: "Decision log: fresh food"
summary: "The decisions for a recipe list that starts from the food that goes bad: the fresh food board, the groups by what you can do, and the button that fills the week."
parent: ../README.md
status: built
versions: [v0.13.0]
---

[Wiki](../../README.md) / [Initiatives](../README.md) / Decision log: fresh food

# Decision log: fresh food

The main goal of the plugin is to use what you have. This page records why the Recipes part now starts from the food that goes bad, and why a recipe in the list has only one or two lines. [Fresh food](../../architecture/fresh-food.md) tells how it works.

## What was wrong in the recipe list

- **Too much in one row.** The name, the tags, the stickers, the count, and "+" shared one row. The sticker "Uses …" could not wrap, so it went under the count.
- **One fact three times.** "11/11", "Ready", and the meter all said that the pantry has the food. "Ready" was also there when the salt still said "Check".
- **The sticker "Uses …" said nothing about the amount.** Tacos use 450 g of 454 g of beef. Muffins use 120 ml of 946 ml of milk. Both had the same sticker, and both were at the top.

## Decisions

1. **The list has groups by what you can do.** They are "Uses the most fresh food", "Cook now", "Get 1 or 2 things", and "Needs a real shop". The reason: the title of the group tells the state, so the row does not have to. Options that were rejected: the same list with one calm line for each recipe, because you must still read the full list; and only a list of foods to start from, because it does not help when you want tacos.
2. **The fresh food is at the top, with how much of it the week uses.** Each meal that you add fills its bars. The reason: the owner said that this is one of the largest selling points of the plugin.
3. **The amount decides, and not the name.** A recipe saves a food when it uses a quarter of it or more. This changes the rule that each recipe with food to use soon comes first. The reason: a little butter must not bring a recipe to the top.
4. **A recipe that saves food can need up to 3 things from the store.** The reason: tacos need 3 things, but they save a full pack of beef.
5. **"Fill my week" adds a few meals with one tap, and you change what you do not want.** It counts, and it uses no AI. The reason: the plugin fills in each fact, and you check it. An option that was rejected: a list of proposals to accept one by one, because it is one more screen.
6. **The count, the meter, and the stickers go off the recipe card.** The tags and the servings are on the open card.
7. **Food past its date waits for an answer: "Still good?".** Until then, the plugin plans no meal to save it. The reason: "Fill my week" planned meals with milk that was two months past its date. An option that was rejected: old food is the most urgent fresh food, because only the cook can tell if it is good.
8. **The board counts packages as a meal takes them: the open package first.** The reason: the board counted the oldest package first, so it could say that you saved a jug while the pantry took from a different one. The rule of the pantry stays, because the owner decided it: decision 9 of the [simple pantry](../simple-pantry/decision-log.md).

## Choices that are not confirmed

- A tap on a fresh food shows only its recipes.
- The filter "Uses food soon" is gone, because the first group is the same.
- "Fill my week" adds 5 meals or fewer. It leaves out sides, snacks, desserts, and recipes with the tag "holiday".
- A meal that you take out does not come back with "Fill my week" until you leave the Recipes part.
- The order of the list does not change when you add a meal, so that no row moves under your thumb.
- "Still good" gives the food 3 days, and then the plugin asks again.
- "Gone" takes only the packages past their date out. "Undo" takes back the last answer.
- The questions show 2 foods first, and the date that passed last is at the top.
- Old food with no answer still counts as food of the pantry, for "Cook now" and for the shopping list.

## Further reading

- [Fresh food stories](../../features/v0.13.0/fresh-food-stories.md): each rule as a check.
- [Decision log: meal plan](../meal-plan/decision-log.md): why the ideas are in Recipes and not in the Plan.
