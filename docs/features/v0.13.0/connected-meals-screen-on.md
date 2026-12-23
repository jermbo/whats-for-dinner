---
title: Keep the screen on while you cook
summary: "Cook Mode keeps the screen on with a second method when the device refuses the first one, and tells you when the two fail."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Cook
depends-on: []
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Keep the screen on while you cook

# Keep the screen on while you cook

As the [cook](../../personas.md), I want the screen to stay on, so that I do not wake it with dirty hands.

## Requirements

1. With the setting "Keep the screen on", Cook Mode, the full meal, Cook day, and the list in the store keep the screen on
2. When the device refuses the wake lock, or takes it back, the plugin plays a silent video that you do not see
   - a. The video can start only after a touch, so the next touch starts it
3. When the two methods fail, "Get out" says "This device can let the screen go dark. Make the time of the screen longer in the settings of the phone."
4. The screen can go off again when you leave the last of these screens

## Acceptance criteria

1. GIVEN a phone whose screen goes dark after 30 seconds WHEN the cook opens Cook Mode, taps a step, and waits 2 minutes THEN the screen is on
2. GIVEN the same phone WHEN the cook goes to a different app and comes back THEN the screen stays on again after a touch
3. GIVEN a device that refuses the two methods WHEN the cook opens "Get out" THEN the page has the text of requirement 3

## Depends on

- Nothing.

## Architecture

- [Cook Mode](../../architecture/cook-mode.md): the two methods.
