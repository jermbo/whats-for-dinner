---
title: End of a meal
summary: "What the last page of Cook Mode writes: the food that goes out of the pantry, the rating, and the record in the recipe note."
parent: cook-mode.md
---

[Wiki](../README.md) / [Cook Mode](cook-mode.md) / End of a meal

# End of a meal

A pantry that is correct on Sunday is wrong on Monday, after one meal. Nobody corrects 9 rows after dinner. So the last page of [Cook Mode](cook-mode.md) does it with one button. This page tells what that button writes.

## You confirm, and the plugin counts

The last page lists each ingredient that the plugin can count, with its amount. You take the mark off an ingredient that you did not use. The ingredients that the plugin cannot count are in one line, "Not counted".

A meal with more than one dish has such a page for each dish, and one for the full meal, as [Cook a meal](cook-a-meal.md) tells. The rules below are the same.

## The open package gives first

A recipe asks for an amount, not for a package. So the plugin takes the amount from as many packages as it needs, in the sequence in which you use them:

1. An open package before a full one.
2. Then the package with the first [use-by date](use-soon.md). A package with no date is last.
3. Then the row that is higher in the table.

The omelette needs 3 eggs. The open carton with 4 eggs gives 3 and has 1 left. The new carton stays at 12.

A dish of an [occasion](occasion.md) with the scale ×2 takes two times each amount.

## The package gets its new level

- **A counted package** loses its count: 4 eggs less 3 is 1.
- **A measured package** gets the [level](level.md) that is nearest to what is left. A jug at 1/2 that gives one cup stays at 1/2.
- **A full jug that gave food** is 3/4 or less. If it rounded back to full after each cup, it would never change.
- **A jug with food in it** is 1/4 or more, so that food that is there does not show as gone.
- **An empty package** goes out of the [note](food-item-note.md).

A level is not exact, and that is OK: the weekly [audit](audit.md) corrects a small error.

The plugin takes the food from what the note has at that moment. When a write fails, the food goes back and the page stays open, so you can tap the button again.

## Food that the plugin cannot compare

The pasta asks for 1 onion, and the pantry has a bag of 1 kg. The plugin does not know the weight of one onion, so it does not change the bag. It marks the onions as food to check, and the audit shows them first.

## The recipe note gets a record

You can give stars, a note for the next time, and a photo. The plugin adds them below the heading "Cooked", at the end of the [recipe note](recipe-note.md):

```markdown
## Cooked

- 2026-10-11 · ★★★★☆ · Less curry paste for the children
  ![[Chicken curry 2026-10-11.jpg]]
- 2026-12-23 · ★★★★☆ · sides: [[Recipes/Refried beans|Refried beans]], Salad · Less salt
```

The newest stars are the rating of the recipe. The sides are chips in the [plan](plan.md) the next time.

In a meal with more than one dish, each recipe that you cooked gets a record with its stars. The note, the photo, and the sides go to the main dish. If you did not cook the main dish, the note and the photo go to the first recipe that you cooked.

## A photo gets smaller

A photo from a phone is 2 to 15 MB, and Obsidian Sync takes 5 MB or less on its Standard plan. So the plugin makes each photo about 1 MB, which is still sharp on a phone. It also removes the GPS location.

The photo goes into the folder `Photos` of the recipes folder. Its name tells what it shows: `Chicken curry 2026-10-11.jpg` for the meal, and `Chicken curry - step 3 2026-10-11.jpg` for a step. A name in use gets a number.

## The meal leaves the plan

The meal goes out of the [plan note](plan-note.md), with its sides. A dish of an occasion gets its mark in the [occasion note](occasion-note.md), and the plan does not change, also when the same recipe is a meal of the week.

## Further reading

- [Notes of the kitchen](notes-of-the-kitchen.md): why each of these changes is a change of a note.
