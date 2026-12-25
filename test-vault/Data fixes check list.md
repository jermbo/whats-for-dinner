# Check list: the data fixes

This list tests the fixes of the data bugs from the audit of 2026-12-24. The unit tests check the rules. This list checks what only the kitchen can show. Each line has one action and what you must see.

## Before you start

- [ ] The build made `main.js` again. Put the plugin off and on, or restart Obsidian.
- [ ] Do this list on the desktop. To make a write fail, lock the note: select it in Finder, choose File > Get Info, and tick "Locked".

## A. The card does not bring food back

- [ ] Open the card of Milk in the Pantry. Move the jug at 1/4 to 1/2, and do not tap "Done". In a second tab, change `Use by` of the full jug in `Larder/Pantry/Milk.md` to one day later. Tap "Done". The first jug is at 1/2, and the second jug keeps the new date.
- [ ] Open the card of Eggs. Change the open carton, and do not tap "Done". In a second tab, delete the row of that carton in `Larder/Pantry/Eggs.md`. Tap "Done". The carton does not come back, and the full carton stays.

## B. A second try does not count two times

- [ ] Lock `Recipes/Spinach omelette.md`. Cook it to the last page, and tap "Update the pantry". A notice shows "The meal is not saved.", and the eggs in `Larder/Pantry/Eggs.md` are as before. Unlock the note, and tap the button again. The eggs are 3 less, and not 6.
- [ ] Put milk and eggs in the cart, and open "Put away". Lock `Larder/Pantry/Milk.md`. Tap "Put away" on the eggs, and then on the milk. The eggs go in. For the milk, a notice shows, and its line stays. Unlock the note, and tap "Put away" on the milk again. The milk has one new row, and the eggs have one new row.
- [ ] Cook a meal with a side from the Plan. Mark one dish as cooked. Lock the note of the main recipe, and finish the meal. A notice shows. Unlock the note, and finish again. The food of the dish left the pantry one time.

## C. Your text stays

- [ ] In `Larder/Pantry/Rice.md`, write a table of your own above the packages, with the columns `Water` and `Time`. Change the rice on its card. Your table is as you wrote it.
- [ ] Make a note in `Recipes` with a list of ingredients, a line `---` above it, and steps. Tap "Convert", and then "Save". The recipe has all its ingredients.
- [ ] Open "Edit" on Pancakes, and change the title. In a second tab, add a line below its steps. Tap "Save". A notice tells that the note changed, and the line is there. Tap "Save" again. The note has the text of your edit.
- [ ] Add the tag `one_pot` to a recipe, and tap "Save". The recipe shows all its tags.
