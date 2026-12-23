---
title: Cook the full meal on one screen
summary: "The cook opens a meal, sees each of its dishes, and goes from one to the other while each dish keeps its page and its timers."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Cook
depends-on: [connected-meals-suggested-sides.md]
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Cook the full meal on one screen

# Cook the full meal on one screen

As the [cook](../../personas.md), I want one screen for all dishes of a meal, so that I can stir the beans while the rice has its timer.

## Requirements

1. "Cook" on a meal with more than one dish opens the full meal
   - a. The dishes are the food that you make for the meal first, then the main dish, then the sides
   - b. A meal with one dish opens in Cook Mode, as before
   - c. "Cook" on a recipe that is in the week opens the same meal
2. The screen has a row of chips: "Meal", and one chip for each dish that is not done
   - a. A chip shows the running timer of its dish
3. "Meal" shows each dish with a check, its name, and "Cook", or "Continue" for a dish that is open
   - a. A dish that is open shows where it is, such as "Step 2 of 5"
   - b. A side with only a name has no "Cook" and no check
4. A dish keeps its page, its counter, and its timers when the cook shows a different dish
5. "Exit" keeps the session on this device. "Cook" on the meal brings it back
   - a. "Exit" in a dish shows "Meal"
   - b. The session ends with the meal, with "Remove" on the meal, or after 36 hours
6. A side in the Plan has no "Cook" of its own

## Acceptance criteria

1. GIVEN the beef tacos with the sides Refried beans, Mexican rice, and "Salad" WHEN the cook taps "Cook" THEN the chips are "Meal", "Beef tacos", "Refried beans", and "Mexican rice"
2. GIVEN step 2 of the beef tacos WHEN the cook taps the chip "Mexican rice" and then "Beef tacos" THEN the beef tacos show step 2
3. GIVEN a timer in the Mexican rice WHEN the cook shows the beef tacos THEN the chip "Mexican rice" shows the time that is left
4. GIVEN step 2 of the beef tacos WHEN the cook taps "Exit" two times and then "Cook" on the meal THEN the beef tacos show step 2
5. GIVEN the spinach omelette with no side WHEN the cook taps "Cook" THEN Cook Mode opens with no chips

## Depends on

- [Add the sides that you cooked before](connected-meals-suggested-sides.md): the sides of a meal.

## Architecture

- [Cook a meal](../../architecture/cook-a-meal.md): the screen and its session.
- [Cook Mode](../../architecture/cook-mode.md): the pages of a dish.
