<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { IngredientMatch } from '../../match/match';
	import { showName } from '../../match/names';
	import { withoutPrep } from '../../recipes/prep';
	import { toGetFirst } from '../../recipes/to-get';
	import type { RecipeEntry } from '../../recipes/types';
	import Button from '../parts/Button.svelte';
	import Sticker from '../parts/Sticker.svelte';
	import PrepNote from './PrepNote.svelte';

	// The inside of an open recipe: what you must get comes first and is large. The food that you
	// have is a quiet group of chips.
	type Props = {
		entry: RecipeEntry;
		// The time between two stickers.
		step: number;
		oncook: (event: MouseEvent) => void;
		onedit: () => void;
		onnote: () => void;
		onclose: () => void;
		// The sides, for a recipe that is in the week.
		children?: Snippet;
	};
	let { entry, step, oncook, onedit, onnote, onclose, children }: Props = $props();
	const { recipe, match } = $derived(entry);
	const description = $derived(withoutPrep(recipe.description ?? ''));

	const toGet = $derived(toGetFirst(match.ingredients));
	const have = $derived(match.ingredients.filter((one) => one.status === 'enough' && !one.isMade));
	// Food that a section of this note makes for a different section.
	const made = $derived(match.ingredients.filter((one) => one.isMade));
</script>

{#snippet chips(title: string, rows: IngredientMatch[])}
	{#if rows.length}
		<section class="wfd-needs__group">
			<h4 class="wfd-needs__head wfd-label">{title} · {rows.length}</h4>
			<ul class="wfd-needs__chips">
				{#each rows as one}
					<li class="wfd-needs__chip">
						{showName(one.ingredient.name)}
						{#if one.ingredient.amount}<span class="wfd-needs__chip-amount"
								>{one.ingredient.amount.text}</span
							>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

<div class="wfd-needs" style:--wfd-needs-step="{step}ms">
	<div class="wfd-needs__food">
		{#if !match.ingredients.length}
			<p class="wfd-needs__head wfd-label">No ingredients</p>
		{:else}
			{#if toGet.length}
				<section class="wfd-needs__group">
					<h4 class="wfd-needs__head wfd-label">To get or check · {toGet.length}</h4>
					<ul class="wfd-needs__rows">
						{#each toGet as one, index}
							<li class="wfd-needs__row" style:--wfd-needs-n={index}>
								<span class="wfd-needs__name">
									{showName(one.ingredient.name)}
									{#if one.maker}<span class="wfd-needs__maker">You can make it</span>{/if}
								</span>
								<span class="wfd-needs__amount">{one.ingredient.amount?.text ?? ''}</span>
								<span class="wfd-needs__stamp">
									{#if one.status === 'missing'}
										<Sticker label="None" kind="dashed" />
									{:else if one.status === 'short'}
										<Sticker label="Low" kind="amber" />
									{:else}
										<Sticker label="Check" />
									{/if}
								</span>
							</li>
						{/each}
					</ul>
				</section>
			{:else}
				<p class="wfd-needs__all wfd-display">
					All in the pantry <span class="wfd-needs__stamp" aria-hidden="true">✓</span>
				</p>
			{/if}
		{/if}

		{@render chips('In the pantry', have)}
		{@render chips('You make it', made)}
	</div>

	<div class="wfd-needs__method">
		{#if description}
			<p class="wfd-needs__description">{description}</p>
		{/if}
		{#if entry.prep}
			<div><PrepNote text={entry.prep} /></div>
		{/if}
		{@render children?.()}
		<div class="wfd-needs__actions">
			<div class="wfd-needs__cook">
				<Button kind="olive" arrow onclick={oncook}>Cook</Button>
			</div>
			<div class="wfd-needs__second">
				<div><Button kind="plain" mark="✎" onclick={onedit}>Edit</Button></div>
				<div><Button kind="plain" mark="↗" onclick={onnote}>Note</Button></div>
				<div><Button kind="plain" mark="↑" onclick={onclose}>Close</Button></div>
			</div>
		</div>
	</div>
</div>

<style>
	.wfd-needs {
		container-type: inline-size;
	}

	.wfd-needs__food,
	.wfd-needs__method {
		display: grid;
		gap: var(--wfd-space-section);
		align-content: start;
	}

	/* With room, the food and the method sit side by side. Without it, the method comes after. */
	@container (min-width: 34rem) {
		.wfd-needs {
			display: grid;
			grid-template-columns: 3fr 2fr;
			gap: calc(var(--wfd-space-section) * 2);
		}
	}

	@container (max-width: 34rem) {
		.wfd-needs__method {
			margin-block-start: var(--wfd-space-section);
		}
	}

	.wfd-needs__group {
		display: grid;
		gap: var(--wfd-space-group);
	}

	.wfd-needs__head {
		margin: 0;
		color: var(--wfd-color-text-muted);
	}

	.wfd-needs__rows,
	.wfd-needs__chips {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-needs__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, max-content) auto;
		gap: var(--wfd-space-stack);
		align-items: center;
		min-block-size: var(--wfd-control-min);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-border);
	}

	/*
	 * A sticker is pressed on after the card opens: it comes down a little large and turned, and
	 * lands flat with one short press. Each sticker comes one step after the sticker above it.
	 */
	.wfd-needs__stamp {
		display: inline-block;
		animation: wfd-needs-stamp calc(var(--wfd-motion-move) * 1.4) var(--wfd-ease-out) backwards;
		animation-delay: calc(var(--wfd-motion-move) + var(--wfd-needs-n, 0) * var(--wfd-needs-step));
	}

	@keyframes wfd-needs-stamp {
		0% {
			opacity: 0;
			scale: 1.35;
			rotate: -5deg;
			translate: 0 -6px;
		}
		55% {
			opacity: 1;
			scale: 0.94;
			rotate: 0deg;
			translate: 0 0;
		}
		100% {
			scale: 1;
		}
	}

	/* A long name or amount wraps in its column, and does not push the sticker off the card. */
	.wfd-needs__name,
	.wfd-needs__amount {
		overflow-wrap: anywhere;
	}

	.wfd-needs__maker {
		display: block;
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-small);
		font-weight: 500;
	}

	.wfd-needs__name {
		font-size: var(--wfd-font-size-name);
		font-weight: 600;
	}

	.wfd-needs__amount {
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-small);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.wfd-needs__all {
		margin: 0;
		font-size: var(--wfd-font-size-title);
	}

	.wfd-needs__chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-group);
	}

	.wfd-needs__chip {
		display: inline-flex;
		gap: var(--wfd-space-tight);
		align-items: baseline;
		padding: var(--wfd-space-tight) var(--wfd-space-group);
		border: var(--wfd-border-thin) solid var(--wfd-color-border);
		border-radius: var(--wfd-radius-button);
		font-size: var(--wfd-font-size-small);
	}

	.wfd-needs__chip-amount {
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-label);
		font-weight: 600;
	}

	.wfd-needs__description {
		margin: 0;
		font-size: var(--wfd-font-size-text);
		line-height: var(--wfd-line-height-text);
		white-space: pre-line;
	}

	.wfd-needs__actions,
	.wfd-needs__cook {
		display: grid;
		gap: var(--wfd-space-group);
	}

	.wfd-needs__second {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--wfd-space-tight);

		& > div {
			display: grid;
		}
	}
</style>
