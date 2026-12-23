<script lang="ts" module>
	// Food that goes out of the pantry. `detail` is a small text, such as the food item that you
	// selected, or the dish that used the food.
	export type UsedRow = { name: string; amount: string; detail?: string };
</script>

<script lang="ts">
	type Props = {
		rows: UsedRow[];
		// For each row, if you used the food.
		used: boolean[];
		// What the page says with no row.
		none: string;
		// The names of the ingredients that the plugin cannot count.
		others?: string[];
	};
	let { rows, used = $bindable(), none, others = [] }: Props = $props();
</script>

<fieldset class="wfd-used">
	<legend class="wfd-used__legend wfd-display">Out of the pantry</legend>
	{#if !rows.length}
		<p class="wfd-used__hint">{none}</p>
	{/if}
	{#each rows as row, at}
		<div class="wfd-used__row">
			<label class="wfd-used__food">
				<input type="checkbox" bind:checked={used[at]} />
				<span class="wfd-used__name">{row.name}</span>
			</label>
			{#if row.detail}<span class="wfd-used__detail">{row.detail}</span>{/if}
			<span class="wfd-used__amount wfd-number">{row.amount}</span>
		</div>
	{/each}
	{#if others.length}
		<p class="wfd-used__hint">Not counted: {others.join(', ')}.</p>
	{/if}
</fieldset>

<style>
	.wfd-used {
		display: grid;
		gap: var(--wfd-space-group);
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
		color: var(--wfd-color-text-muted);
	}

	.wfd-used__legend {
		inline-size: 100%;
		margin-block-end: var(--wfd-space-tight);
		padding: 0 0 var(--wfd-space-tight);
		border-block-end: var(--wfd-border) solid var(--wfd-color-border);
		color: var(--wfd-color-text);
		font-size: var(--wfd-font-size-title);
	}

	.wfd-used__row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-group) var(--wfd-space-stack);
		align-items: center;
		min-block-size: 52px;
		padding-block: var(--wfd-space-tight);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-border);
		color: var(--wfd-color-text);
	}

	.wfd-used__food {
		display: flex;
		flex: 1 1 10rem;
		gap: var(--wfd-space-stack);
		align-items: center;
		min-block-size: var(--wfd-control-min);
		cursor: pointer;
	}

	.wfd-used__name {
		font-size: var(--wfd-font-size-text);
		font-weight: 500;
	}

	.wfd-used__detail {
		color: var(--wfd-color-text-muted);
		font-size: var(--wfd-font-size-small);
	}

	.wfd-used__amount {
		font-size: var(--wfd-font-size-name);
	}

	.wfd-used__hint {
		margin: 0;
		font-size: var(--wfd-font-size-small);
	}
</style>
