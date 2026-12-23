<script lang="ts">
	import { countMeal } from '../../cook/out-of-pantry';
	import type { DishResult } from '../../kitchen/meal-actions';
	import type { MealDish } from '../../plan/dishes';
	import { madeAmount } from '../../plan/made-amount';
	import { showMeasure } from '../../units';
	import Field from '../parts/Field.svelte';
	import UsedFood from './UsedFood.svelte';

	// The last page of one dish of a meal. The stars and the note come one time, at the end of the
	// meal, so this page asks only about the food.
	type Props = {
		// The button that sends this form is in the navigation of Cook Mode. It finds the form by this.
		id: string;
		dish: MealDish;
		// The food item that "Get out" selected for each ingredient.
		picked: (string | null)[];
		ondone: (result: DishResult) => Promise<void>;
		busy?: boolean;
	};
	let { id, dish, picked, ondone, busy = $bindable(false) }: Props = $props();

	// The pantry as it is when this page opens.
	const count = () => countMeal(dish.entry.match.ingredients, picked);
	const { counted, others, check } = count();
	const rows = counted.map(({ name, need, options, first }) => ({
		name,
		amount: showMeasure(need),
		detail: options.length > 1 ? first.item.name : undefined
	}));
	let used = $state(counted.map(() => true));
	const firstAmount = () => madeAmount(dish);
	let made = $state(firstAmount());

	async function done(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		try {
			await ondone({ used: counted.filter((_, at) => used[at]), check, made });
		} finally {
			busy = false;
		}
	}
</script>

<form class="wfd-dish-done" {id} onsubmit={done}>
	{#if made !== null}
		<Field label="How much goes into the pantry?" kind="number">
			<input type="text" autocomplete="off" placeholder="8 cups" bind:value={made} />
		</Field>
	{/if}
	<UsedFood {rows} bind:used {others} none="The plugin cannot count an ingredient of this dish." />
</form>

<style>
	.wfd-dish-done {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-section);
	}
</style>
