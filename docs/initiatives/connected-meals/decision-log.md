---
title: "Decision log: connected meals"
summary: "The options and the decisions for recipes that belong together: a meal with its sides, a recipe that makes food for a different recipe, and a list with no noise from salt and water."
parent: ../README.md
status: built
versions: [v0.13.0]
---

[Wiki](../../README.md) / [Initiatives](../README.md) / Decision log: connected meals

# Decision log: connected meals

You cook tacos with refried beans and Mexican rice, and gravy needs turkey stock. The plugin has one note for each recipe, and it does not keep the connection between them. This page records each decision that connects recipes, from the [plan](../../architecture/plan.md) to the stove. The new words are in the [glossary](glossary.md) of this initiative.

## The connection is lost at each step today

| Question                                       | The plugin today                                                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Where do you add a side?                       | Only on the card of a meal in the Plan, with the link "+ Side". The Recipes part has no such control.                |
| Does the plugin remember the sides?            | No. The sides leave the plan with the meal. The next time, you add each one again.                                   |
| What does "Cook" on a meal open?               | Only the main dish. Each side has its own "Cook".                                                                    |
| What occurs at the end of the main dish?       | The meal and all its sides leave the plan. The pantry loses only the food of the main dish.                          |
| What occurs at the end of a side?              | The pantry loses its food, but the side stays in the plan. So its food can come back on the list.                    |
| Can an ingredient be a different recipe?       | A link to it opens the note. But the match reads the link as a food, so the list says "buy turkey stock".            |
| Can Cook Mode show many dishes?                | Only on "Cook day" of an [occasion](../../architecture/occasion.md). A meal of the week cannot do it.                |
| How does a party plan its time?                | [Cook day](../../architecture/cook-day.md) counts back from one serve time on one day.                               |
| Which steps of a recipe does Cook Mode show?   | The steps up to the second heading of the instructions. The steps below that heading do not show.                    |
| Does the screen stay on?                       | No. Cook Mode asks the device for it, but the screen went dark in Cook Mode on two Android phones and one iPhone. The plugin does not tell you when the device refuses. |

## Salt and water fill the list today

| Question                                       | The plugin today                                                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Why is water on the list three times?          | The [match](../../architecture/match.md) compares full names. "Cold water", "lukewarm water", and "water" are three foods. |
| Why is a new name out?                         | [Intake](../../architecture/intake.md) makes a stub for each name that the pantry does not know. A stub has no row, so its food is missing. |
| What does the label "staple" do?               | It adds reminders. It does not keep a food off the list: a [staple](../../architecture/staples.md) that is low or out, and that a meal needs, goes on the list. |
| What joins two names?                          | The "other names" of a food item, or a tap on the chip "New" in intake. The list has no control for it.              |

## Decisions

### The meal and its sides

1. **A main dish has suggested sides: the dishes that you cooked with it before, with the last time first.** One tap adds a side to the meal. The plugin adds no side by itself, and you can add a different one. This adds to decision 7 of the [meal plan](../meal-plan/decision-log.md) log. The reason: tacos often have the same sides, but the choice depends on the mood of the day. Options that were rejected: sides that come with the main dish at once, because you must then remove what you do not want; and a separate note such as "Taco night", because it fixes one set of sides.
   - a. The record of a cooked meal names its sides, and the suggested sides come from these records. The reason: the record is in the recipe note already, so the plugin needs no second place for the same fact.
   - b. You can add the sides on the open card of a recipe that is in the week, and on the card of the meal in the Plan. The field stays open, so that three sides are three taps. The reason: the owner said that it is too hard to connect tacos, refried beans, and Mexican rice.
2. **A meal of the week has no day.** This confirms decision 6 of the [meal plan](../meal-plan/decision-log.md) log. The reason: you plan at a calm moment, and in a busy week you select from the options, so that you do not order food. A fixed day takes that choice away.

### The stove

