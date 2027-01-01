// What Cook Mode keeps for one dish, so that a restart of Obsidian does not lose it. The session of
// Cook day and the session of a meal both have it for each open dish.

export type SavedTimer = { step: number; end: number; rung: boolean; seconds: number };

export type SavedCook = {
	page: number;
	onCounter: boolean[];
	picked: (string | null)[];
	checked: boolean[];
	timers: SavedTimer[];
};

export const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);
export const isList = (value: unknown, is: (one: unknown) => boolean): boolean =>
	Array.isArray(value) && value.every(is);

const isTimer = (value: unknown): value is SavedTimer =>
	isRecord(value) &&
	typeof value.step === 'number' &&
	typeof value.end === 'number' &&
	typeof value.rung === 'boolean' &&
	typeof value.seconds === 'number';

export const isCook = (value: unknown): value is SavedCook =>
	isRecord(value) &&
	typeof value.page === 'number' &&
	isList(value.onCounter, (one) => typeof one === 'boolean') &&
	isList(value.picked, (one) => one === null || typeof one === 'string') &&
	isList(value.checked, (one) => typeof one === 'boolean') &&
	isList(value.timers, isTimer);
