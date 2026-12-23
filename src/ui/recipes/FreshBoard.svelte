<script lang="ts">
	import { slide } from 'svelte/transition';
	import { daysBetween } from '../../dates';
	import { showUse, type FreshFood, type FreshUse } from '../../recipes/fresh-food';
	import { tokenTime } from '../motion';
	import Button from '../parts/Button.svelte';
	import GroupHead from '../parts/GroupHead.svelte';

	// The fresh food, and how much of it the week uses. Each meal that you add fills its bars, so you
	// see what you save before it goes bad.
	type Props = {
		foods: FreshFood[];
		inWeek: FreshUse[];
		today: string;
		soonDays: number;
		// How many meals are in the week.
		meals: number;
		// The food whose recipes the list shows, or null.
		chosen: string | null;
		onchoose: (path: string) => void;
		// How many meals "Fill my week" can add now.
		offers: number;
		onfill: () => void;
		// The names of the meals that "Fill my week" added last.
		added: string[];
		onundo: () => void;
		onplan: () => void;
	};
	let {
		foods,
		inWeek,
		today,
		soonDays,
		meals,
		chosen,
		onchoose,
		offers,
		onfill,
		added,
		onundo,
		onplan
	}: Props = $props();

	// The recipes must be in view below the board, also on a phone.
	const FIRST = 4;
	let all = $state(false);
	const shown = $derived(all ? foods : foods.slice(0, FIRST));

	const duration = $derived(tokenTime('change'));
	const useOf = $derived(new Map(inWeek.map((use) => [use.path, use])));

	function whenOf({ useBy }: FreshFood) {
		const days = daysBetween(today, useBy);
		if (days === 0) return 'Use today';
		return days === 1 ? '1 day' : `${days} days`;
	}
</script>

<section class="wfd-fresh">
	<GroupHead title="Fresh food" note={foods.length ? String(foods.length) : ''} />

	{#if foods.length}
		<ul class="wfd-fresh__list">
			{#each shown as one (one.food.path)}
				{@const use = useOf.get(one.food.path)}
				<li transition:slide={{ duration }}>
					<button
						class="wfd-fresh__food"
						class:wfd-fresh__food--on={chosen === one.food.path}
						type="button"
						aria-pressed={chosen === one.food.path}
						title="Show the recipes with {one.food.item.name}"
						onclick={() => onchoose(one.food.path)}
					>
						<span class="wfd-fresh__name">{one.food.item.name}</span>
						<span class="wfd-fresh__use wfd-number">{showUse(one, use)}</span>
						<span class="wfd-fresh__bar" aria-hidden="true">
							<span class="wfd-fresh__fill" style:--wfd-fresh-share={use?.share ?? 0}></span>
						</span>
						<span class="wfd-fresh__when">{whenOf(one)}</span>
					</button>
				</li>
			{/each}
		</ul>
		{#if foods.length > FIRST}
			<div class="wfd-fresh__more">
				<Button kind="link" aria-expanded={all} onclick={() => (all = !all)}>
					{all ? 'Show less' : `Show all ${foods.length}`}
				</Button>
			</div>
		{/if}
	{:else}
		<p class="wfd-fresh__none">
			No food goes bad in the next {soonDays === 1 ? 'day' : `${soonDays} days`}.
		</p>
	{/if}

	{#if offers}
		<Button kind="olive" onclick={onfill}>
			Fill my week · {offers}
			{offers === 1 ? 'meal' : 'meals'}
		</Button>
	{/if}

	<div class="wfd-fresh__week">
		<p class="wfd-fresh__added" aria-live="polite">
			{#if added.length}Added {added.join(', ')}{/if}
		</p>
		{#if added.length}<Button kind="link" onclick={onundo}>Undo</Button>{/if}
		{#if meals}
			<Button kind="link" onclick={onplan}>
				{meals === 1 ? '1 meal' : `${meals} meals`} in the week
			</Button>
		{/if}
	</div>
</section>

<style>
	.wfd-fresh {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-group);
	}

	/* One column on a phone, and more columns when the tab is wide. */
	.wfd-fresh__list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
		column-gap: var(--wfd-space-section);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/*
	 * The name and the date are at the left, and the amount is above its bar at the right. Each text
	 * has its own cell and wraps in it, so that no text can cover a different one.
	 */
	button.wfd-fresh__food {
		display: grid;
		grid-template:
			'name use' auto
			'when bar' auto / minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--wfd-space-tight) var(--wfd-space-stack);
		align-items: center;
		inline-size: 100%;
		block-size: auto;
		min-block-size: var(--wfd-control-min);
		padding: var(--wfd-space-group);
		border: 0;
		border-radius: var(--wfd-radius-button);
		background: none;
		box-shadow: none;
		color: var(--wfd-color-text);
		font-family: inherit;
		line-height: var(--wfd-line-height-display);
		text-align: start;
		white-space: normal;
		cursor: pointer;
		transition:
			background-color var(--wfd-chip-motion),
			color var(--wfd-chip-motion);

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-inset);
		}
	}

	button.wfd-fresh__food--on {
		background: var(--wfd-color-selected);
		color: var(--wfd-color-on-selected);
	}

	.wfd-fresh__name {
		grid-area: name;
		font-size: var(--wfd-font-size-text);
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.wfd-fresh__when {
		grid-area: when;
		font-size: var(--wfd-font-size-label);
		font-weight: 500;
	}

	.wfd-fresh__use {
		grid-area: use;
		font-size: var(--wfd-font-size-small);
		text-align: end;
		overflow-wrap: anywhere;
	}

	.wfd-fresh__bar {
		grid-area: bar;
		overflow: hidden;
		block-size: 10px;
		border-radius: var(--wfd-radius-sticker);
		background: var(--wfd-color-track);
	}

	.wfd-fresh__fill {
		display: block;
		block-size: 100%;
		background: var(--wfd-color-primary);
		transform-origin: left;
		scale: var(--wfd-fresh-share) 1;
		transition: scale var(--wfd-row-motion);
	}

	/* On the ink of a chosen food, the empty part of the bar stays visible. */
	.wfd-fresh__food--on .wfd-fresh__bar {
		background: color-mix(in oklch, currentcolor 30%, transparent);
	}

	.wfd-fresh__more {
		display: flex;
	}

	.wfd-fresh__none,
	.wfd-fresh__added {
		margin: 0;
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-small);
		line-height: var(--wfd-line-height-text);
	}

	.wfd-fresh__week {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--wfd-space-section);
		align-items: center;
	}

	/* The line is always there for a screen reader, and it takes no room when it is empty. */
	.wfd-fresh__added:not(:empty) {
		flex: 1 1 12rem;
	}
</style>
