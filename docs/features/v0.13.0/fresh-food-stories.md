---
title: Fresh food stories
summary: "The user stories of version 0.13.0 for a recipe list that starts from the food that goes bad: the board, the groups, and Fill my week."
parent: ../README.md
updated: 2026-12-23
---

[Wiki](../../README.md) / [Features](../README.md) / Fresh food stories

# Fresh food stories

You plan the week, and the spinach has one day left. These stories put such food at the top of the Recipes part, and they make the list calm.

## The stories

| Story                                                                                | Persona | Depends on | Status  |
| ------------------------------------------------------------------------------------ | ------- | ---------- | ------- |
| 1. [See how much fresh food the week uses](fresh-food-see-what-the-week-uses.md)     | Planner | Nothing    | `built` |
| 2. [Choose a recipe by what you can do](fresh-food-choose-by-group.md)               | Planner | Story 1    | `built` |
| 3. [Fill the week with one tap](fresh-food-fill-my-week.md)                          | Planner | Story 1    | `built` |
| 4. [Say if old food is still good](fresh-food-is-it-still-good.md)                    | Planner | Story 1    | `built` |

## The test data

The pantry and the recipes of the test vault, on 20 October 2026. On a later day, more food is past its date, so "Still good?" has more lines and the board has fewer. The [check list](../../../test-vault/Fresh%20food%20check%20list.md) works on each day.

## Further reading

- [Decision log: fresh food](../../initiatives/fresh-food/decision-log.md): the reason for each rule.
