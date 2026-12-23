<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { FoodToMake } from '../../occasion/occasion-list';
	import { tokenTime } from '../motion';
	import Button from '../parts/Button.svelte';
	import GroupHead from '../parts/GroupHead.svelte';
	import ListLine from '../parts/ListLine.svelte';

	// The food that your dishes need and that a different recipe makes, such as the stock for the
	// gravy. As a dish of the occasion, it also gets its place in Cook day.
	type Props = {
		foods: FoodToMake[];
		onadd: (food: FoodToMake) => void;
		onbuy: (food: FoodToMake, buy: boolean) => void;
	};
	let { foods, onadd, onbuy }: Props = $props();

	const duration = $derived(tokenTime('change'));
</script>

<section class="wfd-also" transition:slide={{ duration }}>
	<GroupHead title="Also to make" note={String(foods.length)} />
	<ul class="wfd-also__list">
		{#each foods as food (food.path)}
			<li class="wfd-also__line" transition:slide={{ duration }}>
				<ListLine name={food.name} small="{food.buy ? 'You buy it' : 'You make it'}, for {food.dish}" />
				<div class="wfd-also__actions">
					{#if !food.buy}
						<Button aria-label="Add {food.name} as a dish" onclick={() => onadd(food)}>
							Add as a dish
						</Button>
					{/if}
					<Button
						kind="link"
						aria-label="{food.buy ? 'Make' : 'Buy'} {food.name}"
						onclick={() => onbuy(food, !food.buy)}
					>
						{food.buy ? 'Make it' : 'Buy it'}
					</Button>
				</div>
			</li>
		{/each}
	</ul>
</section>

<style>
	.wfd-also,
	.wfd-also__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.wfd-also__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-also__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-group);
		padding-block: var(--wfd-space-group);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-border);
	}

	.wfd-also__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-stack);
		align-items: center;
	}
</style>
