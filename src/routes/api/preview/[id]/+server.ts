import { error, json } from '@sveltejs/kit';
import { classicsDeck } from '#lib/decks/classics.ts';
import { findPreview } from '#lib/server/deezer.ts';
import type { RequestHandler } from './$types';

// Look tracks up by deck id only, so this endpoint can't be used as an open Deezer proxy.
const byId = new Map(classicsDeck.map((t) => [t.id, t]));

export const GET: RequestHandler = async ({ params, setHeaders }) => {
	const track = byId.get(params.id);
	if (!track) error(404, 'Unknown track');

	const hit = await findPreview(track.artist, track.title);
	if (!hit) error(404, 'No preview available');

	setHeaders({ 'cache-control': 'private, max-age=300' });
	return json({ preview: hit.preview, cover: hit.cover, deezerUrl: hit.deezerUrl });
};
