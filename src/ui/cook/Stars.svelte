<script lang="ts">
	// The stars of one recipe. A second tap on the same star takes them away. With more than one
	// recipe on a page, the label tells which one.
	type Props = { rating: number | null; label?: string };
	let { rating = $bindable(), label }: Props = $props();
</script>

<div class="wfd-stars" role="group" aria-label={label ?? 'Rating'}>
	{#each [1, 2, 3, 4, 5] as value}
		{@const on = rating !== null && value <= rating}
		<button
			class="wfd-stars__star"
			class:wfd-stars__star--on={on}
			type="button"
			aria-label="{value} of 5"
			aria-pressed={on}
			onclick={() => (rating = rating === value ? null : value)}
		>
			★
		</button>
	{/each}
</div>

<style>
	.wfd-stars {
		display: flex;
		gap: var(--wfd-space-group);
	}

	button.wfd-stars__star {
		inline-size: 52px;
		block-size: var(--wfd-control);
		padding: 0;
		border: var(--wfd-border) solid var(--wfd-color-border);
		border-radius: var(--wfd-radius-button);
		background: var(--wfd-color-control);
		box-shadow: none;
		color: var(--wfd-color-text-faint);
		font-size: var(--wfd-font-size-title);
		line-height: var(--wfd-line-height-single);
		cursor: pointer;
		transition:
			background-color var(--wfd-chip-motion),
			scale var(--wfd-chip-motion);

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-offset);
		}

		&:active {
			scale: 0.9;
		}
	}

	button.wfd-stars__star--on {
		border-color: var(--wfd-color-selected);
		background: var(--wfd-color-selected);
		color: var(--wfd-color-on-selected);
	}
</style>
