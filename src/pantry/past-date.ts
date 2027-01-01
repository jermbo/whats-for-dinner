// Packages past their use-by date. A date is not exact, so only you can tell if the food is good.
// Until you do, no meal is planned to save it.

import { addDays, daysBetween } from '../dates';
import { withFood } from './empty-row';
import type { Stock } from './types';

// Food that is still good gets this many days, and then the plugin asks again. It is short, because
// the food is old already.
export const GOOD_DAYS = 3;

// A date before today is past. The date of today is not.
export const isPast = ({ useBy }: Stock, today: string) =>
	useBy !== null && daysBetween(today, useBy) < 0;

export const pastPackages = (stocks: Stock[], today: string) =>
	withFood(stocks).filter((stock) => isPast(stock, today));

// "Still good": each old package gets a new date.
export const withNewDate = (stocks: Stock[], today: string) =>
	stocks.map((stock) =>
		isPast(stock, today) ? { ...stock, useBy: addDays(today, GOOD_DAYS) } : stock
	);

// "Gone": the old packages go out, and each other package stays.
export const withoutPast = (stocks: Stock[], today: string) =>
	stocks.filter((stock) => !isPast(stock, today));
