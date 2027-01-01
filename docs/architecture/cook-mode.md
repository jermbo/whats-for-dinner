---
title: Cook Mode
summary: 'What occurs from the button "Cook" to a correct pantry: the pages of Cook Mode, the timers, and the record of the meal.'
parent: ../README.md
---

[Wiki](../README.md) / Cook Mode

# Cook Mode

When you cook, your hands are dirty and your eyes are on the pan. So Cook Mode shows one thing at a time, in large type, with two large buttons that stay in one place. This page tells what each of its pages does for you.

## One page at a time

| Page        | What you do                                                                                  |
| ----------- | -------------------------------------------------------------------------------------------- |
| Get out     | You put the ingredients on the counter, in the groups of the recipe, such as "Dry" and "Wet". |
| Each step   | You read one step, with the ingredients that its text names.                                 |
| Done        | You confirm what you used, and you can add stars, a note, and a photo.                       |

"Get out" also warns you before you start: a line says if the pantry has none of the food, has too little, or cannot count it. The [match](match.md) decides that.

The note that you wrote the last time is on each page before the last one. So you see "Less curry paste" before you add the curry paste.

## "Get out" selects the food item

An ingredient such as "pasta" can fit two food items: elbow pasta and shell pasta. The plugin selects one before you tap, so that you waste less. Three rules decide, in this sequence, until one food item is left:

1. The food item with the earliest [use-by date](use-soon.md).
2. The food item that the recipe uses up.
3. The food item that the pantry has the most of.

The recipe needs 300 g of pasta. The pantry has 200 g of shell pasta and 2.3 kg of elbow pasta, with no dates. The plugin selects the shell pasta, so that no small rest stays in the cupboard.

The line asks "Which one?" until you tap, but you do not have to answer. The selection is usually correct, and the last page takes the food out of the same food item.

## A step has what you need at the stove

The plugin finds the [steps](steps.md) in the text of the recipe. A step with a time, such as "Cook the onion for 5 minutes", has a [timer](timers.md), which continues when you go to a different step.

A step can also show how the food must look. You take a photo while you cook, and the next time, the page of that step shows it. The photo goes into the recipe note at once, so it stays when you close Cook Mode early. With more than one photo, you can mark the best one. With no mark, the newest one shows.

## The last page makes the pantry correct

"Update the pantry" takes the food that you used out of the [pantry](pantry.md), and it adds the meal to the record of the recipe. The [end of a meal](end-of-a-meal.md) tells the rules.

## Many dishes at the same time

Each dish has its own Cook Mode. When you cook a [full meal](cook-a-meal.md), or many dishes on [Cook day](cook-day.md), you go from one dish to the other, and each one keeps its page and its timers.

A dish of an [occasion](occasion.md) can have a scale, such as ×2. Cook Mode shows the scale, but the amounts stay as the recipe has them, because you know how to make two pies. The pantry loses two times the food.

## The screen stays on

A dark screen is of no use when your hands are dirty. So with the setting "Keep the screen on", the plugin has two ways to stop it:

1. **It asks the device** to keep the screen on.
2. **It plays a silent video** that you cannot see. Some phones refuse the first way, or accept it and go dark. But a phone stays on while a video plays.

When the two ways fail, "Get out" tells you to make the screen time longer in the settings of the phone.

## Further reading

- [Notes of the kitchen](notes-of-the-kitchen.md): why the plugin writes notes and has no database.
