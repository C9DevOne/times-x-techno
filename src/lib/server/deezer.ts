/**
 * Deezer preview lookup (server-only).
 *
 * Deezer's API has no CORS headers and its preview URLs are signed with an
 * expiry (`hdnea=exp=...`), so the browser can't call it directly and we can't
 * store the URLs in the deck. Instead the server looks them up on demand and
 * caches each one until shortly before it expires.
 */

export interface PreviewHit {
	preview: string;
	cover: string | null;
	matchedArtist: string;
	matchedTitle: string;
	deezerUrl: string;
	expiresAt: number;
}

interface DeezerTrack {
	title: string;
	preview: string;
	link: string;
	readable: boolean;
	artist: { name: string };
	album?: { cover_medium?: string };
}

const cache = new Map<string, PreviewHit>();
const norm = (s: string) =>
	s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

function expiryOf(url: string): number {
	const m = url.match(/exp=(\d+)/);
	// Fall back to 10 minutes if the URL format ever changes.
	return m ? Number(m[1]) * 1000 : Date.now() + 10 * 60_000;
}

async function search(q: string): Promise<DeezerTrack[]> {
	const res = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=10`);
	if (!res.ok) return [];
	const body = (await res.json()) as { data?: DeezerTrack[] };
	return (body.data ?? []).filter((t) => t.readable && t.preview);
}

/**
 * Only accept results whose artist matches (avoids covers and tributes), then
 * prefer the original over remixes — a remix can be decades younger than the
 * year on the card, which would make the round unfair.
 */
function pick(results: DeezerTrack[], artist: string, title: string): DeezerTrack | undefined {
	const firstArtist = norm(artist.split(/&|vs\.?|feat\.?/i)[0]);
	const wanted = norm(title);
	const score = (r: DeezerTrack) => {
		const t = r.title.toLowerCase();
		let s = 0;
		if (norm(r.title) === wanted) s += 3;
		if (/original/.test(t)) s += 2;
		if (/remix|rmx|\bmix\b|edit|rework|live/.test(t) && !/original/.test(t)) s -= 4;
		return s;
	};
	return results
		.filter((r) => norm(r.artist.name).includes(firstArtist))
		.sort((a, b) => score(b) - score(a))[0];
}

export async function findPreview(artist: string, title: string): Promise<PreviewHit | null> {
	const key = `${artist}|${title}`;
	const cached = cache.get(key);
	if (cached && cached.expiresAt - 60_000 > Date.now()) return cached;

	// Strict search first; if it only finds remixes/edits, widen the net and re-rank both.
	const strict = await search(`artist:"${artist}" track:"${title}"`);
	let track = pick(strict, artist, title);
	if (!track || norm(track.title) !== norm(title)) {
		track = pick([...strict, ...(await search(`${artist} ${title}`))], artist, title);
	}
	if (!track) return null;

	const hit: PreviewHit = {
		preview: track.preview,
		cover: track.album?.cover_medium ?? null,
		matchedArtist: track.artist.name,
		matchedTitle: track.title,
		deezerUrl: track.link,
		expiresAt: expiryOf(track.preview)
	};
	cache.set(key, hit);
	return hit;
}
