<script lang="ts">
	import { slide } from 'svelte/transition';
	import { showDate } from '../../dates';
	import type { Kitchen } from '../../kitchen-state.svelte';
	import { withNewDate, withoutPast } from '../../pantry/past-date';
	import type { Stock } from '../../pantry/types';
	import { showStocks } from '../../pantry/write';
	import type { OldFood } from '../../recipes/fresh-food';
	import { tokenTime } from '../motion';
	import Button from '../parts/Button.svelte';
	import GroupHead from '../parts/GroupHead.svelte';
	import ListLine from '../parts/ListLine.svelte';

	// Food past its date. Only you can tell if it is good, so each food has the two answers.
	type Props = { kitchen: Kitchen };
	let { kitchen }: Props = $props();

	// The recipes must be in view below the questions, also on a phone.
	const FIRST = 2;
	let all = $state(false);
	const foods = $derived(kitchen.oldFoods);
	const shown = $derived(all ? foods : foods.slice(0, FIRST));

	const duration = $derived(tokenTime('change'));

	// A package with no size has no amount.
	const factsOf = ({ amount, useBy }: OldFood) =>
		[amount, `use by ${showDate(useBy)}`].filter(Boolean).join(' · ');

	// The last answer, with the packages before and after it, for "Undo".
	type Answer = { path: string; text: string; before: Stock[]; after: Stock[] };
	let last = $state.raw<Answer | null>(null);

	async function answer(
		{ food }: OldFood,
		text: string,
		change: (stocks: Stock[], today: string) => Stock[]
	) {
		const today = kitchen.today;
		let before: Stock[] = [];
		let after: Stock[] = [];
		const done = await kitchen.pantry.changeStocks(food.path, (stocks) => {
			before = stocks;
			after = change(stocks, today);
			return after;
		});
		if (done) last = { path: food.path, text: `${food.item.name}: ${text}`, before, after };
	}

	// A package that changed after the answer, such as in a sync, stays as it is now.
	async function undo({ path, before, after }: Answer) {
		const isSame = (stocks: Stock[]) => showStocks(stocks) === showStocks(after);
		if (await kitchen.pantry.changeStocks(path, (now) => (isSame(now) ? before : now))) last = null;
	}
</script>

{#if foods.length || last}
	<section class="wfd-old" transition:slide={{ duration }}>
		<GroupHead title="Still good?" note={foods.length ? String(foods.length) : ''} />
		<ul class="wfd-old__list">
			{#each shown as one (one.food.path)}
				{@const name = one.food.item.name}
				<li class="wfd-old__line" transition:slide={{ duration }}>
					<ListLine {name} small={factsOf(one)} />
					<div class="wfd-old__answers">
						<Button
							aria-label="{name} is still good"
							onclick={() => answer(one, 'still good', withNewDate)}>Still good</Button
						>
						<Button
							kind="link"
							aria-label="{name} is gone"
							onclick={() => answer(one, 'gone', withoutPast)}>Gone</Button
						>
					</div>
				</li>
			{/each}
		</ul>
		<div class="wfd-old__foot">
			{#if foods.length > FIRST}
				<Button kind="link" aria-expanded={all} onclick={() => (all = !all)}>
					{all ? 'Show less' : `Show all ${foods.length}`}
				</Button>
			{/if}
			<p class="wfd-old__last" aria-live="polite">{last?.text ?? ''}</p>
			{#if last}
				{@const answered = last}
				<Button kind="link" onclick={() => undo(answered)}>Undo</Button>
			{/if}
		</div>
	</section>
{/if}

<style>
	.wfd-old,
	.wfd-old__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.wfd-old__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-old__line {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-group) var(--wfd-space-stack);
		align-items: center;
		justify-content: space-between;
		padding-block: var(--wfd-space-group);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-border);
	}

	.wfd-old__answers,
	.wfd-old__foot {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--wfd-space-stack);
		align-items: center;
	}

	.wfd-old__last {
		margin: 0;
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-small);
	}
</style>
