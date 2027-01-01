# Check list: connected meals

This list tests the eight stories of version 0.13.0, on the phone. Each line has one action and what you must see. The text in brackets is the story and its criterion.

The stories are: 1 [Add the sides that you cooked before](../docs/features/v0.13.0/connected-meals-suggested-sides.md), 2 [Cook the full meal on one screen](../docs/features/v0.13.0/connected-meals-cook-the-full-meal.md), 3 [Finish each dish and then the meal](../docs/features/v0.13.0/connected-meals-finish-the-dishes.md), 4 [Make the food that a recipe needs, or buy it](../docs/features/v0.13.0/connected-meals-make-or-buy.md), 5 [Cook a note that has a few recipes](../docs/features/v0.13.0/connected-meals-recipes-in-one-note.md), 6 [Keep salt and water off the list](../docs/features/v0.13.0/connected-meals-short-list.md), 7 [Keep the screen on while you cook](../docs/features/v0.13.0/connected-meals-screen-on.md), 8 [Plan a party with no chart](../docs/features/v0.13.0/connected-meals-no-timeline.md).

Do the parts in this sequence: a later part uses the meals of an earlier one. The most important parts are C and D.

## Before you start

- [ ] Restart Obsidian on the phone, so that it reads the new build. The plugin has the version 0.13.0.
- [ ] The folder `Recipes` has six new recipes: Refried beans, Mexican rice, Skillet cornbread, Turkey stock, Turkey gravy, and Thanksgiving turkey.
- [ ] `Meal plan.md` has no beef tacos, no turkey, and no gravy.

## A. Tacos with two sides

- [ ] In Recipes, open Beef tacos and add it to the week. The open card now has "+ Side". (1, AC 4)
- [ ] Tap "+ Side", type "refried", and tap Refried beans. The side is on the card, and the field is still open. (1, AC 3)
- [ ] Type "mexican" and tap Mexican rice. Then type "Salad" and tap `Add "Salad"`. Tap "Done". (1, AC 3)
- [ ] Open Plan. The card of Beef tacos has the same three sides, and no side has "Cook". (1, AC 4; 2, req 6)

## B. The list with no water and no second salt

- [ ] Open Shop, and then "Extras". "Same food?" has Flaky salt and Kosher salt, each with "Same as Salt" and "Different". (6, AC 2)
- [ ] Tap "Same as Salt" on Kosher salt. The line goes, and `Larder/Pantry/Salt.md` has `Kosher salt` below `aliases`. (6, AC 3)
- [ ] Tap "Same as Salt" on Flaky salt. The group "Same food?" is gone.
- [ ] Open "Shop". The list has cumin, pinto beans, and tomato paste. It has no water and no salt. (6, AC 1 and 3)
- [ ] Add Skillet cornbread to the week. "Extras" has "Do you have these?" with Sugar, and the list has no sugar. (6, AC 4)
- [ ] Tap "Buy" on Sugar. The list has Sugar. Take it off the list with its ✕. The question is there again. (6, AC 5)
- [ ] Tap "Have it" on Sugar. The question is gone, and the list has no sugar. (6, AC 6)
- [ ] Open Skillet cornbread and tap "Cook". The four step pages show "Mix", "Mix", "Bake", and "Bake" above the text. No page has "Eat it on the same day". Tap "Exit". (5, AC 4 and 5)

## C. Cook the full meal

- [ ] In Plan, tap "Cook" on Beef tacos. The chips are "Meal", "Beef tacos", "Refried beans", and "Mexican rice". Salad is in the list with no check. (2, AC 1)
- [ ] Open Mexican rice, go to step 3, and start its timer of 18 minutes. Tap the chip "Beef tacos". The chip "Mexican rice" shows the time that is left. (2, AC 3)
- [ ] Go to step 2 of the beef tacos. Tap the chip "Mexican rice", and then "Beef tacos". Step 2 shows. (2, AC 2)
- [ ] Tap "Exit" in the dish. "Meal" shows, with "Step 2 of 5" and "Continue" on Beef tacos.
- [ ] Tap "Exit" again. The Plan shows. Tap "Cook" on Beef tacos: everything is where you left it, and the timer continued. (2, AC 4)
- [ ] Close Obsidian fully, and open it again. "Cook" on Beef tacos still has step 2.

