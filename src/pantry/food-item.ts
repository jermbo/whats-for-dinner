// Reads the note of a food item: the other names, the kind of a staple, "never ask", "check", and
// the purchase date are properties. The table has one row for each package, and the section "Brands"
// has the brands.

import { parseAmount } from '../recipemd/amount';
import type { Amount } from '../recipemd/types';
import { isCount, measure, showAmount } from '../units';
import { readBrands } from './brands';
import { levelText, nearestLevel, readLevel } from './left';
import { readKind } from './staple';
import { PACKAGE_COLUMNS, readTable } from './table';
import type { FoodItem, Stock } from './types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function readFoodItem(
	name: string,
	properties: Record<string, unknown>,
	body: string
): FoodItem {
	return {
		name,
		aliases: textList(properties.aliases),
		differentFrom: textList(properties['different-from']),
		brands: readBrands(body),
		staple: readKind(properties.staple),
		neverAsk: String(properties.suggest ?? '').trim().toLowerCase() === 'never',
		check: properties.check === true || String(properties.check).trim().toLowerCase() === 'true',
		size: typeof properties.size === 'string' || typeof properties.size === 'number' ? parseAmount(String(properties.size)) : null,
		bought: dateOf(properties.bought),
		stocks: readStocks(body)
	};
}

// A row of the table with no place is not a row of the pantry, and a row with nothing in `Left` is
// not a package.
export function readStocks(text: string): Stock[] {
	return readTable(text, PACKAGE_COLUMNS)
		.filter((row) => row['place'] && row['left'])
		.map((row) => {
			const { place, left, size = '', 'use by': useBy = '' } = row;
			const amountText = amountOfLeft(left, parseAmount(size));
			return amountText === null
				? textStock(place, left, useBy, size)
				: makeStock(place, amountText, useBy, size);
		});
}

// A level becomes its amount: 1/4 of 1 gal is "1/4 gal", and "full" of 12 eggs is 12. A count, "0",
// and text such as "tap" stay. Null: a level with no amount, such as 3/4 of 2 packets.
function amountOfLeft(left: string, size: Amount | null): string | null {
	const level = readLevel(left);
	if (level === null) return left;
	if (!size) return null;
	const factor = size.factor * level;
	return isMeasured(size) || Number.isInteger(factor) ? showAmount(factor, size.unit) : null;
}

const isMeasured = (amount: Amount) => !isCount(measure(amount).kind);

// `amountText` is an amount, such as "300 ml" from a form or a meal. A measured package keeps the
// nearest level of it, so the row says what the note says.
export function makeStock(place: string, amountText: string, useBy: string, sizeText = ''): Stock {
	const given = parseAmount(amountText);
	if (!given) return textStock(place, amountText, useBy, sizeText);
	const size = sizeOf(given, parseAmount(sizeText));
	const { amount, left } = leftOf(given, size);
	return {
		place: place.trim(),
		amount,
		amountText: amountText.trim(),
		left,
		size,
		sizeText: size.text,
		useBy: dateOf(useBy)
	};
}

// A row that the plugin cannot count, such as "tap" or "half". It keeps its text, so that a write of
// a different row does not empty it.
function textStock(place: string, left: string, useBy: string, sizeText: string): Stock {
	return {
		place: place.trim(),
		amount: null,
		amountText: left.trim(),
		left: left.trim(),
		size: null,
		sizeText: sizeText.trim(),
		useBy: dateOf(useBy)
	};
}

function leftOf(given: Amount, size: Amount) {
	const part = given.factor <= 0 ? 0 : measure(given).value / measure(size).value;

	if (!isMeasured(size)) {
		const count = Math.round(part * size.factor);
		return { amount: { factor: count, unit: size.unit, text: String(count) }, left: String(count) };
	}
	const level = nearestLevel(part);
	const factor = size.factor * level;
	const amount = { factor, unit: size.unit, text: showAmount(factor, size.unit) };
	return { amount, left: levelText(level) };
}

// Each row has a size, so that its bar has an end. A size that is missing, has no number, or does
// not compare gives the row its own amount as its size, and a package is never more than full.
function sizeOf(amount: Amount, size: Amount | null): Amount {
	const hasSize = size !== null && size.factor > 0;
	if (amount.factor <= 0) return hasSize ? size : amount;
	if (!hasSize) return amount;
	const left = measure(amount);
	const full = measure(size);
	if (left.kind !== full.kind) return amount;
	return left.value > full.value ? amount : size;
}

const dateOf = (value: unknown) =>
	typeof value === 'string' && DATE.test(value.trim()) ? value.trim() : null;

// A property can be one text or a list of texts.
function textList(value: unknown): string[] {
	const list = Array.isArray(value) ? value : [value];
	return list
		.filter((item): item is string => typeof item === 'string')
		.map((item) => item.trim())
		.filter(Boolean);
}
