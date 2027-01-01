import type { Counted } from '../cook/out-of-pantry';
import type { Settings } from '../settings';
import type { Setup } from '../setup/screen';

export type CookResult = {
	// The ingredients that you used, each with its amount and its food item.
	used: Counted[];
	// The food items that the meal could not take food from, by the path of the note.
	check: string[];
	rating: number | null;
	note: string;
	photo: Blob | null;
};

// A page that covers the four parts of the kitchen.
export type KitchenPage =
	| { is: 'intake' }
	| { is: 'convert'; path: string }
	| { is: 'edit'; path: string }
	| { is: 'gallery'; path: string }
	| { is: 'new-occasion' };

// The fifth part is there only while an occasion is active.
export type Part = 'pantry' | 'recipes' | 'plan' | 'shop' | 'occasion';

// What the plugin keeps in its data file: the paths of the food items whose suggestion you skipped
// for this trip, the settings, and the step of setup. The cart is not here. It is in the note of
// the trip, which Obsidian moves to your other device.
export type Saved = { skipped: string[]; settings: Settings; setup?: Setup };

export type Disk = {
	load: () => Promise<Partial<Saved> | null>;
	save: (data: Saved) => Promise<void>;
};
