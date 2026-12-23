import { describe, expect, it } from 'vitest';
import { isWater, withoutState } from '../../src/match/state-words';

describe('a word of state is not a part of the name', () => {
	it.each([
		['cold butter', 'butter'],
		['room temperature eggs', 'eggs'],
		['melted butter', 'butter'],
		['freshly ground black pepper', 'black pepper'],
		['fresh ground pepper', 'pepper'],
		['lukewarm water', 'water']
	])('"%s" is "%s"', (name, food) => {
		expect(withoutState(name)).toBe(food);
	});

	it.each(['cold cuts', 'cold brew', 'ground beef', 'salt'])('"%s" keeps its name', (name) => {
		expect(withoutState(name)).toBe(name);
	});
});

describe('water', () => {
	it.each(['water', 'cold water', 'room temp water', 'hot water', 'Ice water'])('"%s" is water', (name) => {
		expect(isWater(name)).toBe(true);
	});

	it.each(['coconut water', 'watermelon', 'sparkling water'])('"%s" is a food of its own', (name) => {
		expect(isWater(name)).toBe(false);
	});
});
