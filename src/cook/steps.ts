// Divides the instructions of a recipe into steps. The specification does not define a step, so
// the plugin has its own rule: each item of a list is a step. With no list, each paragraph is a step.

import { allIngredients } from '../match/match';
import { foodNameOf, nameKey, showName } from '../match/names';
import { parseAmount } from '../recipemd/amount';
import { readBlocks, type Block } from '../recipemd/blocks';
import type { Ingredient, Recipe } from '../recipemd/types';

// A photo of a step, in the note below the text of the step. The mark `|best` tells the best one.
// `link` is the whole link, as the note has it, so that "Edit" can write it again.
export type StepPhoto = { name: string; best: boolean; link: string };

export type Step = {
	text: string;
	// The heading above the step, such as "Gravy", or null.
	heading: string | null;
	// In the sequence of the note: the newest photo is the last.
	photos: StepPhoto[];
	// The photo that the step page shows: the best photo, or the newest.
	photo: string | null;
	// The ingredients that the text of the step names.
	ingredients: Ingredient[];
	// The first time in the text, in seconds, for the timer.
	seconds: number | null;
};

// The plugin writes its record of cooked meals below this heading. It is not a step.
export const RECORD_HEADING = 'Cooked';

// A time is a number and a unit: "8 minutes", "1 1/2 hours", "½ hour". The number has the same
// forms as an amount of an ingredient.
const NUMBER = String.raw`\d+\s+\d+\s*/\s*\d+|\d+\s*/\s*\d+|\d*[.,]\d+|\d*\s*[¼-¾⅐-⅞]|\d+`;
const UNIT = 'hours?|hrs?|minutes?|mins?|seconds?|secs?';
const TIME = new RegExp(`(${NUMBER})[\\s-]*(${UNIT})\\b`, 'gi');
// The text between two parts of one time: "1 hour and 30 minutes", "1 hour, 30 minutes".
const BETWEEN = /^[\s,]*(and)?\s*$/i;

const secondsPer = (unit: string) => {
	const first = unit[0].toLowerCase();
	return first === 'h' ? 3600 : first === 'm' ? 60 : 1;
};

// The first time in the text is the time of the timer. A time can have parts, from large to small.
function secondsIn(text: string): number | null {
	const parts = [...text.matchAll(TIME)].map((match) => {
		const unit = secondsPer(match[2]);
		const count = parseAmount(match[1])?.factor ?? 0;
		return { start: match.index, end: match.index + match[0].length, unit, seconds: count * unit };
	});
	if (!parts.length) return null;

	let seconds = parts[0].seconds;
	for (let at = 1; at < parts.length; at++) {
		const between = text.slice(parts[at - 1].end, parts[at].start);
		const isNextPart = parts[at].unit < parts[at - 1].unit && BETWEEN.test(between);
		if (!isNextPart) break;
		seconds += parts[at].seconds;
	}
	return Math.round(seconds);
}

// Steps that are together in the instructions, with the heading above them. `blocks` has the lists,
// or with no list, the paragraphs.
export type StepPart = { heading: { text: string; start: number } | null; blocks: Block[] };

const LEAD = /^(?:for|make|to make|prepare)\s+/i;
const ARTICLE = /^the\s+/i;

// "For the gravy:" and "Gravy" name the same recipe section.
export const sectionKey = (heading: string) =>
	nameKey(showName(heading).trim().replace(LEAD, '').replace(ARTICLE, ''));

// The parts of the instructions that have steps. The first part is the text up to the second
// heading. A later part counts only if its list has numbers, or if a group of ingredients has the
// name of its heading. Thus "Tips" with bullets is no step. The writer of a step photo and "Edit"
// use the same parts, so that a photo goes to the step that you see.
export function stepParts(lines: string[], groups: string[]): StepPart[] {
	const all = readBlocks(lines);
	const record = all.findIndex(
		(block) => block.type === 'heading' && block.text === RECORD_HEADING
	);
	const own = record === -1 ? all : all.slice(0, record);
	const sections = new Set(groups.map(sectionKey));

	// A callout, such as the preparation, can be above the first heading.
	const first = own.findIndex((block) => block.type !== 'other');
	const starts = own.flatMap((block, at) => (block.type === 'heading' && at > first ? [at] : []));
	return [0, ...starts].flatMap((from, part): StepPart[] => {
		const blocks = own.slice(from, starts[part]);
		const top = blocks.find((block) => block.type !== 'other');
		const heading =
			top?.type === 'heading' ? { text: showName(top.text), start: top.start } : null;
		const isSection = heading !== null && sections.has(sectionKey(heading.text));

		const lists = blocks.filter(
			(block) => block.type === 'list' && (part === 0 || isSection || block.numbered)
		);
		if (lists.length) return [{ heading, blocks: lists }];
		const paragraphs = blocks.filter((block) => block.type === 'paragraph');
		const counts = paragraphs.length > 0 && (part === 0 || isSection);
		return counts ? [{ heading, blocks: paragraphs }] : [];
	});
}

// A photo in a step is a link to an image. It is not text of the step, so the step page does not
// show it, and a timer or an ingredient does not come from it.
const PHOTO = /!\[\[([^\]|]+\.(?:jpe?g|png|webp|gif|heic|avif))(?:\|([^\]]*))?\]\]/gi;

function withoutPhotos(text: string): { text: string; photos: StepPhoto[] } {
	const photos = [...text.matchAll(PHOTO)].map((match) => ({
		link: match[0],
		name: match[1],
		best: (match[2] ?? '').split('|').some((one) => one.trim().toLowerCase() === 'best')
	}));
	return { text: text.replace(PHOTO, ' ').replace(/\s+/g, ' ').trim(), photos };
}

export function readSteps(recipe: Recipe): Step[] {
	if (!recipe.instructions) return [];

	const groups = recipe.groups.map((group) => group.title);
	const parts = stepParts(recipe.instructions.split(/\r?\n/), groups);
	const sources = parts.flatMap(({ heading, blocks }) =>
		blocks
			.flatMap((block) => {
				if (block.type === 'list') return block.items;
				return block.type === 'paragraph' ? [block.text.replace(/\n/g, ' ')] : [];
			})
			.map((source) => ({ source, heading: heading?.text ?? null }))
	);

	const ingredients = allIngredients(recipe).map((ingredient) => {
		const key = nameKey(foodNameOf(ingredient.name));
		return { ingredient, key, lastWord: key.split(' ').pop() ?? '' };
	});

	return sources.map(({ source, heading }) => {
		const { text, photos } = withoutPhotos(source);
		const best = photos.find((photo) => photo.best) ?? photos.at(-1);
		const words = ` ${nameKey(text)} `;
		const named = ingredients.filter(
			({ key, lastWord }) =>
				words.includes(` ${key} `) || (lastWord.length >= 4 && words.includes(` ${lastWord} `))
		);
		return {
			text,
			heading,
			photos,
			photo: best?.name ?? null,
			ingredients: named.map(({ ingredient }) => ingredient),
			seconds: secondsIn(text)
		};
	});
}
