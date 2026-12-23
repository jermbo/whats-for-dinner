---
title: Plan a party with no chart
summary: "Cook day has the schedule and the dishes, and no timeline."
parent: connected-meals-stories.md
updated: 2026-12-23
persona: Cook
depends-on: []
status: built
---

[Wiki](../../README.md) / [Features](../README.md) / [Connected meals stories](connected-meals-stories.md) / Plan a party with no chart

# Plan a party with no chart

As the [cook](../../personas.md), I want Cook day to show only what I use, so that a party is calm.

## Requirements

1. Cook day has the chips "Schedule" and one for each dish. "Timeline" is not there
   - a. This replaces the story [See the day on a timeline](../v0.12.0/cook-day-see-the-timeline.md)
2. The start times, "Running late", the alarm of a start, and the timers do not change
3. A saved session that showed the timeline opens on "Schedule"
4. You can cook and mark a dish of a party on any day before the party

## Acceptance criteria

1. GIVEN Cook day WHEN the cook looks at the chips THEN the first chip is "Schedule", and the next one is a dish
2. GIVEN an occasion in 5 days WHEN the cook taps "Cook" on a dish and finishes it THEN the dish has its mark

## Depends on

- Nothing.

## Architecture

- [Cook day](../../architecture/cook-day.md): the views of the screen.
