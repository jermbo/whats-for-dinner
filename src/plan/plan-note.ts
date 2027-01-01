// The plan of the week is a note with one task for each meal, and one indented line for each side:
//
//   - [ ] [[Recipes/Tacos|Tacos]] · 2026-10-11 · prep done · cooked
//   	- [[Recipes/Honey glazed carrots|Honey glazed carrots]] · cooked
//   	- Salad
//   	- buy: [[Recipes/Tortillas|Tortillas]]
//
// The word "cooked" tells that the food of the dish left the pantry already. A recipe with recipe
// sections names them: "cooked: Stock, Gravy". A line "make:" or "buy:" is for food that a
// different recipe makes. With no such line, you make the food.
//
// A meal has no fixed day: the date is the day on which you flagged it for tonight, and it has no
// effect on another day. A task with a mark is a meal that left the plan, from a note of before the
// cooked meals left the note.
//
// The note is yours. A change of the plan changes only the lines of the meals and their sides, and
// each change starts from the text of the note, so the other text stays.

// A side is a recipe, or only a name such as "Salad". A side with only a name has no path.
export type NewSide = { path: string | null; name: string };
// What you cooked of a dish: all of it, or the names of its recipe sections.
export type Cooked = 'all' | string[];
export const isStarted = (done: Cooked) => done === 'all' || done.length > 0;
export type PlannedSide = NewSide & { done: Cooked };
// Food that a different recipe makes, with what you decided.
export type PlannedFood = { path: string; name: string; buy: boolean; done: Cooked };

export type PlannedMeal = {
	path: string;
	cooked: boolean;
	// The day that you gave the meal, as year-month-day, or null.
	day: string | null;
	// You confirmed the preparation of the recipe.
	prepDone: boolean;
	done: Cooked;
	sides: PlannedSide[];
	foods: PlannedFood[];
};

