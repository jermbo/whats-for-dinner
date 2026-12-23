<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { fade } from 'svelte/transition';
	import { showName } from '../../match/names';
	import type { Kitchen } from '../../kitchen-state.svelte';
	import { freshFact, getFact } from '../../recipes/row-fact';
	import type { RecipeEntry } from '../../recipes/types';
	import InkCard from '../parts/InkCard.svelte';
	import WeekButton from '../parts/WeekButton.svelte';
	import { inkLength } from '../ink';
	import { timeOf } from '../motion';
	import { scrollToTop } from '../scroll-to-top';
	import MealSides from '../plan/MealSides.svelte';
	import RecipeEdit from './RecipeEdit.svelte';
	import RecipeNeeds from './RecipeNeeds.svelte';

	type Props = {
		kitchen: Kitchen;
		entry: RecipeEntry;
		planned: boolean;
		// The stars show in the list only when the list goes by rating.
		stars: boolean;
		open: boolean;
		// The card closes: its ink goes back and its inside fades, before the inside goes.
		leaving: boolean;
		ontoggle: () => void;
		onweek: () => void;
		oncook: (event: MouseEvent) => void;
		// The photo of the newest meal, or null. A tap on it opens the gallery.
		photo: string | null;
		ongallery: (event: MouseEvent) => void;
	};
	let { kitchen, entry, planned, stars, open, leaving, ontoggle, onweek, oncook, photo, ongallery }: Props =
		$props();

	const uid = $props.id();
	const { recipe } = $derived(entry);
	const meal = $derived(kitchen.meals.find((one) => one.path === entry.path));
	const instant = $derived(prefersReducedMotion.current);
	const duration = $derived(instant ? 0 : 200);
	let card = $state<HTMLElement>();

	// The stickers of the open card come one after the other.
	const step = $derived(card ? timeOf(card, 'press') / 2 : 0);

	// "Dinner · chicken · one pot · 4 servings"
	const line = $derived.by(() => {
		const text = [...recipe.tags, ...recipe.yields.map((amount) => amount.text)].join(' · ');
		return text.charAt(0).toUpperCase() + text.slice(1);
	});

	// The list tells one fact. The open card has the food that you must get in its rows, so its head
	// has the tags and the servings.
	const fresh = $derived(freshFact(entry));
	const fact = $derived(open ? line : getFact(entry));

	// The card moves to the top of the screen as it opens.
	$effect(() => {
		if (open && card) scrollToTop(card);
	});

	// Edit: paper spreads from the button, and the form comes in on it when the paper covers about
	// half the card. A card that opens or closes starts with no form, so a closed card has none.
	let editing = $derived.by(() => {
		void open;
		return false;
	});
	let showForm = $state(false);
	$effect(() => {
		const form = open && editing;
		const timer = setTimeout(() => (showForm = form), card ? inkLength(card) / 4 : 0);
		return () => clearTimeout(timer);
	});
	function edit() {
		editing = true;
		if (card) scrollToTop(card);
	}

	// The inside shows at its full height at once, so that no frame needs a new layout of the list.
	// Only its opacity moves.
</script>

