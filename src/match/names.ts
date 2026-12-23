import { withoutState } from './state-words';

// A wikilink in a recipe is the name of its note: "[[Pantry/Rice|rice]]" is "Rice".
const WIKILINK = /\[\[([^\]|#]+)[^\]]*\]\]/g;

// A word and its plural must give the same key: "cookie" and "cookies", "berry" and "berries",
// "leaf" and "leaves". The key is not on the screen, so it does not have to be a correct word:
// "olive" and "olives" are "olif".
function wordKey(word: string): string {
	const one = /(ch|sh|x|ss|o)es$/.test(word) ? word.slice(0, -2) : word.replace(/([^s])s$/, '$1');
	return one.replace(/(ie|y)$/, 'i').replace(/ve$/, 'f');
}

// The form of a name that the plugin compares: small letters, no marks, and no plural.
// "Chicken thighs" and "chicken thigh" have the same key.
export function nameKey(name: string): string {
	return name
		.replace(WIKILINK, (_, target: string) => target.split('/').pop() ?? '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim()
		.split(' ')
		.map(wordKey)
		.join(' ');
}

// "2 eggs, beaten" and "1 onion (diced)": the food is the text before the mark, and the rest is a
// note of the recipe. A text that starts with the mark has no name before it, so all of it is the
// name.
export function splitNote(text: string): { name: string; note: string } {
	const mark = /\s*[,(]/.exec(text);
	if (!mark || mark.index === 0) return { name: text, note: '' };
	return { name: text.slice(0, mark.index), note: text.slice(mark.index) };
}

// The name of the food of an ingredient: the note that it links to, or the text before a note. The
// state goes first, because "cold, salted water" has its food after the comma.
export function foodNameOf(ingredient: string): string {
	const link = /\[\[([^\]|#]+)[^\]]*\]\]/.exec(ingredient);
	if (link) return withoutState(link[1].split('/').pop() ?? '');
	return withoutState(splitNote(withoutState(ingredient)).name);
}

// The key of a food: "cold butter" and "Butter" are one food.
export const foodKey = (name: string) => nameKey(withoutState(name));

// The name as a person reads it: a wikilink shows its text, not its brackets.
export function showName(name: string): string {
	return name.replace(/\[\[([^\]|#]+)(?:\|([^\]]+))?[^\]]*\]\]/g, (_, target: string, text?: string) =>
		(text ?? target.split('/').pop() ?? '').trim()
	);
}
