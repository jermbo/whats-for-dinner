---
title: Pantry
summary: "How the plugin knows what you have: one note for each food item, one row for each package, one line for each place, and one level for each food."
parent: ../README.md
---

[Wiki](../README.md) / Pantry

# Pantry

The pantry is the center of the plugin. The plan, the shopping list, and the sequence of the recipes all start from it. This page tells how the pantry holds your food, and how it stays correct.

## The place is what you forget

You have rice in the kitchen and more rice downstairs. In the store, you think only of the kitchen, and you buy rice again. So the pantry does not keep one number for rice. It knows how much rice is in each place.

You name the places in the [settings](settings.md), before food is there.

## A food item is a note, and a package is a row

Each food is one note in the pantry folder: `Rice`, `Eggs`, `Elbow pasta`. This is a [food item](food-item-note.md). Its note has a table with one row for each package: a half jug of milk until 22 October, and a new jug until 29 October. Two jugs are two rows, because they spoil on different days.

A row has its place, its size, its [use-by date](use-soon.md), and what is left. What is left is a [level](level.md), such as 1/4, or a count, such as 4 of 12 eggs.

## You see the food of each place

The Pantry part shows one place after the other, with one line for each food in it. Eight cans of beans are one line: "3.2 kg · 8 packages". So you see what is in the outside fridge, and you do not have to go there.

The bar of a line has one part for each package, so two jugs of milk look like two jugs. The packages of this place are dark. The packages of other places are grey, so you also see that there is more milk in the freezer.

## A tap on a line corrects it

A line opens as a [card](card.md), where you drag each package to what you see. The card also adds a package, and it opens the form with the other names, the [staple](staples.md) label, and the [brands](brands.md) of the food item.

## A full shelf goes in fast

At a shelf, you hold a can in one hand. If each can needs a form, you stop after ten. So "Add to pantry" fills in what it can, and it stays open for the next can:

1. **You scan the barcode**, or you type the name. The plugin finds the food item, the brand, and the size. A new barcode gets them from the product database.
2. **You check the facts.** The place is where the newest package of that food is. A new food goes where the last one went. A tap corrects a fact, such as 4 cans in place of 1.
3. **You select the use-by date** as a time, such as "1 year", because that is close enough for food on a shelf. "Correct" adds the packages.

The camera is ready again at once, because the plugin writes the note behind the next scan. For a second can with the same barcode, "Same date" is on already, so that can is one scan and one tap.

The scan needs a device with a barcode reader, such as an Android phone or a Mac. On an iPhone, you type the name or the digits of the barcode.

## The level tells you when to buy

A food item is low when one package is left, and that package is at 1/4 or less. Then its bar is amber.

A food item with no package is out. It stays in view in its own group, "Out", so that you buy it again.

## The pantry does not assume

The plugin counts only what a row tells. It does not assume that you have salt because each kitchen has salt. A row can also have a text that is no amount, such as "tap" for water. Then the food is there, but the plugin cannot count it.

## Three ways in and out

Each of these writes the note of the food item, so the pantry stays correct:

- **You.** You add food, you correct a line, or you walk each place in the weekly [audit](audit.md).
- **A shopping trip.** At the end of [Shopping](shopping.md), your cart goes into the pantry.
- **A meal.** At the end of [Cook Mode](cook-mode.md), the plugin takes the ingredients out.

## Further reading

- [Recipes](recipes.md): how the pantry decides which recipe comes first.
- [Notes of the kitchen](notes-of-the-kitchen.md): why each change goes through a note.
