<script lang="ts">
	import type { FoodChange } from '../../cook/food-change';
	import type { MealResult } from '../../kitchen/meal-actions';
	import { showMeasure } from '../../units';
	import Field from '../parts/Field.svelte';
	import GroupHead from '../parts/GroupHead.svelte';
	import Stars from './Stars.svelte';
	import UsedFood from './UsedFood.svelte';

	// The last page of a full meal. The food of each dish left the pantry already, so this page is a
	// check: a food with no check goes back.
	type Props = {
		id: string;
		// The recipes that you cooked, by the path of the note.
		recipes: { path: string; name: string }[];
		// The food that each dish took, with the name of the dish.
		taken: { change: FoodChange; dish: string }[];
		// The names of the dishes that you did not cook.
		notCooked: string[];
		ondone: (result: Omit<MealResult, 'sides'>) => Promise<void>;
	};
	let { id, recipes, taken, notCooked, ondone }: Props = $props();

	const uid = $props.id();

	const rows = $derived(
		taken.map(({ change, dish }) => ({
			name: change.name,
			amount: change.need ? showMeasure(change.need) : '',
			detail: dish
		}))
	);
	const allUsed = () => taken.map(() => true);
	let used = $state(allUsed());
	const noStars = () => recipes.map((): number | null => null);
	let ratings = $state(noStars());
	let note = $state('');
	let photos = $state<FileList | null>(null);

	function done(event: SubmitEvent) {
		event.preventDefault();
		return ondone({
			ratings: new Map(recipes.map(({ path }, at) => [path, ratings[at]])),
			note,
			photo: photos?.[0] ?? null,
			back: taken.filter((_, at) => !used[at]).map(({ change }) => change)
		});
	}
</script>

<form class="wfd-meal-finish" {id} onsubmit={done}>
	{#if notCooked.length}
		<p class="wfd-meal-finish__hint">Not cooked: {notCooked.join(', ')}</p>
	{/if}

	<UsedFood {rows} bind:used none="These dishes took no food that the plugin can count." />

	<div class="wfd-meal-finish__part">
		<GroupHead title="How was it?" />
		{#each recipes as recipe, at (recipe.path)}
			<div class="wfd-meal-finish__rating">
				{#if recipes.length > 1}
					<span class="wfd-meal-finish__name">{recipe.name}</span>
				{/if}
				<Stars bind:rating={ratings[at]} label="Rating of {recipe.name}" />
			</div>
		{/each}
	</div>

	<Field label="Note for the next time">
		<textarea id="{uid}-note" rows="2" bind:value={note}></textarea>
	</Field>

	<label class="wfd-meal-finish__part" for="{uid}-photo">
		<span class="wfd-label">Photo</span>
		<input
			class="wfd-meal-finish__photo"
			id="{uid}-photo"
			type="file"
			accept="image/*"
			capture="environment"
			bind:files={photos}
		/>
	</label>
</form>

<style>
	.wfd-meal-finish {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-section);
	}

	.wfd-meal-finish__part {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-group);
		color: var(--wfd-color-text-muted);
	}

	.wfd-meal-finish__rating {
		display: grid;
		gap: var(--wfd-space-tight);
	}

	.wfd-meal-finish__name {
		color: var(--wfd-color-text);
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.wfd-meal-finish__hint {
		margin: 0;
		color: var(--wfd-color-text-muted);
	}

	.wfd-meal-finish__photo {
		color: var(--wfd-color-text);
		font-family: inherit;
		font-size: var(--wfd-font-size-small);
	}
</style>
