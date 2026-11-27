/**
 * Times X Techno — pure game rules.
 *
 * Every function takes a GameState and returns a NEW GameState (never mutates).
 * No UI, no audio, no network: this keeps the rules testable and lets the same
 * engine run on a single screen today and on a multiplayer server later.
 */

export interface Track {
	id: string;
	artist: string;
	title: string;
	/** Original release year (verify on Discogs — streaming dates are often reissues). */
	year: number;
	label?: string;
	style?: string;
}

export interface Player {
	id: string;
	name: string;
	/** Always sorted by year, oldest first. */
	timeline: Track[];
	tokens: number;
}

export type Phase =
	| 'listen' // active player hears the mystery track and picks a slot
	| 'challenge' // others may spend a token to bet on a different slot
	| 'reveal' // answer shown, cards awarded
	| 'over';

export interface Challenge {
	playerId: string;
	slot: number;
}

export interface RevealResult {
	track: Track;
	activeCorrect: boolean;
	challengerCorrect: boolean | null;
	/** Who received the card, if anyone. */
	winnerOfCard: string | null;
}

export interface GameState {
	players: Player[];
	activeIndex: number;
	deck: Track[];
	discard: Track[];
	current: Track | null;
	phase: Phase;
	placedSlot: number | null;
	challenge: Challenge | null;
	lastResult: RevealResult | null;
	/** Bonus for naming artist + title already granted this reveal. */
	bonusGranted: boolean;
	cardsToWin: number;
	winnerId: string | null;
}

export const START_TOKENS = 2;
export const MAX_TOKENS = 5;
export const SKIP_COST = 1;
export const BUY_COST = 3;

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
	const a = [...items];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

/** A slot index means "insert before timeline[slot]"; slot === length means "at the end". */
export function isCorrectSlot(timeline: readonly Track[], slot: number, year: number): boolean {
	if (slot < 0 || slot > timeline.length) return false;
	const left = timeline[slot - 1];
	const right = timeline[slot];
	// Equal years count as correct on either side — same as the tabletop rules.
	return (!left || left.year <= year) && (!right || year <= right.year);
}

/** Insert keeping the timeline sorted (stable: equal years go after existing ones). */
export function insertSorted(timeline: readonly Track[], track: Track): Track[] {
	const idx = timeline.findIndex((t) => t.year > track.year);
	const next = [...timeline];
	next.splice(idx === -1 ? next.length : idx, 0, track);
	return next;
}

export function createGame(
	names: string[],
	tracks: Track[],
	opts: { cardsToWin?: number; rng?: Rng } = {}
): GameState {
	const cleaned = names.map((n) => n.trim()).filter(Boolean);
	if (cleaned.length < 1) throw new Error('Need at least one player');
	if (tracks.length < cleaned.length + 1) throw new Error('Deck too small for this many players');

	const deck = shuffle(tracks, opts.rng);
	const players: Player[] = cleaned.map((name, i) => ({
		id: `p${i}`,
		name,
		timeline: [deck.pop()!], // everyone starts with one revealed anchor card
		tokens: START_TOKENS
	}));

	return {
		players,
		activeIndex: 0,
		deck,
		discard: [],
		current: deck.pop() ?? null,
		phase: 'listen',
		placedSlot: null,
		challenge: null,
		lastResult: null,
		bonusGranted: false,
		cardsToWin: opts.cardsToWin ?? 10,
		winnerId: null
	};
}

export const activePlayer = (s: GameState): Player => s.players[s.activeIndex];

function updatePlayer(s: GameState, id: string, fn: (p: Player) => Player): Player[] {
	return s.players.map((p) => (p.id === id ? fn(p) : p));
}

function drawNext(s: GameState): Pick<GameState, 'deck' | 'current'> {
	const deck = [...s.deck];
	return { deck, current: deck.pop() ?? null };
}

/** Active player commits to a slot in their own timeline. */
export function placeCard(s: GameState, slot: number): GameState {
	if (s.phase !== 'listen' || !s.current) return s;
	if (slot < 0 || slot > activePlayer(s).timeline.length) return s;
	return { ...s, phase: 'challenge', placedSlot: slot };
}

