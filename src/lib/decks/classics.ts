import type { Track } from '#lib/game/engine.ts';

/**
 * Starter deck: "Classics & Club Weapons", 1981–2018.
 * Years are ORIGINAL release years. `verified: false` means the year is from
 * memory and should be double-checked on Discogs before a public launch.
 */
export interface DeckTrack extends Track {
	verified: boolean;
}

const raw: Omit<DeckTrack, 'id' | 'verified'>[] = [
	{ artist: 'Kraftwerk', title: 'Numbers', year: 1981, label: 'Kling Klang', style: 'Proto-techno' },
	{ artist: 'Cybotron', title: 'Clear', year: 1983, label: 'Fantasy', style: 'Electro' },
	{ artist: 'Model 500', title: "No UFO's", year: 1985, label: 'Metroplex', style: 'Detroit' },
	{ artist: 'Mr. Fingers', title: 'Can You Feel It', year: 1986, label: 'Trax', style: 'Chicago house' },
	{ artist: 'Phuture', title: 'Acid Tracks', year: 1987, label: 'Trax', style: 'Acid' },
	{ artist: 'Rhythim Is Rhythim', title: 'Strings of Life', year: 1987, label: 'Transmat', style: 'Detroit' },
	{ artist: 'Inner City', title: 'Big Fun', year: 1988, label: 'KMS', style: 'Detroit' },
	{ artist: 'A Guy Called Gerald', title: 'Voodoo Ray', year: 1988, label: 'Rham!', style: 'Acid house' },
	{ artist: '808 State', title: 'Pacific State', year: 1989, label: 'Creed', style: 'Acid house' },
	{ artist: 'LFO', title: 'LFO', year: 1990, label: 'Warp', style: 'Bleep' },
	{ artist: 'Joey Beltram', title: 'Energy Flash', year: 1990, label: 'R&S', style: 'Hard techno' },
	{ artist: 'Joey Beltram', title: 'Mentasm', year: 1991, label: 'R&S', style: 'Hoover' },
	{ artist: 'Moby', title: 'Go', year: 1991, label: 'Instinct', style: 'Rave' },
	{ artist: 'Hardfloor', title: 'Acperience 1', year: 1992, label: 'Harthouse', style: 'Acid' },
	{ artist: 'Jaydee', title: 'Plastic Dreams', year: 1992, label: 'R&S', style: 'Deep' },
	{ artist: 'Plastikman', title: 'Spastik', year: 1993, label: 'Plus 8', style: 'Minimal' },
	{ artist: 'Slam', title: 'Positive Education', year: 1993, label: 'Soma', style: 'Peak-time' },
	{ artist: 'Underworld', title: 'Rez', year: 1993, label: 'Junior Boy’s Own', style: 'Progressive' },
	{ artist: 'Sven Väth', title: "L'Esperanza", year: 1993, label: 'Eye Q', style: 'Trance-techno' },
	{ artist: 'Marusha', title: 'Over the Rainbow', year: 1994, label: 'Low Spirit', style: 'Rave' },
	{ artist: 'Josh Wink', title: 'Higher State of Consciousness', year: 1995, label: 'Strictly Rhythm', style: 'Acid' },
	{ artist: 'Green Velvet', title: 'Flash', year: 1995, label: 'Relief', style: 'Chicago' },
	{ artist: 'Jeff Mills', title: 'The Bells', year: 1996, label: 'Purpose Maker', style: 'Detroit' },
	{ artist: 'Laurent Garnier', title: 'Crispy Bacon', year: 1997, label: 'F Communications', style: 'Peak-time' },
	{ artist: 'The Aztec Mystic', title: 'Knights of the Jaguar', year: 1999, label: 'Underground Resistance', style: 'Detroit' },
	{ artist: 'Laurent Garnier', title: 'The Man with the Red Face', year: 2000, label: 'F Communications', style: 'Jazz-techno' },
	{ artist: 'M.A.N.D.Y. vs. Booka Shade', title: 'Body Language', year: 2005, label: 'Get Physical', style: 'Minimal' },
	{ artist: 'Oliver Koletzki', title: 'Der Mückenschwarm', year: 2005, label: 'Cocoon', style: 'Minimal' },
	{ artist: 'Gui Boratto', title: 'Beautiful Life', year: 2007, label: 'Kompakt', style: 'Melodic' },
	{ artist: 'Paul Kalkbrenner', title: 'Sky and Sand', year: 2008, label: 'BPitch Control', style: 'Melodic' },
	{ artist: 'Moderat', title: 'A New Error', year: 2009, label: 'BPitch Control', style: 'Electronica' },
	{ artist: 'Ben Klock', title: 'Subzero', year: 2009, label: 'Ostgut Ton', style: 'Berlin' },
	{ artist: 'Gesaffelstein', title: 'Viol', year: 2011, label: 'Turbo', style: 'Dark' },
	{ artist: 'Gesaffelstein', title: 'Pursuit', year: 2013, label: 'Parlophone', style: 'Dark' },
	{ artist: 'Maceo Plex', title: 'Conjure Superstar', year: 2013, label: 'Ellum', style: 'Melodic' },
	{ artist: 'Stephan Bodzin', title: 'Powers of Ten', year: 2015, label: 'Herzblut', style: 'Melodic' },
	{ artist: 'Adam Beyer & Bart Skils', title: 'Your Mind', year: 2018, label: 'Drumcode', style: 'Peak-time' }
];

const slug = (s: string) =>
	s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const classicsDeck: DeckTrack[] = raw.map((t) => ({
	...t,
	id: slug(`${t.artist}-${t.title}`),
	verified: false
}));
