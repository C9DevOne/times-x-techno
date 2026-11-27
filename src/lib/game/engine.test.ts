import { describe, expect, it } from 'vitest';
import {
	buyCard,
	challenge,
	createGame,
	grantNameBonus,
	insertSorted,
	isCorrectSlot,
	nextTurn,
	placeCard,
	reveal,
	skipTrack,
	type GameState,
	type Track
} from './engine';

const t = (year: number, id = `t${year}`): Track => ({ id, artist: 'A', title: id, year });
const tl = [t(1988), t(1995), t(2009)];

/** Build a deterministic state: no shuffle randomness, explicit timelines. */
function fixture(overrides: Partial<GameState> = {}): GameState {
	return {
		players: [
			{ id: 'p0', name: 'Ana', timeline: [...tl], tokens: 2 },
			{ id: 'p1', name: 'Ben', timeline: [t(2000)], tokens: 2 }
		],
		activeIndex: 0,
		deck: [t(1990, 'next')],
		discard: [],
		current: t(1992, 'mystery'),
		phase: 'listen',
		placedSlot: null,
		challenge: null,
		lastResult: null,
		bonusGranted: false,
		cardsToWin: 10,
		winnerId: null,
		...overrides
	};
}

describe('isCorrectSlot', () => {
	it('accepts the gap the year falls into', () => {
		expect(isCorrectSlot(tl, 1, 1992)).toBe(true);
		expect(isCorrectSlot(tl, 0, 1985)).toBe(true);
		expect(isCorrectSlot(tl, 3, 2020)).toBe(true);
	});
	it('rejects wrong gaps', () => {
		expect(isCorrectSlot(tl, 0, 1992)).toBe(false);
		expect(isCorrectSlot(tl, 2, 1992)).toBe(false);
	});
	it('treats equal years as correct on both sides', () => {
		expect(isCorrectSlot(tl, 1, 1995)).toBe(true);
		expect(isCorrectSlot(tl, 2, 1995)).toBe(true);
	});
	it('rejects out-of-range slots', () => {
		expect(isCorrectSlot(tl, -1, 1980)).toBe(false);
		expect(isCorrectSlot(tl, 4, 2030)).toBe(false);
	});
});

describe('insertSorted', () => {
	it('keeps years ascending', () => {
		expect(insertSorted(tl, t(1999)).map((x) => x.year)).toEqual([1988, 1995, 1999, 2009]);
	});
});

describe('createGame', () => {
	it('deals one anchor card each and draws a mystery track', () => {
		const deck = Array.from({ length: 10 }, (_, i) => t(1990 + i));
		const g = createGame(['Ana', ' ', 'Ben'], deck, { rng: () => 0.5 });
		expect(g.players).toHaveLength(2); // blank name dropped
		expect(g.players.every((p) => p.timeline.length === 1 && p.tokens === 2)).toBe(true);
		expect(g.current).not.toBeNull();
		expect(g.deck).toHaveLength(10 - 2 - 1);
	});
});

describe('a turn', () => {
	it('awards the card on a correct placement', () => {
		const g = reveal(placeCard(fixture(), 1));
		expect(g.lastResult?.activeCorrect).toBe(true);
		expect(g.players[0].timeline.map((x) => x.year)).toEqual([1988, 1992, 1995, 2009]);
	});

	it('discards the card on a wrong placement', () => {
		const g = reveal(placeCard(fixture(), 3));
		expect(g.lastResult?.winnerOfCard).toBeNull();
		expect(g.players[0].timeline).toHaveLength(3);
		expect(g.discard.map((x) => x.id)).toContain('mystery');
	});

	it('gives the card to a correct challenger, into their own timeline', () => {
		let g = placeCard(fixture(), 3); // wrong
		g = challenge(g, 'p1', 1); // right
		expect(g.players[1].tokens).toBe(1);
		g = reveal(g);
		expect(g.lastResult?.winnerOfCard).toBe('p1');
		expect(g.players[1].timeline.map((x) => x.year)).toEqual([1992, 2000]);
	});

	it('refuses a challenge on the same slot or by the active player', () => {
		const placed = placeCard(fixture(), 1);
		expect(challenge(placed, 'p1', 1).challenge).toBeNull();
		expect(challenge(placed, 'p0', 2).challenge).toBeNull();
	});

	it('name bonus adds one token, once', () => {
		let g = reveal(placeCard(fixture(), 1));
		g = grantNameBonus(grantNameBonus(g));
		expect(g.players[0].tokens).toBe(3);
	});

	it('nextTurn rotates player and draws', () => {
		const g = nextTurn(reveal(placeCard(fixture(), 1)));
		expect(g.activeIndex).toBe(1);
		expect(g.current?.id).toBe('next');
		expect(g.phase).toBe('listen');
	});
});

describe('tokens', () => {
	it('skip costs one token and swaps the track', () => {
		const g = skipTrack(fixture());
		expect(g.players[0].tokens).toBe(1);
		expect(g.current?.id).toBe('next');
	});

	it('buy needs three tokens', () => {
		expect(buyCard(fixture()).phase).toBe('listen');
		const rich = fixture();
		rich.players[0].tokens = 3;
		const g = buyCard(rich);
		expect(g.players[0].tokens).toBe(0);
		expect(g.players[0].timeline).toHaveLength(4);
	});
});

describe('game end', () => {
	it('ends when someone reaches cardsToWin', () => {
		const g = reveal(placeCard(fixture({ cardsToWin: 4 }), 1));
		expect(g.phase).toBe('over');
		expect(g.winnerId).toBe('p0');
	});

	it('ends with the longest timeline when the deck runs dry', () => {
		const g = nextTurn(reveal(placeCard(fixture({ deck: [] }), 1)));
		expect(g.phase).toBe('over');
		expect(g.winnerId).toBe('p0');
	});
});
