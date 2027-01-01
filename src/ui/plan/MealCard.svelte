<script lang="ts">
	import type { Kitchen } from '../../kitchen-state.svelte';
	import { dishesOf } from '../../plan/dishes';
	import type { Meal } from '../../plan/types';
	import { typeOf } from '../../recipes/browse';
	import { isGoodPart } from '../../recipes/fresh-food';
	import { showName } from '../../match/names';
	import Button from '../parts/Button.svelte';
	import Count from '../parts/Count.svelte';
	import InkCard from '../parts/InkCard.svelte';
	import Sticker from '../parts/Sticker.svelte';
	import PrepNote from '../recipes/PrepNote.svelte';
	import { coverThen } from '../cover';
	import MealSides from './MealSides.svelte';

	type Props = {
		kitchen: Kitchen;
		meal: Meal;
		// The meal that you flagged for tonight: a large dark card, with its preparation.
		tonight: boolean;
		ontonight: (on: boolean) => void;
		onprep: (done: boolean) => void;
		onremove: () => void;
		oncook: (path: string) => void;
	};
	let {
		kitchen,
		meal,
		tonight,
		ontonight,
		onprep,
		onremove,
		oncook
	}: Props = $props();

	const { path, entry, prepDone, done } = $derived(meal);
	// Preparation that waits comes before "Cook": the main button is the one that you need next.
	const ready = $derived(!entry?.prep || prepDone);
	const type = $derived(entry ? typeOf(entry) : null);

	// "2 to buy" counts the dishes that you did not cook, and the food that you make is not to buy.
	const dishes = $derived(dishesOf(meal, kitchen.recipes).dishes.filter((dish) => !dish.done));
	const needs = $derived(
		dishes.flatMap((dish) => dish.entry.match.ingredients).filter((one) => !one.isMade)
	);
	const toBuy = $derived(
		needs.filter(({ status }) => status === 'missing' || status === 'short').length
	);
	const toCheck = $derived(needs.filter(({ status }) => status === 'unknown').length);
	const saved = $derived([
		...new Set(dishes.flatMap((dish) => dish.entry.fresh.filter(isGoodPart).map(({ name }) => name)))
	]);
</script>

<!-- The meal of tonight is an open card: its ink spreads from the star. -->
<InkCard open={tonight}>
	<article class="wfd-meal" class:wfd-meal--tonight={tonight}>
		<div class="wfd-meal__top">
			<h3 class="wfd-meal__name wfd-display">{showName(entry?.recipe.title ?? path)}</h3>
			{#if entry}
				<Count have={entry.match.inPantry} of={entry.match.ingredients.length} />
			{/if}
		</div>

		{#if type || done === 'all' || (entry?.prep && !tonight)}
			<div class="wfd-meal__labels">
				{#if type}<span class="wfd-meal__type wfd-label">{type}</span>{/if}
				{#if done === 'all'}<Sticker label="Cooked" kind="olive" />{/if}
				{#if entry?.prep && !tonight}<Sticker label="Prep" />{/if}
			</div>
		{/if}

		<MealSides {kitchen} {meal} />

		<div class="wfd-meal__facts">
			{#if entry}
				<span class="wfd-label">
					{toBuy ? `${toBuy} to buy` : 'All in the pantry'}{toCheck ? ` · ${toCheck} to check` : ''}
				</span>
				{#if saved.length}
					<span class="wfd-meal__saved">Uses {saved.join(', ')}</span>
				{/if}
			{:else}
				<span class="wfd-label">The note of this recipe is gone</span>
			{/if}
		</div>

		{#if tonight && entry?.prep}
			<PrepNote text={entry.prep} done={prepDone} onchange={onprep} />
		{/if}

		<div class="wfd-meal__actions">
			<button
				class="wfd-meal__flag"
				class:wfd-meal__flag--on={tonight}
				type="button"
				aria-pressed={tonight}
				aria-label="{showName(entry?.recipe.title ?? path)} for tonight"
				data-ink-from
				onclick={() => ontonight(!tonight)}
			>
				<span aria-hidden="true">{tonight ? '★' : '☆'}</span>
				Tonight
			</button>
			{#if entry}
				<Button
					kind={tonight && ready ? 'olive' : 'quiet'}
					arrow={tonight && ready}
					onclick={(event) => coverThen(event, 'frame', () => oncook(path))}
				>
					Cook
				</Button>
			{/if}
		</div>
		<div class="wfd-meal__remove">
			<Button kind="link" onclick={onremove}>Remove</Button>
		</div>
	</article>
</InkCard>

<style>
	.wfd-meal {
		display: grid;
		gap: var(--wfd-space-stack);
		align-content: space-between;
		block-size: 100%;
	}

	.wfd-meal__top {
		display: flex;
		gap: var(--wfd-space-stack);
		align-items: start;
		justify-content: space-between;
	}

	.wfd-meal__name {
		margin: 0;
		color: var(--wfd-color-text);
		font-size: var(--wfd-font-size-name);
		overflow-wrap: anywhere;
	}

	/* The meal of tonight is the largest name of the Plan, so you see it first. */
	.wfd-meal--tonight .wfd-meal__name {
		font-size: var(--wfd-font-size-title);
	}

	.wfd-meal__labels {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-group);
		align-items: center;
	}

	.wfd-meal__type {
		color: var(--wfd-color-text-muted);
		text-transform: capitalize;
	}

	.wfd-meal__remove {
		display: flex;
	}

	.wfd-meal__remove {
		display: flex;
		justify-content: center;
	}

	.wfd-meal__facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-group);
		align-items: center;
		padding-block-end: var(--wfd-space-inset);
		border-block-end: var(--wfd-border) solid var(--wfd-color-border);
		color: var(--wfd-color-text-muted);
	}

	/* A list of food can be long, so it is a text that wraps, and not a sticker. */
	.wfd-meal__saved {
		min-inline-size: 0;
		color: var(--wfd-color-text);
		font-size: var(--wfd-font-size-small);
		font-weight: 600;
		line-height: var(--wfd-line-height-text);
		overflow-wrap: anywhere;
	}

	.wfd-meal__actions {
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		gap: var(--wfd-space-stack);
	}

	/* A dashed edge is a flag that you can set. When it is on, it is full, in the accent colour. */
	button.wfd-meal__flag {
		display: inline-flex;
		gap: var(--wfd-space-group);
		align-items: center;
		justify-content: center;
		block-size: auto;
		min-block-size: var(--wfd-control);
		border: var(--wfd-border) dashed var(--wfd-color-text-muted);
		border-radius: var(--wfd-radius-button);
		background: none;
		box-shadow: none;
		color: var(--wfd-color-text);
		font-family: inherit;
		font-size: var(--wfd-font-size-text);
		font-weight: 700;
		cursor: pointer;
		transition: background-color var(--wfd-motion-change) var(--wfd-ease-out);

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-offset);
		}
	}

	button.wfd-meal__flag--on {
		border-style: solid;
		border-color: var(--wfd-color-primary);
		background: var(--wfd-color-primary);
		color: var(--wfd-color-on-primary);
	}
</style>