3. **"Cook" on a meal opens the full meal: the main dish and each side.** You cook the dishes in any sequence, and you go from one to the other at any time. This changes decision 12b of the [meal plan](../meal-plan/decision-log.md) log. The reason: the dishes of a meal are on the stove at the same time, not one after the other. An option that was rejected: each dish with its own "Cook" only, as before.
4. **The food of a dish leaves the pantry when you mark that dish as done, with one tap.** The last page of the meal shows all the food that left, so that you can put a food back. This changes decision 12d of the [meal plan](../meal-plan/decision-log.md) log, and the page [End of a meal](../../architecture/end-of-a-meal.md). The reason: the plugin has its value only while the pantry and the kitchen agree, and you do not always get to the last page. An option that was rejected: take all the food on the last page, because the pantry is then wrong when you stop before it.
5. **The screen stays on in Cook Mode with a second method when the device refuses the first one, and Cook Mode tells you when the two fail.** The second method is a silent video that plays in the page. The reason: the screen went dark on three phones, and the plugin gave no sign of it.

### A recipe that makes food for a different recipe

6. **When a recipe needs food that a different recipe makes, and the pantry has none, the plugin plans to make it. You can change it to "Buy it" with one tap.** The gravy needs turkey stock, so the list has the ingredients of the stock. The reason: the owner prefers to cook it, but the mood and the time decide. Options that were rejected: always buy it; and a question each time.
   - a. The plugin finds the recipe by a link, or by its title. "2 cups turkey stock" finds the recipe "Turkey stock". The reason: the owner does not have to write a link.
   - b. What you make goes into the pantry, and the dish that needs it takes its part. What is left is a row of the pantry, so that the next recipe finds it.
7. **One note can hold a few recipes, and each one is a dish of its own on the stove.** A heading in the instructions with the name of a group of ingredients starts a recipe section, such as "Gravy". The reason: many recipes from the web are in this form. An option that was rejected: divide such a note into three notes, because it is work for you.
   - a. Food that a section makes, such as the stock for the gravy, is not on the list.
   - b. A numbered list below a later heading is steps too, and the page of the step shows its heading. Other text below a later heading, such as "Tips", is still not a step. The reason: a recipe with parts lost most of its steps, with no warning.

### Salt, water, and names

8. **Water is never on the list, and never out.** This changes the rule of the [match](../../architecture/match.md) page that only a row tells that a food is there. You can still add bottled water as an extra. The reason: water comes from the tap.
9. **A word that tells only the state of a food is not a part of its name.** Such words are "cold", "warm", "lukewarm", "room temperature", "melted", "softened", and "freshly ground" before pepper. The text of the recipe does not change. The reason: you buy the same butter, cold or not.
10. **For two names that can be one food, the plugin asks one time: "Same as Salt?".** "Same" makes "kosher salt" a different name of Salt, and "Different" is remembered too. The plugin asks only when one name ends with the name of a staple. The reason: the owner wants no second row for salt. An option that was rejected: the plugin decides by itself, because coconut milk is not milk.
11. **A staple with the kind "Seldom" does not go on the list by itself. Before you shop, a short group asks about the ones that your meals use: "Have it" or "Buy".** A staple with the kind "Often" or "Sometimes" goes on the list as before. The reason: you look at the salt in ten seconds, but you must not carry it through the store in your list each week. An option that was rejected: all staples stay off the list, because then no one tells you that the milk is out.

### The party

12. **The view "Timeline" of "Cook day" goes away. The start times, "Running late", the alarm of a start, and the timers stay.** This changes decisions 45, 54, 56, and 57 of the [holiday planner](../holiday-planner/decision-log.md) log, and the page [Cook day](../../architecture/cook-day.md). The reason: the owner cooked food for a party days before it, so a chart of one day was only noise. An option that was rejected: remove the start times and the alarm too.
13. **A dish of a party has no cook day.** You cook it on any day before the party, and its mark tells that it is ready. The reason is the reason of decision 2. An option that was rejected: a day for each dish, with the dishes in groups by day.

### How the work is done

14. **No prototype: the owner tests the features themselves.** The reason: the owner said that they can be asking the wrong questions, and that a real try tells more than an answer.
15. **The add flow of the pantry, the stages of the shop, and put away do not change, but for the staples.** The reason: the owner has no problem with them.

## Further reading

- [Decision log: meal plan](../meal-plan/decision-log.md): why a meal is a main dish with its sides.