<div class="wfd-recipe" class:wfd-recipe--open={open} bind:this={card}>
	<InkCard {open} paper={editing} flush>
		<div class="wfd-recipe__top" class:wfd-recipe__top--photo={photo}>
			{#if photo}
				<button
					class="wfd-recipe__photo"
					type="button"
					aria-label="The meals of {showName(recipe.title)}"
					onclick={ongallery}
				>
					<img src={photo} alt="" />
				</button>
			{/if}
			<button
				class="wfd-recipe__main"
				type="button"
				aria-expanded={open}
				aria-controls="{uid}-body"
				onclick={ontoggle}
			>
				<span class="wfd-recipe__name wfd-display">{showName(recipe.title)}</span>
				{#if fresh}<span class="wfd-recipe__line wfd-recipe__line--fresh">{fresh}</span>{/if}
				{#if fact}<span class="wfd-recipe__line">{fact}</span>{/if}
				{#if entry.rating && (stars || open)}
					<span class="wfd-recipe__stars" aria-label="Rating: {entry.rating} of 5">
						{'★'.repeat(entry.rating)}<span class="wfd-recipe__no-star"
							>{'★'.repeat(5 - entry.rating)}</span
						>
					</span>
				{/if}
			</button>

			<WeekButton name={showName(recipe.title)} {planned} onclick={onweek} />
		</div>

		{#if open || leaving}
			<div
				class="wfd-recipe__body"
				class:wfd-recipe__body--leaving={leaving}
				id="{uid}-body"
				in:fade={{ duration }}
			>
				{#if showForm}
					<RecipeEdit {kitchen} path={entry.path} onclose={() => (editing = false)} />
				{:else}
					<RecipeNeeds
						{entry}
						{step}
						{oncook}
						onedit={edit}
						onnote={() => kitchen.open(entry.path)}
						onclose={ontoggle}
					>
						{#if meal}<MealSides {kitchen} {meal} />{/if}
					</RecipeNeeds>
				{/if}
			</div>
		{/if}
	</InkCard>
</div>

<style>
	.wfd-recipe__top {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--wfd-space-stack);
		align-items: center;
		padding: var(--wfd-space-inset);
	}

	.wfd-recipe__top--photo {
		grid-template-columns: auto minmax(0, 1fr) auto;
	}

	/* The photo of the newest meal: a small square, so that the list stays compact. */
	button.wfd-recipe__photo {
		inline-size: 56px;
		block-size: 56px;
		padding: 0;
		overflow: hidden;
		border: 0;
		border-radius: var(--wfd-radius-button);
		background: var(--wfd-color-track);
		box-shadow: none;
		cursor: pointer;
		transition: scale var(--wfd-button-motion);

		& img {
			inline-size: 100%;
			block-size: 100%;
			object-fit: cover;
		}

		&:active {
			scale: 0.95;
		}

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-offset);
		}
	}

	/* Obsidian puts the content of each button in the center. This button starts at the left. */
	button.wfd-recipe__main {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-tight);
		align-content: center;
		align-items: start;
		justify-content: stretch;
		justify-items: start;
		min-inline-size: 0;
		block-size: auto;
		min-block-size: var(--wfd-control-min);
		padding: 0;
		border: 0;
		background: none;
		box-shadow: none;
		color: var(--wfd-color-text);
		font-family: inherit;
		text-align: start;
		white-space: normal;
		cursor: pointer;

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-offset);
		}
	}

	/* The open recipe has the largest name of the list, so you see it first. */
	/* The open card has the name at title size, so a long word must wrap on a phone. */
	.wfd-recipe__name {
		font-size: var(--wfd-font-size-name);
		overflow-wrap: anywhere;
	}

	.wfd-recipe--open .wfd-recipe__name {
		font-size: var(--wfd-font-size-title);
	}

	.wfd-recipe__line {
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-small);
		font-weight: 500;
		line-height: var(--wfd-line-height-text);
		overflow-wrap: anywhere;
	}

	/* The food to use first is the one fact in colour. On the ink of an open card, it is ink too. */
	.wfd-recipe:not(.wfd-recipe--open) .wfd-recipe__line--fresh {
		color: var(--wfd-color-danger);
		font-weight: 600;
	}

	.wfd-recipe__stars {
		font-size: var(--wfd-font-size-small);
		letter-spacing: 1px;
	}

	.wfd-recipe__no-star {
		color: var(--wfd-color-track);
	}

	.wfd-recipe__body {
		padding: 0 var(--wfd-space-inset) var(--wfd-space-inset);
		transition: opacity var(--wfd-chip-motion);
	}

	.wfd-recipe__body--leaving {
		opacity: 0;
	}
</style>
