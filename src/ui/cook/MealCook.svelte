<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { cookFraction, type CookProgress } from '../../cook/cook-pages';
	import type { FoodChange } from '../../cook/food-change';
	import { countMeal } from '../../cook/out-of-pantry';
	import { pickFood } from '../../cook/pick-food';
	import type { SavedCook } from '../../cook/saved-cook';
	import type { Kitchen } from '../../kitchen-state.svelte';
	import type { DishResult, MealResult } from '../../kitchen/meal-actions';
	import { showName } from '../../match/names';
	import { dishesOf, type MealDish } from '../../plan/dishes';
	import { madeAmount } from '../../plan/made-amount';
	import { isMarked, withMarks, type MealSession } from '../../plan/meal-session';
	import type { Meal } from '../../plan/types';
	import { cover } from '../cover';
	import { keepScreenOn } from '../keep-screen-on.svelte';
	import Button from '../parts/Button.svelte';
	import CookMode from './CookMode.svelte';
	import type { CookTimers } from './cook-timers.svelte';
	import DishChips, { type DishChip } from './DishChips.svelte';
	import MealDishes from './MealDishes.svelte';
	import MealFinish from './MealFinish.svelte';
	import type { TimerInfo } from './TimerBadge.svelte';

	// A full meal on one screen: the overview, and Cook Mode for each dish that you opened. An open
	// dish stays behind the screen with its page, its counter, and its timers. "Done" on a dish takes
	// its food out of the pantry at once. The session is saved on this device, so "Exit" loses nothing.
	type Props = { kitchen: Kitchen; meal: Meal; onclose: () => void };
	let { kitchen, meal, onclose }: Props = $props();

	const uid = $props.id();
	// The meal leaves the plan at the end, and the screen still needs its path.
	const { path } = untrack(() => meal);

	const session = untrack(() => kitchen.readMealSession(path));
	let marks = $state<Record<string, boolean>>(session?.marks ?? {});
	// The food that each finished dish took. It is plain data that only changes as a whole.
	let taken = $state.raw<Record<string, FoodChange[]>>(session?.taken ?? {});

	const dishes = $derived(dishesOf(withMarks(meal, marks), kitchen.recipes).dishes);
	const isDone = (dish: MealDish) => isMarked(dish, marks);
	const toCook = $derived(dishes.filter((dish) => !isDone(dish)));
	const cooked = $derived(dishes.filter(isDone));
	const nameOnly = $derived(meal.sides.filter((side) => !side.entry).map((side) => side.name));

	// What Cook Mode reads when its dish starts, and what it keeps after that.
	const restores: Record<string, SavedCook> = { ...session?.cooks };
	const kept = $state<Record<string, SavedCook>>({ ...session?.cooks });
	const firstOpen = () =>
		(session?.order ?? []).filter((key) => toCook.some((dish) => dish.key === key));
	let started = $state<string[]>(firstOpen());
	const firstView = () => {
		const view = session?.view ?? 'meal';
		return started.includes(view) ? view : 'meal';
	};
	// "meal", "finish", or the key of a dish.
	let view = $state(firstView());
	const timers = $state<Record<string, CookTimers>>({});
	const progress = $state<Record<string, CookProgress>>({});
	let busy = $state(false);

	// A short wait after the last change, so that a tap on a check does not write at once. "Exit"
	// and a restart write at once.
	const WAIT_MS = 800;
	let latest: MealSession | null = null;
	let wait: ReturnType<typeof setTimeout> | undefined;
	let isOver = false;
	function flush() {
		clearTimeout(wait);
		if (latest && !isOver) kitchen.writeMealSession(path, latest);
	}
	onDestroy(flush);
	$effect(() => {
		latest = {
			v: 1,
			savedAt: Date.now(),
			view,
			order: [...started],
			cooks: Object.fromEntries(
				started.flatMap((key) => (kept[key] ? [[key, $state.snapshot(kept[key])]] : []))
			),
			marks: { ...marks },
			taken
		};
		clearTimeout(wait);
		wait = setTimeout(flush, WAIT_MS);
	});

	$effect(() => {
		if (kitchen.settings.keepScreenOn) return keepScreenOn();
	});

	const timersOf = (key: string): TimerInfo[] => {
		const set = timers[key];
		if (!set) return [];
		return set.all.map((one) => ({ rung: one.rung, left: set.secondsLeft(one), total: one.seconds }));
	};

	const chipOf = (key: string, label: string): DishChip<string> => ({
		key,
		label,
		start: null,
		urgency: 'later',
		cooking: started.includes(key),
		fraction: progress[key] ? cookFraction(progress[key]) : 0,
		timers: timersOf(key)
	});
	const chips = $derived([
		chipOf('meal', 'Meal'),
		...toCook.map((dish) => chipOf(dish.key, dish.name))
	]);

	function show(key: string) {
		view = key;
		if (key !== 'meal' && !started.includes(key)) started = [...started, key];
	}

	// The dish is over: a new start of it starts new.
	function closeDish(key: string) {
		started = started.filter((one) => one !== key);
		delete timers[key];
		delete progress[key];
		delete kept[key];
		delete restores[key];
	}

	async function cook(dish: MealDish, result: DishResult) {
		if (busy) return;
		busy = true;
		const changes = await kitchen.meal.cookDish(meal, dish, result);
		busy = false;
		if (!changes) return;
		taken = { ...taken, [dish.key]: changes };
		marks[dish.key] = true;
		closeDish(dish.key);
		view = toCook.length ? 'meal' : 'finish';
	}

	// The check of the overview: all food of the dish, with the food items of "Get out".
	function cookAll(dish: MealDish) {
		const matches = dish.entry.match.ingredients;
		const picked = kept[dish.key]?.picked ?? matches.map((one) => pickFood(one)?.path ?? null);
		const { counted, check } = countMeal(matches, picked);
		return cook(dish, { used: counted, check, made: madeAmount(dish) });
	}

	async function undo(dish: MealDish) {
		if (busy) return;
		busy = true;
		const undone = await kitchen.meal.undoDish(meal, dish, taken[dish.key] ?? []);
		busy = false;
		if (!undone) return;
		const { [dish.key]: _, ...others } = taken;
		taken = others;
		marks[dish.key] = false;
	}

	// --- The end of the meal. ---

	const cookedPaths = $derived([...new Set(cooked.map((dish) => dish.path))]);
	const titleOf = (recipe: string) =>
		showName(kitchen.recipes.find((entry) => entry.path === recipe)?.recipe.title ?? recipe);
	const takenRows = $derived(
		cooked.flatMap((dish) =>
			(taken[dish.key] ?? []).flatMap((change) =>
				change.need ? [{ change, dish: dish.name }] : []
			)
		)
	);

	let foot = $state<HTMLElement>();
	async function finish(result: Omit<MealResult, 'sides'>) {
		if (busy) return;
		busy = true;
		const sides = meal.sides.filter((side) => !side.path || !side.entry || cookedPaths.includes(side.path));
		const isSaved = await kitchen.meal.finishMeal(meal, { ...result, sides });
		busy = false;
		if (!isSaved) return;
		isOver = true;
		kitchen.writeMealSession(path, null);
		kitchen.notify('The pantry is correct again.');
		closeFrom(foot?.querySelector('button[type="submit"]'));
	}

	const closeFrom = (source: EventTarget | null | undefined) =>
		source instanceof HTMLElement ? cover(source, 'bg', onclose) : onclose();

	// "Exit" keeps the session. A timer rings only while this screen is open, so a running timer gets
	// a notice, so that it does not surprise you.
	const running = $derived(
		started.reduce((sum, key) => sum + timersOf(key).filter((one) => !one.rung).length, 0)
	);
	function exit(event: MouseEvent) {
		flush();
		if (running) {
			kitchen.notify(
				`${running === 1 ? '1 timer keeps' : `${running} timers keep`} its time. It rings only while the meal is open.`
			);
		}
		closeFrom(event.currentTarget);
	}
