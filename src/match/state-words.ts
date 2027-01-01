// A recipe says "cold butter" and "lukewarm water", but you buy butter, and water comes from the
// tap. These words tell only the state of a food at the stove, so they are not part of its name.

const STATE = String.raw`(?:ice[- ]cold|cold|luke[- ]?warm|warm|room[- ]temp(?:erature)?|melted|softened)`;
// "Cold cuts" and "cold brew" are foods of their own.
const FIRST_STATE = new RegExp(String.raw`^${STATE}(?:\s*,\s*|\s+(?:and\s+)?)(?!cuts?\b|brew\b)(?=\S)`, 'i');
const FRESH_PEPPER = /^fresh(?:ly)?[- ](?:ground|cracked|milled)\s+(?=(?:\p{L}+\s+)?pepper(?:corns?)?\b)/iu;
// "Coconut water" and "sparkling water" are foods, so only these words go before water.
const WATER = /^(?:(?:very|hot|warm|boiling|simmering|iced?|chilled|tap|filtered|fresh|salted|plain)[\s,]+)*water$/i;

export function withoutState(name: string): string {
	const text = name.trim().replace(FIRST_STATE, '').replace(FRESH_PEPPER, '');
	return WATER.test(text) ? 'water' : text;
}

// You never buy water for a recipe, and you are never out of it.
export const isWater = (name: string) => withoutState(name).toLowerCase() === 'water';
