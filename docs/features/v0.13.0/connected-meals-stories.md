---
title: Connected meals stories
summary: "The user stories of version 0.13.0 for a meal with all its dishes: suggested sides, one screen to cook the full meal, food that you make, a note with a few recipes, and a list with no salt and water."
parent: ../README.md
updated: 2026-12-23
---

[Wiki](../../README.md) / [Features](../README.md) / Connected meals stories

# Connected meals stories

Tacos come with refried beans and Mexican rice, and gravy needs turkey stock. These stories keep such dishes together, from the plan to the stove, and they take the noise out of the list.

## The stories

| Story                                                                                      | Persona | Depends on | Status  |
| ------------------------------------------------------------------------------------------ | ------- | ---------- | ------- |
| 1. [Add the sides that you cooked before](connected-meals-suggested-sides.md)              | Cook    | Nothing    | `built` |
| 2. [Cook the full meal on one screen](connected-meals-cook-the-full-meal.md)               | Cook    | Story 1    | `built` |
| 3. [Finish each dish and then the meal](connected-meals-finish-the-dishes.md)              | Cook    | Story 2    | `built` |
| 4. [Make the food that a recipe needs, or buy it](connected-meals-make-or-buy.md)          | Planner | Story 3    | `built` |
| 5. [Cook a note that has a few recipes](connected-meals-recipes-in-one-note.md)            | Cook    | Story 2    | `built` |
| 6. [Keep salt and water off the list](connected-meals-short-list.md)                       | Shopper | Nothing    | `built` |
| 7. [Keep the screen on while you cook](connected-meals-screen-on.md)                       | Cook    | Nothing    | `built` |
| 8. [Plan a party with no chart](connected-meals-no-timeline.md)                            | Cook    | Nothing    | `built` |

## The test data

The recipes Refried beans, Mexican rice, Turkey stock, Turkey gravy, and Thanksgiving turkey of the test vault. The [check list](../../../test-vault/Connected%20meals%20check%20list.md) has each step.

## Further reading

- [Decision log: connected meals](../../initiatives/connected-meals/decision-log.md): the reason for each rule.
- [Spec: connected meals](../../initiatives/connected-meals/spec.md): the scope.