</script>

<article class="wfd-meal-cook">
	<div class="wfd-meal-cook__bar">
		<span class="wfd-meal-cook__name wfd-label">{titleOf(path)}</span>
		<Button kind="link" onclick={exit}>Exit</Button>
	</div>

	{#if view !== 'finish'}
		<DishChips {chips} active={view} onpick={show} />
	{/if}

	<div class="wfd-meal-cook__stage">
		<div class="wfd-meal-cook__panel" hidden={view !== 'meal'}>
			<div class="wfd-meal-cook__card">
				<MealDishes
					{dishes}
					others={nameOnly}
					{isDone}
					isOpen={(dish) => started.includes(dish.key)}
					progressOf={(dish) => progress[dish.key]}
					timersOf={(dish) => timersOf(dish.key)}
					{busy}
					onopen={(dish) => show(dish.key)}
					oncheck={(dish) => (isDone(dish) ? undo(dish) : cookAll(dish))}
				/>
			</div>
			<div class="wfd-meal-cook__foot">
				<Button
					kind={toCook.length ? 'quiet' : 'olive'}
					disabled={!cooked.length || busy}
					onclick={() => (view = 'finish')}
				>
					Finish the meal
				</Button>
			</div>
		</div>

		{#if view === 'finish'}
			<div class="wfd-meal-cook__panel">
				<div class="wfd-meal-cook__card">
					<MealFinish
						id="{uid}-finish"
						recipes={cookedPaths.map((recipe) => ({ path: recipe, name: titleOf(recipe) }))}
						taken={takenRows}
						notCooked={toCook.map((dish) => dish.name)}
						ondone={finish}
					/>
				</div>
				<div class="wfd-meal-cook__foot wfd-meal-cook__foot--two" bind:this={foot}>
					<Button disabled={busy} onclick={() => (view = 'meal')}>← Back</Button>
					<Button kind="olive" type="submit" form="{uid}-finish" disabled={busy}>
						{busy ? 'One moment' : 'Finish'}
					</Button>
				</div>
			</div>
		{/if}

		{#each started as key (key)}
			{@const dish = dishes.find((one) => one.key === key)}
			{#if dish}
				<div class="wfd-meal-cook__panel" hidden={view !== key}>
					<CookMode
						{kitchen}
						entry={dish.entry}
						mealDish={dish}
						onmealdish={(result) => cook(dish, result)}
						restore={restores[key] ?? null}
						onsave={(saved) => (kept[key] = saved)}
						onleave={() => (view = 'meal')}
						onclose={() => (view = 'meal')}
						ontimers={(set) => (timers[key] = set)}
						onprogress={(where) => (progress[key] = where)}
					/>
				</div>
			{/if}
		{/each}
	</div>
</article>

<style>
	/* The dark frame of Cook Mode, so that the two read as one. */
	.wfd-meal-cook {
		display: flex;
		flex-direction: column;
		gap: var(--wfd-space-stack);
		block-size: 100%;
		padding: var(--wfd-space-page) var(--wfd-space-page) 0;
		overflow-x: clip;
		background: var(--wfd-color-frame);
		color: var(--wfd-color-on-frame);
		container-type: inline-size;
	}

	:global(.view-content.wfd:has(> .wfd-meal-cook)) {
		background: var(--wfd-color-frame);
	}

	.wfd-meal-cook__bar {
		display: flex;
		flex: none;
		gap: var(--wfd-space-section);
		align-items: center;
		justify-content: space-between;
	}

	.wfd-meal-cook__name {
		min-inline-size: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* The stage has the height that is left. Cook Mode keeps its two buttons at the foot of it. */
	.wfd-meal-cook__stage {
		flex: 1;
		min-block-size: 0;
	}

	.wfd-meal-cook__panel {
		block-size: 100%;
		min-block-size: 0;
		overflow-y: auto;

		&[hidden] {
			display: none;
		}

		/* Cook Mode has the padding of the frame already, so here it gives its side back. */
		& > :global(.wfd-cook) {
			margin-inline: calc(-1 * var(--wfd-space-page));
			padding-block-start: 0;
		}
	}

	.wfd-meal-cook__card {
		padding: var(--wfd-space-inset);
		border-radius: var(--wfd-radius-card);
		background: var(--wfd-color-surface);
		color: var(--wfd-color-text);
	}

	.wfd-meal-cook__foot {
		display: grid;
		gap: var(--wfd-space-stack);
		margin-block: var(--wfd-space-stack)
			calc(max(var(--safe-area-inset-bottom, 0px), var(--wfd-space-page)) + var(--wfd-space-bar));
	}

	.wfd-meal-cook__foot--two {
		grid-template-columns: 1fr 2fr;
	}
</style>
