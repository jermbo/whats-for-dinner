# Check list: fresh food

This list tests the new Recipes part of version 0.13.0, on the phone. Each line has one action and what you must see. The text in brackets is the story and its criterion or requirement.

The stories are: 1 [See how much fresh food the week uses](../docs/features/v0.13.0/fresh-food-see-what-the-week-uses.md), 2 [Choose a recipe by what you can do](../docs/features/v0.13.0/fresh-food-choose-by-group.md), 3 [Fill the week with one tap](../docs/features/v0.13.0/fresh-food-fill-my-week.md), 4 [Say if old food is still good](../docs/features/v0.13.0/fresh-food-is-it-still-good.md).

## Before you start

- [ ] Restart Obsidian, so that it reads the new build.
- [ ] Take all meals out of the Plan.
- [ ] The dates of the test pantry are from October to December 2026. So the board starts empty, and all 12 foods are below it, in "Still good?". Part A brings them to the board.

## A. "Still good?"

- [ ] Open Recipes. The board says "No food goes bad in the next 5 days.", and there is no button "Fill my week". (4, req 5)
- [ ] "Still good?" shows 2 foods, Butter first, with "227 g · use by 1 Dec". (4, req 1)
- [ ] Tap "Show all 12". Tap "Still good" on Ground beef. It goes to the board with "3 days", and Beef tacos is the first recipe. (4, AC 2)
- [ ] Tap "Undo". The question is back, and the board is empty. (4, AC 4)
- [ ] Tap "Gone" on Ground beef. Open its card in Pantry: only the pack in the freezer is there. (4, AC 3)
- [ ] Do not close Obsidian. Go back to Recipes: "Undo" is not there any more, because you left the part. Give the beef a new pack in Pantry: 454 g, Fridge, with a date in 3 days.
- [ ] Back in Recipes, tap "Still good" on Spinach, Bananas, and Milk. They are on the board. (4, AC 2)

## B. The board

- [ ] "Fresh food" is at the top, with 4 foods. Ground beef has "454 g" and an empty bar. (1, AC 1)
- [ ] Answer "Still good" for Tortillas and Cheddar cheese too. The board shows 4 foods and "Show all 6". Tap it, and then tap "Show less".
- [ ] Tap "+" on Beef tacos. The bar of Ground beef fills to almost full, and it says "450 of 454 g". No recipe moves. (1, AC 2)
- [ ] Tap "Spinach" on the board. The line is ink, and the list has "With Spinach" with only Spinach omelette. Tap it again: all recipes are back. (1, AC 5)
- [ ] Type "taco" in the find field. The board goes, and Beef tacos is at the top. Clear the text: the board is back. (1, req 5)

## C. "Fill my week"

- [ ] Tap "✓" on Beef tacos to take it out. Go to Pantry and back to Recipes.
- [ ] Tap "Fill my week". The bars fill, and the board names the meals, with "Undo". (3, AC 1)
- [ ] Tap "Undo". The bars are empty, and the Plan has no meals. (3, AC 2)
- [ ] Tap "Fill my week" again. Take one of its meals out with "✓". If the button is there again, tap it: it adds a different meal. (3, AC 4)
- [ ] Tap the link with the number of meals in the week. The Plan opens with these meals. (3, req 5)
- [ ] Open Shop. The list has what these meals still need.

## D. The groups and the rows

- [ ] The groups are "Uses the most fresh food", "Cook now", "Get 1 or 2 things", and "Needs a real shop". (2, req 1)
- [ ] Garlic butter spaghetti says "Get parmesan". Thai green curry says "Get 5 things". (2, AC 3)
- [ ] Banana oat muffins says "Check salt". No row has a count, a red box, or "Ready". (2, req 4)
- [ ] Look at the longest rows. No text goes under "+" or under a different text, also with large text. (2, req 2 b)
- [ ] Open Beef tacos. The head has the tags and the servings. The rows start with what you must get. There is no count and no bar. (2, req 3)
- [ ] Set the sequence to "Best rating". The groups go, and the recipes with a rating have their stars. (2, req 3)
- [ ] Open Plan. A meal card with a lot of fresh food has "Uses …" as text that wraps inside the card. (2, req 4 a)

## E. On the desktop

- [ ] Make the tab wide. The foods of the board are in more than one column, and the recipes are too.
- [ ] Look at the board in the light and in the dark scheme. The bars are easy to see in both.
