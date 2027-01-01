<script lang="ts">
	import { countMeal } from '../../cook/out-of-pantry';
	import type { CookResult } from '../../kitchen/types';
	import { scaleMatches } from '../../occasion/occasion-list';
	import type { RecipeEntry } from '../../recipes/types';
	import { showMeasure } from '../../units';
	import Field from '../parts/Field.svelte';
	import Stars from './Stars.svelte';
	import UsedFood from './UsedFood.svelte';

	type Props = {
		// The button that sends this form is in the navigation of Cook Mode. It finds the form by this.
		id: string;
		entry: RecipeEntry;
		// The food item that "Get out" selected for each ingredient, by its place in the matches.
		picked: (string | null)[];
		// How many times you made the recipe. Two pies take two times the food.
		scale?: number;
		ondone: (result: CookResult) => Promise<void>;
		// True while the notes of the vault change.
		busy?: boolean;
	};
	let { id, entry, picked, scale = 1, ondone, busy = $bindable(false) }: Props = $props();

	const uid = $props.id();

	// The lines as they are when this page opens, so that a change of a note does not move them. The
	// food goes out of the rows that the notes have at the end.
	const count = () => countMeal(scaleMatches(entry.match.ingredients, scale), picked);
	const { counted, others, check } = count();
	const rows = counted.map(({ name, need, options, first }) => ({
		name,
		amount: showMeasure(need),
		detail: options.length > 1 ? first.item.name : undefined
	}));

	// For each counted ingredient: if you used it. The food item is the one of "Get out".
	let used = $state(counted.map(() => true));
	let rating = $state<number | null>(null);
	let note = $state('');
	let photos = $state<FileList | null>(null);

	async function done(event: SubmitEvent) {
		event.preventDefault();
		busy = true;

		const taken = counted.filter((_, at) => used[at]);
		try {
			await ondone({ used: taken, check, rating, note, photo: photos?.[0] ?? null });
		} finally {
			busy = false;
		}
	}
</script>

<form class="wfd-finish" {id} onsubmit={done}>
	<UsedFood {rows} bind:used {others} none="The plugin cannot count an ingredient of this recipe." />

	<fieldset class="wfd-finish__part">
		<legend class="wfd-finish__legend wfd-display">How was it?</legend>
		<Stars bind:rating />
	</fieldset>

	<Field label="Note for the next time">
		<textarea id="{uid}-note" rows="2" bind:value={note}></textarea>
	</Field>

	<label class="wfd-finish__part" for="{uid}-photo">
		<span class="wfd-label">Photo</span>
		<input
			class="wfd-finish__photo"
			id="{uid}-photo"
			type="file"
			accept="image/*"
			capture="environment"
			bind:files={photos}
		/>
	</label>
</form>

<style>
	.wfd-finish {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-section);
	}

	.wfd-finish__part {
		display: grid;
		gap: var(--wfd-space-group);
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
		color: var(--wfd-color-text-muted);
	}

	.wfd-finish__legend {
		inline-size: 100%;
		margin-block-end: var(--wfd-space-tight);
		padding: 0 0 var(--wfd-space-tight);
		border-block-end: var(--wfd-border) solid var(--wfd-color-border);
		color: var(--wfd-color-text);
		font-size: var(--wfd-font-size-title);
	}

	.wfd-finish__photo {
		color: var(--wfd-color-text);
		font-family: inherit;
		font-size: var(--wfd-font-size-small);
	}
</style>
