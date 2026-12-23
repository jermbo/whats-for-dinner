---
title: Cook Mode
summary: 'What occurs from the button "Cook" to a correct pantry: the pages of Cook Mode, the timers, and the record of the meal.'
parent: ../README.md
updated: 2026-12-23
---

[Wiki](../README.md) / Cook Mode

# Cook Mode

When you cook, your hands are dirty and your eyes are on the pan. So Cook Mode shows one thing at a time, in large type, with two large buttons. This page tells what its pages do, and what it writes when you finish.

## One page at a time

1. **Get out.** The ingredients, in the groups of the recipe, such as "Dry" and "Wet". You mark what is on the counter. A line that the pantry does not have shows "None", a line with too little shows "Low", and a line that the plugin cannot count shows "Check", as the [match](match.md) tells. [Made food](made-food.md) shows "You make it".
2. **The steps.** One page for each step, with its text and the ingredients that the text names.
3. **Done.** You confirm what you used. You can add a rating, a note, and a photo.

A dish of an [occasion](occasion.md) can have a scale, such as ×2. Cook Mode shows it at the top of each page. The amounts of "Get out" and of the steps stay as the recipe has them, because you know how to make two pies.

The two buttons do not move from page to page. A new page slides in from the side to which you go, and its piece of the bar fills from the left. "Update the pantry" and "Exit" close Cook Mode with a circle of paper from the button, as "Cook" opened it with a dark circle. On "Get out", "Back" closes Cook Mode, as "Exit" does: the thumb is already on it.

## The screen stays on

With the setting "Keep the screen on", the screen does not go dark in Cook Mode, in a [full meal](cook-a-meal.md), on [Cook day](cook-day.md), and on the stage Shop. There are two methods:

1. **The wake lock.** The plugin asks the device to keep the screen on. The device takes the lock back when you leave the app, so the plugin asks again when you come back.
2. **A silent video.** Some phones refuse the lock, or give it and go dark. A phone also stays on while a video plays. So the plugin plays a video with no picture and no sound, which you cannot see or touch. It records the video on the device at your next tap, because a page can start a video only after a touch.

The plugin changes to the video when the device refuses the lock. It also changes when the page went out of view with the lock on, and you did not touch the screen for 15 seconds before that: then the screen probably went dark by itself.

When the two methods fail, "Get out" says that this device can let the screen go dark.

## One dish of a full meal

"Cook" on a meal with more than one dish opens [all of them on one screen](cook-a-meal.md), and each one has its own Cook Mode. The last page of such a dish has only its food and "Done". The stars, the note, and the photo come one time, at the end of the meal.

## Cook Mode inside Cook day

On the day of an [occasion](occasion.md), "Cook day" shows Cook Mode for many dishes. Each dish that you opened keeps its own Cook Mode: its page, its counter, its choice of food, and its timers stay while another dish shows. "Exit" only leaves the dish: "Cook day" shows its schedule, and the dish stays open with its page and its timers, with no question. A dish ends alone, on its last page. Cook Mode tells "Cook day" its timers and where it is (its page and its number of steps), so that the chip and the row of the dish can show them. It also gives "Cook day" what a restart would lose: its page, its counter, its choice of food, and its timers. Cook day saves this on the device, and it gives it back when the dish opens again. A timer that ended while you were away says "Time is up". See [Cook day](cook-day.md#the-session-stays).

## Get out selects the food item

An ingredient such as "pasta" can fit two food items: elbow pasta and shell pasta. On "Get out", that line shows each of them that has a row with an amount that [compares](amounts.md) with the recipe, and the plugin selects one before you tap, so that the food is used wisely. Three rules decide, in this sequence. A rule that keeps one food item decides.

1. The food item with the earliest [use-by date](use-soon.md). A food item with no date comes last.
2. The food item that the recipe uses up: the recipe needs as much as the pantry has of it, or more.
3. The food item that the pantry has the most of.

The recipe needs 300 g of pasta. With 200 g of shell pasta and 2.3 kg of elbow pasta, the shell pasta is selected, so that no small rest stays in the cupboard. Tap the other one to change it. Until you tap, the line shows "Which one?", but "Next" works: the selected food item is usually correct, and you only check it. The last page uses the same options, so it takes the food out of the food item that you saw selected.

## What a step is

The format of a [recipe](recipes.md) does not define a step. So the plugin has its own rule: each item of a list in the instructions is a [step](steps.md). With no list, each paragraph is a step. The page shows the heading of the step, such as "Bake", when the recipe has one.

## A step can show how it must look

Each step page has a camera button. The photo goes into the vault at once, below its step in the [note](steps.md), so it stays when you close Cook Mode before the last page. The next time, the step page shows the best photo of the step, next to the text. With no best photo, it shows the newest.

A tap on the photo shows each photo of the step, the newest first. The view grows from the photo, and it covers only the card, so the two buttons of Cook Mode stay. The focus goes to "Close", and Escape also closes the view. Each one has a button "Best". A tap moves the mark to that photo, so a step has one best photo or none. A tap on the best photo takes the mark away.

## A step with a time has a timer

The step "Cook the onion for 5 minutes" shows a [timer](timers.md) of 5:00. The first time in the text counts. A timer continues when you go to a different step, and the top of the screen shows it there. When the time is up, the alarm rings until you tap "OK", or for one minute.

## The end makes the pantry correct

The [last page](end-of-a-meal.md) lists each ingredient that the plugin can count, with its amount. You take the mark off an ingredient that you did not use. Then "Update the pantry" does three things:

- It takes each amount out of its food item in the [pantry](pantry.md). The open package gives its food first, and then the package with the first use-by date.
- It adds a line below the heading "Cooked" of the recipe note: the date, the rating, your note, and the photo.
- It marks the meal as cooked in the [plan](plan.md), or the dish as ready in its occasion.

The photo from a phone is large, so the plugin makes it smaller, with no visible loss, before it goes into the folder `Photos` of the recipes folder.

## The note comes back

The next time that you cook this recipe, each page shows the note that you wrote.

## Further reading

- [Notes of the kitchen](notes-of-the-kitchen.md): why the plugin writes notes and has no database.
