<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { SameFoodQuestion } from '../../kitchen/shop-read-model';
	import { showName } from '../../match/names';
	import { tokenTime } from '../motion';
	import Button from '../parts/Button.svelte';
	import GroupHead from '../parts/GroupHead.svelte';
	import ListLine from '../parts/ListLine.svelte';

	type Props = {
		questions: SameFoodQuestion[];
		onsame: (question: SameFoodQuestion) => void;
		ondifferent: (question: SameFoodQuestion) => void;
	};
	let { questions, onsame, ondifferent }: Props = $props();

	const duration = $derived(tokenTime('change'));
</script>

<!-- A new name that can be a staple, such as "Kosher salt". You answer one time for each name. -->
<section class="wfd-same" transition:slide={{ duration }}>
	<GroupHead title="Same food?" note={String(questions.length)} />
	<ul class="wfd-same__list">
		{#each questions as question (question.row.key)}
			{@const { row, staple } = question}
			<li class="wfd-same__line" transition:slide={{ duration }}>
				<ListLine name={showName(row.name)} small="For {row.recipes.join(' · ')}" />
				<div class="wfd-same__answers">
					<Button onclick={() => onsame(question)}>Same as {staple.item.name}</Button>
					<Button
						kind="link"
						aria-label="{showName(row.name)} is different"
						onclick={() => ondifferent(question)}
					>
						Different
					</Button>
				</div>
			</li>
		{/each}
	</ul>
</section>

<style>
	.wfd-same,
	.wfd-same__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.wfd-same__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-same__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--wfd-space-group);
		align-items: center;
		min-block-size: 64px;
		padding-block: var(--wfd-space-group);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-border);
	}

	.wfd-same__answers {
		display: flex;
		flex-wrap: wrap;
		gap: var(--wfd-space-stack);
		align-items: center;
	}
</style>
