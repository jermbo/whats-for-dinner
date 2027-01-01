---
title: "Spec: connected meals"
summary: "What the plugin does for recipes that belong together, from the plan to the stove, and for a list with no salt and water."
parent: decision-log.md
status: agreed
---

[Wiki](../../README.md) / [Initiatives](../README.md) / [Decision log: connected meals](decision-log.md) / Spec

# Spec: connected meals

## The problem

A meal is more than one recipe, but the plugin has one note for each recipe and loses the connection. You add the sides again each time, you cook each dish alone, and the pantry loses only the food of the main dish. A recipe that needs stock says "buy stock". The shopping list has water three times. And the screen goes dark while you cook.

## The solution

A meal keeps its dishes together. The plugin suggests the sides from your last meals, plans the food that you can make, and cooks the full meal on one screen. Each dish takes its food out of the pantry when it is done. The list leaves out what you never buy, and asks about the rest one time.

## In scope

1. Suggested sides on the open card of a recipe and on the card of a meal (decision 1).
2. One screen that cooks the full meal, with a chip for each dish (decision 3).
3. "Done" for each dish, and a last page for the meal with the food, the stars, the note, and the photo (decision 4).
4. A second method to keep the screen on, and a text when the device refuses the two (decision 5).
5. Food that a different recipe makes: made by default, with "Buy it" (decision 6).
6. A note with a few recipes: a dish for each recipe section, and all numbered steps (decision 7).
7. Water off the list, and words of state out of the names (decisions 8 and 9).
8. The question "Same as Salt?" in Extras and in intake (decision 10).
9. The question about seldom staples in Extras (decision 11).
10. Cook day with no timeline (decision 12).

## Out of scope

- A day for a meal of the week, or for a dish of a party (decisions 2 and 13).
- A change of the add flow of the pantry, the stages of the shop, or put away (decision 15).
- One list of the food to get out for all dishes of a meal.
- A change of the amounts when you cook a meal two times as large.

## What changes in the system

| Part          | The change                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------- |
| Recipe note   | A record of "Cooked" can name the sides. The format of the recipe does not change.                  |
| Plan note     | A meal and a side can have the word "cooked". A meal can have lines for made food: "make" or "buy". |
| Food item     | Two uses of properties: the other names get a name from the question, and "different-from" keeps a "Different". |
| Occasion note | A property "buy" has the made food that you buy for the party.                                      |
| This device   | A cook session for a meal, as Cook day has one.                                                     |

## How you test it

The check list "Connected meals check list" in the test vault has each step. The phones must tell if the screen stays on, because no test on a computer can show it.

## Further reading

- [Decision log: connected meals](decision-log.md): the reason of each point.