const MEAL = /^\s*[-*]\s+\[([ xX])\]\s+(\[\[([^\]|#]+)[^\]]*\]\])(.*)$/;
// An indented item that is not a task. A task below a meal is your own text.
const SIDE = /^[ \t]+[-*]\s+(?!\[[ xX]\]\s)(.+)$/;
const LINK = /^\[\[([^\]|#]+)[^\]|]*(?:\|([^\]]+))?\]\]/;
const DAY = /\b\d{4}-\d{2}-\d{2}\b/;
const PREP_DONE = /\bprep done\b/i;
const COOKED = /·\s*cooked(?::\s*([^·]+))?\s*(?:·|$)/i;
const FOOD = /^(make|buy):\s*(?=\[\[)/i;

const withMd = (path: string) => (path.endsWith('.md') ? path : `${path}.md`);

// The link stays as you wrote it, so a change of a meal does not change its name in the note.
type MealLine = { meal: PlannedMeal; link: string };

function readMeal(line: string): MealLine | null {
	const match = MEAL.exec(line);
	if (!match) return null;

	const [, mark, link, target, facts] = match;
	return {
		link,
		meal: {
			path: withMd(target.trim()),
			cooked: mark !== ' ',
			day: DAY.exec(facts)?.[0] ?? null,
			prepDone: PREP_DONE.test(facts),
			done: readCooked(facts),
			sides: [],
			foods: []
		}
	};
}

function readCooked(facts: string): Cooked {
	const cooked = COOKED.exec(facts);
	if (!cooked) return [];
	if (!cooked[1]) return 'all';
	return cooked[1].split(',').map((name) => name.trim()).filter(Boolean);
}

function showCooked(done: Cooked): string | null {
	if (done === 'all') return 'cooked';
	return done.length ? `cooked: ${done.join(', ')}` : null;
}

// The link at the start of a text, as a path and a name, and the facts after it.
function readLink(text: string) {
	const link = LINK.exec(text);
	if (!link) return null;
	const target = link[1].trim();
	const name = (link[2] ?? target.split('/').pop() ?? target).trim();
	return { path: withMd(target), name, facts: text.slice(link[0].length) };
}

// The lines below a meal: a side, or food that a different recipe makes.
type Below = { is: 'side'; side: PlannedSide } | { is: 'food'; food: PlannedFood };

function readBelow(line: string): Below | null {
	const text = SIDE.exec(line)?.[1].trim();
	if (!text) return null;
	const choice = FOOD.exec(text);
	const link = readLink(choice ? text.slice(choice[0].length) : text);
	if (!link) return { is: 'side', side: { path: null, name: text, done: [] } };

	const { path, name, facts } = link;
	const done = readCooked(facts);
	if (!choice) return { is: 'side', side: { path, name, done } };
	return { is: 'food', food: { path, name, buy: choice[1].toLowerCase() === 'buy', done } };
}

function showMeal({ cooked, day, prepDone, done }: PlannedMeal, link: string): string {
	const task = `- [${cooked ? 'x' : ' '}] ${link}`;
	return [task, day, prepDone ? 'prep done' : null, showCooked(done)].filter(Boolean).join(' · ');
}

const linkTo = (path: string, name: string) => `[[${path.replace(/\.md$/, '')}|${name}]]`;
const withFact = (text: string, done: Cooked) =>
	`\t- ${[text, showCooked(done)].filter(Boolean).join(' · ')}`;

const showSide = ({ path, name, done }: PlannedSide) =>
	withFact(path ? linkTo(path, name) : name, done);
const showFood = ({ path, name, buy, done }: PlannedFood) =>
	withFact(`${buy ? 'buy' : 'make'}: ${linkTo(path, name)}`, done);

// What each line of the note is: a meal, a line of the meal above it, or your own text.
type Role = { is: 'meal'; line: MealLine } | (Below & { of: string }) | null;

function rolesOf(lines: string[]): Role[] {
	let meal: string | null = null;
	return lines.map((line): Role => {
		const found = readMeal(line);
		if (found) {
			meal = found.meal.path;
			return { is: 'meal', line: found };
		}
		const below = meal ? readBelow(line) : null;
		if (below && meal) return { ...below, of: meal };
		meal = null;
		return null;
	});
}

const linesOf = (text: string) => text.split(/\r?\n/);

export function readPlan(text: string): PlannedMeal[] {
	const meals: PlannedMeal[] = [];
	for (const role of rolesOf(linesOf(text))) {
		if (role?.is === 'meal') meals.push(role.line.meal);
		if (role?.is === 'side') meals.at(-1)?.sides.push(role.side);
		if (role?.is === 'food') meals.at(-1)?.foods.push(role.food);
	}
	return meals;
}

// The index of the last line of a kind, or -1.
const lastOf = (roles: Role[], keep: (role: Role) => boolean) => roles.findLastIndex(keep);

const isOf = (role: Role, path: string) =>
	role?.is === 'meal' ? role.line.meal.path === path : role?.of === path;

// A recipe is the main dish of one meal. A line that the recipe has already, such as a meal that
// left with a mark, goes out with its sides, and the new meal comes after the last meal of the note.
export function addMeal(text: string, path: string, title: string): string {
	const meal = { path, cooked: false, day: null, prepDone: false, done: [], sides: [], foods: [] };
	const line = showMeal(meal, linkTo(path, title));

	const lines = linesOf(removeMeal(text, path));
	const last = lastOf(rolesOf(lines), (role) => role !== null);
	if (last === -1) return `${lines.join('\n').trimEnd()}\n\n${line}\n`.trimStart();

	lines.splice(last + 1, 0, line);
	return lines.join('\n');
}

export function changeMeal(
	text: string,
	path: string,
	change: Partial<Omit<PlannedMeal, 'sides' | 'foods'>>
): string {
	const lines = linesOf(text);
	const roles = rolesOf(lines);
	return lines
		.map((line, at) => {
			const role = roles[at];
			if (role?.is !== 'meal' || role.line.meal.path !== path) return line;
			return showMeal({ ...role.line.meal, ...change }, role.line.link);
		})
		.join('\n');
}

// One meal has the flag of a day. The meal that had it loses its date, and a date of a different
// day stays as your text.
export function flagMeal(text: string, path: string, day: string): string {
	const lines = linesOf(text);
	const roles = rolesOf(lines);
	return lines
		.map((line, at) => {
			const role = roles[at];
			if (role?.is !== 'meal') return line;
			const { meal, link } = role.line;
			if (meal.path === path) return showMeal({ ...meal, day }, link);
			return meal.day === day ? showMeal({ ...meal, day: null }, link) : line;
		})
		.join('\n');
}

// The meal and its sides go out.
export function removeMeal(text: string, path: string): string {
	const lines = linesOf(text);
	const roles = rolesOf(lines);
	return lines.filter((_, at) => !isOf(roles[at], path)).join('\n');
}

// The new line comes after the last line of its meal.
function addBelow(text: string, path: string, line: string): string {
	const lines = linesOf(text);
	const last = lastOf(rolesOf(lines), (role) => isOf(role, path));
	if (last === -1) return text;
	lines.splice(last + 1, 0, line);
	return lines.join('\n');
}

export const addSide = (text: string, path: string, side: NewSide): string =>
	addBelow(text, path, showSide({ ...side, done: [] }));

// The side at this place in the sides of the meal goes out.
export function removeSide(text: string, path: string, index: number): string {
	const lines = linesOf(text);
	const roles = rolesOf(lines);
	const sides = roles.flatMap((role, at) => (role?.is === 'side' && role.of === path ? [at] : []));
	const out = sides[index];
	return out === undefined ? text : lines.filter((_, at) => at !== out).join('\n');
}

// The food that a different recipe makes: you make it, or you buy it. The first decision adds the
// line, and the next one changes it.
export function setFood(text: string, path: string, food: PlannedFood): string {
	const lines = linesOf(text);
	const at = rolesOf(lines).findIndex(
		(role) => role?.is === 'food' && role.of === path && role.food.path === food.path
	);
	if (at === -1) return addBelow(text, path, showFood(food));
	lines[at] = showFood(food);
	return lines.join('\n');
}

// The dish of a meal that gets or loses the word "cooked": the main dish, a side, or food that you
// make. The section is null for a recipe with no recipe sections.
export type DishMark = {
	role: 'main' | 'side' | 'food';
	path: string;
	name: string;
	section: string | null;
};

function withCooked(done: Cooked, section: string | null, cooked: boolean): Cooked {
	if (section === null) return cooked ? 'all' : [];
	const others = done === 'all' ? [] : done.filter((name) => name !== section);
	return cooked ? [...others, section] : others;
}

export function markDish(text: string, path: string, dish: DishMark, cooked: boolean): string {
	const next = (done: Cooked) => withCooked(done, dish.section, cooked);
	if (dish.role === 'food') {
		const meal = readPlan(text).find((one) => one.path === path);
		const food = meal?.foods.find((one) => one.path === dish.path);
		const { path: recipe, name } = dish;
		return setFood(text, path, { path: recipe, name, buy: false, done: next(food?.done ?? []) });
	}

	const lines = linesOf(text);
	const roles = rolesOf(lines);
	return lines
		.map((line, at) => {
			const role = roles[at];
			if (dish.role === 'main' && role?.is === 'meal' && role.line.meal.path === path) {
				const { meal, link } = role.line;
				return showMeal({ ...meal, done: next(meal.done) }, link);
			}
			if (dish.role === 'side' && role?.is === 'side' && role.of === path && role.side.path === dish.path) {
				return showSide({ ...role.side, done: next(role.side.done) });
			}
			return line;
		})
		.join('\n');
}
