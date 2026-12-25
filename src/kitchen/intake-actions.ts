import { TFile } from 'obsidian';
import { convertNote } from '../intake/convert';
import { editNote } from '../intake/edit';
import { recipeText, type IntakeDraft, type IntakeStart } from '../intake/recipe-text';
import { availablePath, notePathIn } from '../note-path';
import { pathInUse } from './path-in-use';
import { savePhoto, type PhotoActionsHost } from './photo-actions';
import { tried } from './tried';

// A note that is not a recipe, and the reason.
type Rejected = { path: string; reason: string };

export type IntakeActionsHost = PhotoActionsHost & {
	rejected: Rejected[];
	// The text of each note as intake opened it, by its path.
	opened: Map<string, string>;
	// The line of the note that you converted. The Recipes part shows it once more.
	keepConverted(line: Rejected | null): void;
};

// A stub is the note of a food item with no row, so the pantry knows the food and the Shop part
// shows it as out. Two lines with the same new food make one stub.
async function makeStubs(host: IntakeActionsHost, draft: Pick<IntakeDraft, 'ingredients'>) {
	const paths = new Set(
		draft.ingredients.flatMap((one) => (one.is === 'food' && one.isNew && one.link ? [one.link] : []))
	);
	for (const path of paths) {
		if (pathInUse(host.app.vault, path)) continue;
		await host.makeFolderOf(path);
		await host.app.vault.create(path, '');
	}
}

// Writes the note of a new recipe in the recipes folder, and gives its path. A name in use gets a
// number, such as "Pancakes 1.md", so "Save" never writes over a recipe. The source photos go into
// the vault only now: intake that you close with no "Save" leaves nothing.
async function saveRecipe(
	host: IntakeActionsHost,
	draft: IntakeDraft,
	photos: Blob[]
): Promise<string> {
	const wanted = notePathIn(host.where.recipes, draft.title).replace(/^\//, '');
	const path = availablePath(wanted.replace(/\.md$/, ''), 'md', (path) =>
		pathInUse(host.app.vault, path)
	);
	const name = path.slice(path.lastIndexOf('/') + 1, -'.md'.length);

	const sourcePhotos = [...draft.sourcePhotos];
	for (const photo of photos) sourcePhotos.push(await savePhoto(host, photo, name, { is: 'source' }));

	await host.makeFolderOf(path);
	await host.app.vault.create(path, recipeText({ ...draft, sourcePhotos }));
	await makeStubs(host, draft);
	return path;
}

// "Convert" and "Edit" replace the text of the same note. The note keeps its name, so each link to
// it still works, and its property block stays. The core plugin "File recovery" keeps the old
// version. New source photos come after the photos that the note has.
//
// The note can change while intake is open: your other device adds the record of a meal, or a step
// photo. The first "Save" stops then, and the second one is your answer that it can go.
async function replaceRecipe(
	host: IntakeActionsHost,
	path: string,
	properties: string,
	draft: IntakeDraft,
	photos: Blob[]
) {
	const file = host.app.vault.getAbstractFileByPath(path);
	if (!(file instanceof TFile)) throw new Error(`The note "${path}" is not in the vault now.`);

	const now = await host.app.vault.read(file);
	if (now !== host.opened.get(path)) {
		host.opened.set(path, now);
		throw new Error('The note changed after you opened it. Tap "Save" again to write over that change.');
	}

	const sourcePhotos = [...draft.sourcePhotos];
	for (const photo of photos) {
		sourcePhotos.push(await savePhoto(host, photo, file.basename, { is: 'source' }));
	}
	const recipe = recipeText({ ...draft, sourcePhotos });
	const text = properties ? `${properties}\n${recipe}` : recipe;
	await host.app.vault.process(file, () => text);
	host.opened.set(path, text);
	await makeStubs(host, draft);
}

// What intake can write and read. Each write tells you in a notice when it fails.
export function intakeActions(host: IntakeActionsHost) {
	return {
		saveRecipe: (draft: IntakeDraft, photos: Blob[]) =>
			tried('The recipe is not saved', () => saveRecipe(host, draft, photos)),
		editRecipe: (path: string, properties: string, draft: IntakeDraft, photos: Blob[]) =>
			tried('The recipe is not saved', () => replaceRecipe(host, path, properties, draft, photos)),
		convertRecipe: async (path: string, properties: string, draft: IntakeDraft, photos: Blob[]) => {
			const line = host.rejected.find((one) => one.path === path) ?? null;
			const done = await tried('The note is not converted', () =>
				replaceRecipe(host, path, properties, draft, photos)
			);
			if (done) host.keepConverted(line);
			return done;
		},
		// The fields of intake for a note that is not a recipe, or for a recipe. Null when the note
		// is gone, or when a recipe to edit is not a recipe now.
		readForIntake: async (page: { is: 'convert' | 'edit'; path: string }): Promise<IntakeStart | null> => {
			const file = host.app.vault.getAbstractFileByPath(page.path);
			if (!(file instanceof TFile)) return null;
			const text = await host.app.vault.read(file);
			host.opened.set(page.path, text);
			return page.is === 'convert' ? convertNote(text, file.basename) : editNote(text);
		}
	};
}
