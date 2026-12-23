<script lang="ts">
	import { fade, slide } from 'svelte/transition';
	import type { Kitchen } from '../../kitchen-state.svelte';
	import { showName } from '../../match/names';
	import { dishesOf } from '../../plan/dishes';
	import { suggestedSides } from '../../plan/suggested-sides';
	import type { Meal } from '../../plan/types';
	import { tokenTime } from '../motion';
	import Button from '../parts/Button.svelte';
	import Count from '../parts/Count.svelte';
	import ListLine from '../parts/ListLine.svelte';
	import SideField from './SideField.svelte';

	// What is on the table with the main dish: the sides, the food that you make for the meal, and
	// one tap for each side that you cooked with it before. The card of the meal and the card of the
	// recipe both have it.
	type Props = { kitchen: Kitchen; meal: Meal };
	let { kitchen, meal }: Props = $props();

	const duration = $derived(tokenTime('change'));
	const { path, sides } = $derived(meal);

	const suggested = $derived(suggestedSides(meal, kitchen.recipes));
	// A dish is in a meal one time, so the field does not offer the dishes that the meal has.
	const inMeal = $derived(new Set([path, ...sides.map((side) => side.path)]));
	const offered = $derived(kitchen.recipes.filter((recipe) => !inMeal.has(recipe.path)));

	const parts = $derived(dishesOf(meal, kitchen.recipes));
	// Food that a different recipe makes. "Make it" is what occurs when you decide nothing.
	const foods = $derived([
		...parts.dishes.flatMap(({ makes, path, name, done }) =>
			makes ? [{ path, name: makes.need.maker?.name ?? name, dish: makes.dish, buy: false, done }] : []
		),
		...parts.bought.map((food) => ({ ...food, buy: true, done: false }))
	]);

	let adding = $state(false);
</script>

<div class="wfd-sides">
	{#if sides.length || foods.length}
		<ul class="wfd-sides__list">
			{#each foods as food (food.path)}
				<li class="wfd-sides__line" transition:slide={{ duration }}>
					<ListLine
						name={food.name}
						small="{food.done ? 'Cooked' : food.buy ? 'You buy it' : 'You make it'}, for {food.dish}"
					>
						{#snippet control()}
							{#if !food.done}
								<Button
									kind="link"
									aria-label="{food.buy ? 'Make' : 'Buy'} {food.name}"
									onclick={() => kitchen.plan.setBuy(path, food, !food.buy)}
								>
									{food.buy ? 'Make it' : 'Buy it'}
								</Button>
							{/if}
						{/snippet}
					</ListLine>
				</li>
			{/each}
			{#each sides as side, index (`${index}-${side.path ?? side.name}`)}
				<li class="wfd-sides__line" transition:slide={{ duration }}>
					<ListLine
						name={showName(side.entry?.recipe.title ?? side.name)}
						small={side.done === 'all' ? 'Cooked' : undefined}
					>
						{#snippet control()}
							{#if side.entry && side.done !== 'all'}
								<Count
									have={side.entry.match.inPantry}
									of={side.entry.match.ingredients.length}
								/>
							{/if}
							<Button
								kind="link"
								aria-label="Remove {side.name}"
								onclick={() => kitchen.plan.removeSide(path, index)}
							>
								Remove
							</Button>
						{/snippet}
					</ListLine>
				</li>
			{/each}
		</ul>
	{/if}

	<div class="wfd-sides__add">
		{#each suggested as side (side.path ?? side.name)}
			<button
				class="wfd-sides__chip"
				type="button"
				in:fade={{ duration }}
				onclick={() => kitchen.plan.addSide(path, side)}
			>
				+ {side.name}
			</button>
		{/each}
		{#if !adding}
			<Button kind="link" onclick={() => (adding = true)}>+ Side</Button>
		{/if}
	</div>
	{#if adding}
		<div transition:slide={{ duration }}>
			<SideField
				recipes={offered}
				onadd={(side) => kitchen.plan.addSide(path, side)}
				ondone={() => (adding = false)}
			/>
		</div>
	{/if}
</div>

<style>
	.wfd-sides,
	.wfd-sides__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.wfd-sides {
		gap: var(--wfd-space-group);
	}

	.wfd-sides__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-sides__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		min-block-size: var(--wfd-control);
		border-block-start: var(--wfd-border-thin) solid var(--wfd-color-border);
	}

	.wfd-sides__add {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-group);
		align-items: center;
	}

	/* A dashed edge is a side that you can add, and that is not on the table yet. */
	button.wfd-sides__chip {
		block-size: auto;
		min-block-size: var(--wfd-control-min);
		padding: 0 var(--wfd-space-inset);
		border: var(--wfd-border) dashed var(--wfd-color-border);
		border-radius: var(--wfd-radius-button);
		background: none;
		box-shadow: none;
		color: var(--wfd-color-text);
		font-family: inherit;
		font-size: var(--wfd-font-size-small);
		font-weight: 700;
		cursor: pointer;

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-offset);
		}
	}
</style>
