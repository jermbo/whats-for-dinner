<script lang="ts">
	import { slide } from 'svelte/transition';
	import { showName } from '../../match/names';
	import { factsOf } from '../../shop/suggestions';
	import type { ShoppingRow } from '../../shop/shopping-list';
	import { tokenTime } from '../motion';
	import Button from '../parts/Button.svelte';
	import GroupHead from '../parts/GroupHead.svelte';
	import ListLine from '../parts/ListLine.svelte';

	type Props = {
		rows: ShoppingRow[];
		onhave: (key: string) => void;
		onbuy: (key: string) => void;
	};
	let { rows, onhave, onbuy }: Props = $props();

	const duration = $derived(tokenTime('change'));

	const smallOf = ({ food, recipes }: ShoppingRow) =>
		[...(food ? factsOf(food) : []), `For ${recipes.join(', ')}`].join(' · ');
</script>

<!-- The staples that you seldom buy and that a meal needs. You look at the shelf before you go. -->
<section class="wfd-have" transition:slide={{ duration }}>
	<GroupHead title="Do you have these?" note={String(rows.length)} />
	<ul class="wfd-have__list">
		{#each rows as row (row.key)}
			<li class="wfd-have__line" transition:slide={{ duration }}>
				<ListLine name={showName(row.name)} small={smallOf(row)}>
					{#snippet control()}
						<Button
							kind="link"
							aria-label="Buy {showName(row.name)}"
							onclick={() => onbuy(row.key)}
						>
							Buy
						</Button>
						<Button aria-label="Have {showName(row.name)}" onclick={() => onhave(row.key)}>
							Have it
						</Button>
					{/snippet}
				</ListLine>
			</li>
		{/each}
	</ul>
</section>

<style>
	.wfd-have,
	.wfd-have__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.wfd-have__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-have__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-group);
		align-items: center;
		min-block-size: 64px;
		padding-block: var(--wfd-space-group);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-border);
	}
</style>
