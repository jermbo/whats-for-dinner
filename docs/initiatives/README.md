---
title: Initiatives
summary: "Each piece of work that the plugin had or can have, with a label that tells if it is built, and the version that has it."
parent: ../README.md
---

[Wiki](../README.md) / Initiatives

# Initiatives

An initiative is the discussion of one piece of work: the options, the decisions, and their reasons. This page lists each one, so that you can find why a part of the plugin is as it is.

## A label tells the state

The label is the field `status` of the decision log. The field `versions` names each version that has a part of the work.

| Label        | Meaning                                                                    |
| ------------ | -------------------------------------------------------------------------- |
| `idea`       | The discussion is open.                                                    |
| `planned`    | The scope is agreed, and the work is not complete.                         |
| `built`      | The plugin has it.                                                         |
| `wont-build` | You decided not to build it. The decision log keeps the reason.            |

A page of an initiative that is built does not change with the plugin. It tells what was true at that time. For the system of today, read the [architecture](../README.md#the-way-into-the-wiki).

## The initiatives

| Initiative                                                                          | Label   | Version         | What it decided                                                      |
| ----------------------------------------------------------------------------------- | ------- | --------------- | -------------------------------------------------------------------- |
| [Fresh food](fresh-food/decision-log.md)                                             | `built` | 0.13.0          | Food that goes bad comes first in the recipes.                       |
| [Connected meals](connected-meals/decision-log.md)                                   | `built` | 0.13.0          | A meal has sides, and a recipe can make food for a different recipe. |
| [Holiday planner](holiday-planner/decision-log.md)                                   | `built` | 0.11.0, 0.12.0  | An occasion with many dishes, guests, and a day to cook them.        |
| [Pantry fill](pantry-fill/decision-log.md)                                           | `built` | 0.10.0, 0.11.0  | A full shelf goes into the pantry fast, with a barcode scan.         |
| [Shop and Put away](shop-and-put-away/decision-log.md)                               | `built` | 0.9.0           | The look and the motion of a shopping trip.                          |
| [Meal plan](meal-plan/decision-log.md)                                               | `built` | 0.9.0           | A week that a new person understands with no explanation.            |
| [One system](one-system/decision-log.md)                                             | `built` | 0.9.0           | One look and one language of motion for all parts.                   |
| [Pantry bins](pantry-bins/decision-log.md)                                           | `built` | 0.7.0, 0.9.0    | Each place is a box with its lines, also on a wide screen.           |
| [Unit tests](unit-tests/decision-log.md)                                             | `built` | 0.8.0           | Which rules get a test, and why.                                     |
| [Style guide](style-guide/decision-log.md)                                           | `built` | 0.8.0           | One set of colours, sizes, and pieces.                               |
| [Simple pantry](simple-pantry/decision-log.md)                                       | `built` | 0.6.0           | A package has a level or a count, and an audit corrects it weekly.   |
| [Open choices of the first version](open-choices-of-the-first-version/decision-log.md) | `built` | 0.6.0, in part replaced | An answer for each choice that the first version made alone. |
| [One row for each package](one-row-for-each-package/decision-log.md)                 | `built` | 0.5.0, in part replaced | Two jugs of milk with two dates are two rows.                |
| [Brands and photos](brands-and-photos/decision-log.md)                               | `built` | 0.5.0           | A photo shows which package to take in the store.                    |
| [Recipe intake](recipe-intake/decision-log.md)                                       | `built` | 0.4.0           | A cookbook page or a family card becomes a recipe note.              |
| [Pantry onboarding](pantry-onboarding/decision-log.md)                               | `built` | 0.3.0           | The first open of the kitchen makes the folders and the places.      |
| [Shopping list](shopping-list/decision-log.md)                                       | `built` | 0.2.0           | A list with more than the meals, and a receipt with the prices.      |
| [One bar for each part](one-bar-for-each-part/decision-log.md)                       | `built` | 0.1.0, in part replaced | One bar to find, sort, and filter in each part.              |

## Further reading

- [Workflow](../standards/workflow.md): the steps that take an initiative from an idea to code.