## D. Finish the dishes, and look at the pantry

- [ ] Look at Rice in the Pantry, and remember its amount. Then tap "Cook" on Beef tacos.
- [ ] Tap the round check of Mexican rice. Its name is struck, and it says "Cooked". (3, AC 2)
- [ ] Leave the screen and look at Rice in the note `Larder/Pantry/Rice.md`: a package went down. The line of the side in `Meal plan.md` ends with `· cooked`. (3, AC 1 and 2)
- [ ] Go back, and tap the check again. The rice has the amount of before, and `· cooked` is gone. (3, AC 3)
- [ ] Open Refried beans, go to the last page, and tap "Done". The overview shows the beans as "Cooked". (3, AC 1)
- [ ] Open Shop. The list has no pinto beans now. (3, AC 1 b)
- [ ] Back in the meal, finish Beef tacos with "Done". Tap "Finish the meal". The page says "Not cooked: Mexican rice". (3, AC 5)
- [ ] Take the check off one food, such as the olive oil. Give stars to the two recipes, and tap "Finish". The meal leaves the Plan. That food is in the pantry as before. (3, AC 4)
- [ ] The last line of `Recipes/Beef tacos.md` names Refried beans and Salad after `sides:`, and not Mexican rice. `Recipes/Refried beans.md` has its own line with its stars. (3, AC 5 a)

## E. The sides come back

- [ ] Add Beef tacos to the week again. The card has the chips "+ Refried beans" and "+ Salad". (1, AC 1)
- [ ] Tap "+ Refried beans". The side is there, and its chip is gone. (1, AC 2)

## F. The gravy that needs a stock

- [ ] Add Turkey gravy to the week. Its card in Plan has the line "Turkey stock", "You make it, for Turkey gravy", with "Buy it". (4, req 2)
- [ ] The list has turkey bones, and no turkey stock. (4, AC 1)
- [ ] Tap "Buy it". The list has turkey stock, and no turkey bones. (4, AC 2)
- [ ] Tap "Make it", and then "Cook". The dishes are Turkey stock and Turkey gravy.
- [ ] Open Turkey stock and go to the last page. The field has "8 cups". Tap "Done". The Pantry has Turkey stock with 8 cups. (4, AC 3)
- [ ] Finish Turkey gravy. The Pantry has less turkey stock: 2 cups went out. (4, AC 4)

## G. One note with three recipes

- [ ] Add Thanksgiving turkey to the week. The list has turkey, and no turkey stock. (5, AC 3)
- [ ] Tap "Cook". The chips are "Meal", "Turkey", "Stock", and "Gravy". (5, AC 1)
- [ ] Open Gravy. "Get out" has butter, flour, and turkey stock with the sticker "You make it". (5, AC 2)
- [ ] In Recipes, tap "Edit" on Thanksgiving turkey. The steps have the lines "Turkey:", "Stock:", and "For the gravy:". Tap "Save". The note still has its headings and "Tips". (5, req 5)

## H. The screen stays on

Set the time of the screen of the phone to 30 seconds. Do this part on each phone, and write the result down.

- [ ] Open a dish, tap "Step 1", and put the phone on the table for 2 minutes. The screen is on. (7, AC 1)
- [ ] If the screen went dark: wake the phone, tap two or three times in Cook Mode, and wait 2 minutes again. The plugin changed to its second method, so the screen is on now.
- [ ] Go to a different app and come back. Tap one time. The screen stays on. (7, AC 2)
- [ ] If the screen still goes dark, open "Get out", and look for the text "This device can let the screen go dark." Tell me the phone, and if the text was there. (7, AC 3)
- [ ] Play music on the phone, and then cook. Tell me if the music stops. The second method can do that.

## I. The party

- [ ] In `Larder/Occasions/Thanksgiving 2026.md`, set the `date` to a day of the next week.
- [ ] Open Thanksgiving 2026 and tap "Cook day". The first chip is "Schedule", and the next chip is a dish. There is no "Timeline". (8, AC 1)
- [ ] Add Turkey gravy as a dish of yours. If you used up all turkey stock, "Also to make" has Turkey stock with "Add as a dish" and "Buy it". (4, req 5)
