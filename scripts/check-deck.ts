// Checks every deck track against Deezer: is there a playable preview?
// Run: node scripts/check-deck.ts
import { classicsDeck } from '../src/lib/decks/classics.ts';
import { findPreview } from '../src/lib/server/deezer.ts';

let missing = 0;
for (const t of classicsDeck) {
	const hit = await findPreview(t.artist, t.title);
	if (!hit) missing++;
	console.log(
		`${hit ? 'OK  ' : 'MISS'} ${t.year} ${t.artist} – ${t.title}` +
			(hit ? `   → "${hit.matchedArtist} – ${hit.matchedTitle}"` : '')
	);
}
console.log(`\n${classicsDeck.length - missing}/${classicsDeck.length} playable`);
