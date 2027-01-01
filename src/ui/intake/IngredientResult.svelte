<script lang="ts">
	import { fade } from 'svelte/transition';
	import type { IngredientLine } from '../../intake/line';
	import { isWater } from '../../match/state-words';
	import type { FoodNote } from '../../note';
	import { tokenTime } from '../motion';

	type Props = { line: IngredientLine; foods: FoodNote[] };
	let { line, foods }: Props = $props();

	const duration = $derived(tokenTime('change'));
	// Two food items get no link: Cook Mode selects one on the day. A line of "Edit" that keeps its
	// text can have no food item. Water needs none.
	const food = $derived.by(() => {
		if (foods.length) return foods.map((one) => one.item.name).join(' or ');
		return isWater(line.name) ? 'Water' : 'No food item';
	});
</script>

<!-- What the plugin read in the line: "200 g · Flour". -->
<p class="wfd-result" aria-live="polite">
	{#key food}
		<span in:fade={{ duration }}>
			{#if line.amount}<span class="wfd-number">{line.amount.text}</span> ·{/if}
			{food}
		</span>
	{/key}
</p>

<style>
	.wfd-result {
		margin: 0;
		padding-inline: var(--wfd-space-tight);
		color: var(--wfd-color-text);
		font-size: var(--wfd-font-size-small);
		font-weight: 600;
	}
</style>
