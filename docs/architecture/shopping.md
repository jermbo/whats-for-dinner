---
title: Shopping
summary: "How the plugin decides what is on the list, and how an item goes from the list, through the cart, into the pantry."
parent: ../README.md
---

[Wiki](../README.md) / Shopping

# Shopping

With no list, you buy what you have and you forget what you need. This page tells how the plugin decides what is on the list, and how an item goes from the list, through the cart, into the pantry.

## The list is the plan minus the pantry

The plugin adds up the ingredients of each meal of the [plan](plan.md), with its sides. Then it takes off what the [pantry](pantry.md) has. What is left is the list.

One meal needs 1 onion, and a second meal needs 2. The pantry has 1 onion. The list has one row: "Onion, 2".

Your dishes of an [occasion](occasion.md), such as Thanksgiving, add their food too, from 7 days before the date. The plugin adds the week and the occasion together before it looks at the pantry, so one onion does not count two times.

A meal can need food that the list does not show:

- **Water**, because it comes from the tap.
- **Food that you make.** The list has the ingredients of its recipe, as [made food](made-food.md) tells.
- **The food of a dish that you cooked.** It left the pantry already.
- **Food in a unit that does not [compare](amounts.md).** A meal needs 1 onion, and the pantry has 1 kg of onions. The plugin cannot tell if that is enough, so it does not ask for more.
- **Food in grams and in cups.** One meal needs 500 g of flour, and a second one needs 2 cups. The two come out of the same bag, so the plugin adds them before it compares.

## A low staple comes back in time

A [staple](staples.md) is food that you always want, such as eggs. When a meal needs a staple that is [low](level.md), the staple is on the list, also when the pantry has enough for that meal. The meal uses what is left, and you want eggs the day after too.

The pancakes need 1 egg, and the carton has 2 of 12. The list has the row "Eggs, 12".

A staple that you seldom buy, such as salt, is a question first: "Do you have these?".

## You add the extras

The meals do not know that you need bread or batteries. So you can put an item on the list yourself. Such an item is an extra, and there are three ways to add one:

- **Accept a [suggestion](suggestions.md).** The plugin shows the food that needs a look, such as food that is out, low, or [past its date](past-its-date.md).
- **Type a name** into the field "Add an item".
- **Tap "Add to the list"** on a food item in the Pantry part.

## A trip has three stages

| Stage      | Where you are            | What you do                                                      |
| ---------- | ------------------------ | ---------------------------------------------------------------- |
| 1 Extras   | At home, before the trip | You answer the questions, and you add the extras.                |
| 2 Shop     | In the store             | You put each item into the cart.                                 |
| 3 Put away | At home, after the trip  | You check each package, and it goes into the pantry.             |

You can open a stage at any time. The Shop part opens on "Extras" when something there waits for you and the cart is empty. In each other case, it opens on "Shop".

The extras and the cart are in one note, the [shopping note](shopping-note.md). Obsidian moves a note from one device to the other, so the phone and the computer show the same cart.

## In the store, one tap takes an item

In the store, you hold the phone in one hand and a basket in the other. So one tap on a row puts the item into the cart. A wrong tap costs nothing: "Undo" is under your thumb for 4 seconds, and later a tap on the item in the cart puts it back.

You look for a package on the shelf, not for a word. So a row starts with the photo of a [brand](brands.md). A tap on the photo shows each brand of the item. When you take one, "In cart" on its large photo keeps the brand for put away.

You see batteries that are not on the list. Type the name into the find field, and one tap puts them into the cart.

An item stays in the cart when its meal goes out of the plan. You took the item, so you must put it away.

## A row shows what you usually buy

The meals need 3 eggs, but the store sells a box of 12. So a row shows the newest amount from your [receipts](receipt.md), if that is enough for the meals. If it is not, the row shows what the meals need. With no receipt, a staple shows one package, or more when the meals need more.

A row also shows the regular price: the newest price with no sale mark. The cart adds the prices up: "About 9.40 in the cart · 14.18 in all". It is "about", because each price is for the amount on its receipt.

## The list can follow the store

You walk through a store in the same order each time, so your last trip is the best map. When you select the store, "Store order" puts each item where it was the last time that you bought it there. An item that you never bought there comes last. You can also see the list from A to Z, or by meal.

## At home, the cart goes into the pantry

[Put away](put-away.md) shows each package of the cart with its amount, its place, its use-by date, and its price filled in. You check them, and the food goes into the pantry. The extras that you did not buy stay on the list for the next trip.

## Further reading

- [Match](match.md): how an ingredient finds its food item in the pantry.
