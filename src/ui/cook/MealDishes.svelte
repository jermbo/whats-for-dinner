<script lang="ts">
	import { cookFraction, cookWhere, type CookProgress } from '../../cook/cook-pages';
	import type { MealDish } from '../../plan/dishes';
	import Button from '../parts/Button.svelte';
	import Struck from '../parts/Struck.svelte';
	import Tick from '../parts/Tick.svelte';
	import TimerBadge, { type TimerInfo } from './TimerBadge.svelte';

	// The overview of a full meal: each dish with its check, and "Cook". There is no sequence to
	// follow, because you stir the beans while the rice has its timer.
	type Props = {
		dishes: MealDish[];
		// The names of the sides with no recipe, such as "Salad".
		others: string[];
		isDone: (dish: MealDish) => boolean;
		isOpen: (dish: MealDish) => boolean;
		progressOf: (dish: MealDish) => CookProgress | undefined;
		timersOf: (dish: MealDish) => TimerInfo[];
		// A write is busy, so a second tap must wait.
		busy: boolean;
		onopen: (dish: MealDish) => void;
		oncheck: (dish: MealDish) => void;
	};
	let { dishes, others, isDone, isOpen, progressOf, timersOf, busy, onopen, oncheck }: Props =
		$props();

	function detail(dish: MealDish) {
		if (isDone(dish)) return 'Cooked';
		const progress = isOpen(dish) ? progressOf(dish) : undefined;
		if (progress) return cookWhere(progress);
		return dish.makes ? `For ${dish.makes.dish}` : null;
	}
</script>

<ul class="wfd-meal-dishes">
	{#each dishes as dish (dish.key)}
		{@const done = isDone(dish)}
		{@const open = isOpen(dish) && !done}
		{@const progress = progressOf(dish)}
		{@const small = detail(dish)}
		<li class="wfd-meal-dishes__row" class:wfd-meal-dishes__row--open={open}>
			<button
				class="wfd-meal-dishes__check"
				type="button"
				aria-pressed={done}
				aria-label="{dish.name} is cooked"
				disabled={busy}
				onclick={() => oncheck(dish)}
			>
				<Tick on={done} />
			</button>
			<span class="wfd-meal-dishes__what">
				<span class="wfd-meal-dishes__name"><Struck on={done}>{dish.name}</Struck></span>
				{#if small}<span class="wfd-meal-dishes__detail wfd-label">{small}</span>{/if}
				{#if open}
					<TimerBadge timers={timersOf(dish)} />
					{#if progress}
						<span class="wfd-meal-dishes__bar" aria-hidden="true">
							<span
								class="wfd-meal-dishes__fill"
								style:inline-size="{cookFraction(progress) * 100}%"
							></span>
						</span>
					{/if}
				{/if}
			</span>
			{#if !done}
				<Button onclick={() => onopen(dish)}>{open ? 'Continue' : 'Cook'}</Button>
			{/if}
		</li>
	{/each}
	{#each others as name}
		<li class="wfd-meal-dishes__row wfd-meal-dishes__row--name">
			<span class="wfd-meal-dishes__name">{name}</span>
		</li>
	{/each}
</ul>

<style>
	.wfd-meal-dishes {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.wfd-meal-dishes__row {
		display: flex;
		gap: var(--wfd-space-group);
		align-items: center;
		min-block-size: var(--wfd-control);
		padding-block: var(--wfd-space-group);
		border-block-end: var(--wfd-border-thin) solid var(--wfd-color-track);
	}

	/* The olive edge is the place where you are: this dish is on the stove. */
	.wfd-meal-dishes__row--open {
		margin-inline: calc(-1 * var(--wfd-space-inset));
		padding-inline: calc(var(--wfd-space-inset) - var(--wfd-space-group)) var(--wfd-space-inset);
		border-inline-start: var(--wfd-space-group) solid var(--wfd-color-primary);
	}

	/* A side with no recipe has no check, so its name starts where the other names start. */
	.wfd-meal-dishes__row--name {
		padding-inline-start: calc(var(--wfd-control-min) + var(--wfd-space-group));
	}

	button.wfd-meal-dishes__check {
		display: grid;
		flex: none;
		place-items: center;
		inline-size: var(--wfd-control-min);
		block-size: var(--wfd-control-min);
		padding: 0;
		border: 0;
		background: none;
		box-shadow: none;
		cursor: pointer;

		&:focus-visible {
			outline: var(--wfd-border) solid var(--wfd-color-focus);
			outline-offset: var(--wfd-focus-inset);
		}
	}

	.wfd-meal-dishes__what {
		display: grid;
		flex: 1;
		gap: var(--wfd-space-tight);
		justify-items: start;
		min-inline-size: 0;
	}

	.wfd-meal-dishes__name {
		font-size: var(--wfd-font-size-name);
		font-weight: 600;
		line-height: var(--wfd-line-height-display);
		overflow-wrap: anywhere;
	}

	.wfd-meal-dishes__detail {
		color: var(--wfd-color-text-muted);
	}

	.wfd-meal-dishes__bar {
		inline-size: 100%;
		block-size: var(--wfd-space-tight);
		border-radius: var(--wfd-radius-pill);
		background: var(--wfd-color-track);
		overflow: hidden;
	}

	.wfd-meal-dishes__fill {
		display: block;
		block-size: 100%;
		background: var(--wfd-color-primary);
		transition: inline-size var(--wfd-motion-change) var(--wfd-ease-out);
	}
</style>