/** Spend a token to throw away the current track and hear a different one. */
export function skipTrack(s: GameState): GameState {
	const me = activePlayer(s);
	if (s.phase !== 'listen' || !s.current || me.tokens < SKIP_COST) return s;
	const next = drawNext(s);
	if (!next.current) return s; // nothing to skip to
	return {
		...s,
		...next,
		discard: [...s.discard, s.current],
		players: updatePlayer(s, me.id, (p) => ({ ...p, tokens: p.tokens - SKIP_COST }))
	};
}

/** Trade tokens for a guaranteed card: the current track is auto-placed correctly. */
export function buyCard(s: GameState): GameState {
	const me = activePlayer(s);
	if (s.phase !== 'listen' || !s.current || me.tokens < BUY_COST) return s;
	const track = s.current;
	const players = updatePlayer(s, me.id, (p) => ({
		...p,
		tokens: p.tokens - BUY_COST,
		timeline: insertSorted(p.timeline, track)
	}));
	return checkWinner({
		...s,
		players,
		phase: 'reveal',
		placedSlot: null,
		lastResult: { track, activeCorrect: true, challengerCorrect: null, winnerOfCard: me.id },
		bonusGranted: true // no extra bonus on a bought card
	});
}

/** Another player bets the active player is wrong and names a different slot. */
export function challenge(s: GameState, playerId: string, slot: number): GameState {
	if (s.phase !== 'challenge' || s.challenge) return s;
	const challenger = s.players.find((p) => p.id === playerId);
	if (!challenger || challenger.id === activePlayer(s).id || challenger.tokens < 1) return s;
	if (slot === s.placedSlot || slot < 0 || slot > activePlayer(s).timeline.length) return s;
	return {
		...s,
		challenge: { playerId, slot },
		players: updatePlayer(s, playerId, (p) => ({ ...p, tokens: p.tokens - 1 }))
	};
}

/** Flip the card: decide who (if anyone) keeps it. */
export function reveal(s: GameState): GameState {
	if (s.phase !== 'challenge' || !s.current || s.placedSlot === null) return s;
	const me = activePlayer(s);
	const track = s.current;
	const activeCorrect = isCorrectSlot(me.timeline, s.placedSlot, track.year);
	const challengerCorrect = s.challenge
		? isCorrectSlot(me.timeline, s.challenge.slot, track.year)
		: null;

	let winnerOfCard: string | null = null;
	if (activeCorrect) winnerOfCard = me.id;
	else if (challengerCorrect && s.challenge) winnerOfCard = s.challenge.playerId;

	const players = winnerOfCard
		? updatePlayer(s, winnerOfCard, (p) => ({ ...p, timeline: insertSorted(p.timeline, track) }))
		: s.players;

	return checkWinner({
		...s,
		players,
		phase: 'reveal',
		discard: winnerOfCard ? s.discard : [...s.discard, track],
		lastResult: { track, activeCorrect, challengerCorrect, winnerOfCard },
		bonusGranted: false
	});
}

/** Active player named artist AND title correctly → +1 token (honour system, host decides). */
export function grantNameBonus(s: GameState): GameState {
	if (s.phase !== 'reveal' || s.bonusGranted) return s;
	const me = activePlayer(s);
	return {
		...s,
		bonusGranted: true,
		players: updatePlayer(s, me.id, (p) => ({ ...p, tokens: Math.min(MAX_TOKENS, p.tokens + 1) }))
	};
}

export function nextTurn(s: GameState): GameState {
	if (s.phase !== 'reveal') return s;
	const next = drawNext(s);
	if (!next.current) return endByEmptyDeck({ ...s, ...next });
	return {
		...s,
		...next,
		activeIndex: (s.activeIndex + 1) % s.players.length,
		phase: 'listen',
		placedSlot: null,
		challenge: null,
		lastResult: null,
		bonusGranted: false
	};
}

function checkWinner(s: GameState): GameState {
	const winner = s.players.find((p) => p.timeline.length >= s.cardsToWin);
	return winner ? { ...s, winnerId: winner.id, phase: 'over' } : s;
}

function endByEmptyDeck(s: GameState): GameState {
	const best = [...s.players].sort(
		(a, b) => b.timeline.length - a.timeline.length || b.tokens - a.tokens
	)[0];
	return { ...s, current: null, phase: 'over', winnerId: best.id };
}
