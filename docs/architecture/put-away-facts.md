---
title: Facts of an item
summary: "The six facts of an item at put away: what the plugin fills in for each one, why a sale price is never the start, the price of each brand, and where each fact goes."
parent: put-away.md
---

[Wiki](../README.md) / [Shopping](shopping.md) / [Put away](put-away.md) / Facts of an item

# Facts of an item

At [put away](put-away.md), you have the bag and the paper receipt in your hand. It is the only moment in which you know what you bought and what you paid. This page tells which facts the plugin fills in, and how it keeps your work to a check.

## Six facts, and two places for them

| Fact        | Where it goes                                          |
| ----------- | ------------------------------------------------------ |
| Amount      | The row of the food item, and the receipt.             |
| Place       | The row of the food item, and the receipt.             |
| Use-by date | The row of the food item, and the receipt.             |
| Price       | The receipt only. It is what you paid for one package. |
| "Sale"      | The receipt only.                                      |
| Brand       | The receipt only.                                      |

The pantry has the state of now, and the [receipt](receipt.md) has the history. So a price is in no food item note.

## The plugin fills in, and you correct

You usually buy the same box of eggs, for about the same price, and you put it in the same place. So each fact starts from the last receipt that has the item.

| Fact        | From the last receipt                       | With no such fact                                                    |
| ----------- | ------------------------------------------- | -------------------------------------------------------------------- |
| Amount      | The size of the package that you bought.    | The amount on the list, then the size of the newest package, then 1. |
| Place       | The place where you put it.                 | The place of its first row, then the place for new food of the [settings](settings.md). |
| Use-by date | Today, plus the days that the food had then. | Empty.                                                              |
| Price       | The newest price with no sale mark.         | Empty.                                                               |
| "Sale"      | Off.                                        | Off.                                                                 |
| Brand       | The brand that you took in the store, then the brand of the last receipt. | The only [brand](brands.md) of the food item, then no brand. |

A fact that you do not change goes into the receipt as it is, because your check is the confirmation.

You bought 12 eggs on 4 October, with the use-by date 25 October. That is 21 days. On 13 October, the line of the eggs starts with 12, "Outside fridge", and the date 3 November.

## The amount must count in the pantry

Oats count in grams. An old receipt says "1" for a bag of oats. If the plugin used that "1", it could not add it to 50 g, and the oats would stay low after the trip. So an amount of a receipt counts only when it has the kind of unit that the food item has. If it does not, the line starts from the next source in the table.

For the same reason, the size needs a unit of the [unit list](amounts.md#the-units-of-a-package-size), or it is a plain count. With "1 bag" or "1 gall", the line asks "Select a size", and "Put away" waits. You give the weight or the volume from the label.

An item that does not go into the pantry, such as batteries, needs no such check.

## A sale price is never the start

A sale ends. If the plugin proposed the price of a sale, a quick check would put it into the next receipt, and the history would show a price that you did not pay. So "Sale" starts off each time, and the price skips each row with a sale mark.

Eggs cost 3.99 on 28 September, and 3.49 on sale on 4 October. The next time, the price starts at 3.99. Eggs that you bought only on sale start with no price.

## Each brand has its own price

Brand A costs 2.49, and Brand B costs 1.99. So the price is the newest regular price of the selected brand. A brand with no price yet starts from the newest regular price of any brand. When you select a different brand, the price changes with it, but a price that you typed stays.

## One line is one package

The list asks for the amount that the meals need, but you carry packages. So the plugin divides the amount on the list by the size of the last package, and rounds up. "Milk, 1 1/2 gal" and a last size of 1 gal give 2 lines of 1 gal. If the two do not compare, the item has 1 line.

Each line becomes a new row in the [food item note](food-item-note.md), and the package is full. A line never adds to a row that you have: the new jug of milk is a second row, because the two jugs spoil on different days.

## A price is a number

A price has no currency. A point or a comma is its decimal mark, and the receipt shows 2 decimals: "0.5" is "0.50". A text that is not a number counts as a missing price, and a missing price does not stop "Put away".

## Further reading

- [Level](level.md): when a food item is low.
