<script lang="ts">
	import * as E from '#lib/game/engine.ts';
	import type { GameState } from '#lib/game/engine.ts';
	import { colorOf } from '#lib/ui.ts';
	import MysteryTrack from './MysteryTrack.svelte';
	import Timeline from './Timeline.svelte';

	let {
		game,
		onupdate,
		onrematch,
		onquit
	}: {
		game: GameState;
		onupdate: (next: GameState) => void;
		onrematch: () => void;
		onquit: () => void;
	} = $props();

	/** Player currently choosing a challenge slot (UI-only, not part of game rules). */
	let challenger = $state<string | null>(null);

	const me = $derived(E.activePlayer(game));
	const shownTrack = $derived(game.lastResult?.track ?? game.current);
	const revealed = $derived(game.phase === 'reveal' || game.phase === 'over');
	const nameOf = (id: string | null) => game.players.find((p) => p.id === id)?.name ?? '';
	const canChallenge = $derived(
		game.players.filter((p) => p.id !== me.id && p.tokens > 0)
	);
	const winner = $derived(game.players.find((p) => p.id === game.winnerId));

	function act(fn: (s: GameState) => GameState) {
		challenger = null;
		onupdate(fn(game));
	}

	function onslot(slot: number) {
		if (game.phase === 'listen') act((s) => E.placeCard(s, slot));
		else if (game.phase === 'challenge' && challenger) {
			const id = challenger;
			act((s) => E.challenge(s, id, slot));
		}
	}

	const result = $derived.by(() => {
		const r = game.lastResult;
		if (!r) return null;
		if (r.activeCorrect) return { good: true, text: `Nailed it — ${me.name} keeps the card` };
		if (r.winnerOfCard) return { good: true, text: `Stolen! ${nameOf(r.winnerOfCard)} takes the card` };
		return { good: false, text: `Wrong gap — the card hits the bin` };
	});
</script>

<div class="table">
	<header>
		<div class="logo">T<span>×</span>T</div>
		<div class="scores">
			{#each game.players as p (p.id)}
				<div class="chip" class:active={p.id === me.id} style:--c={colorOf(p.id)}>
					<span class="name">{p.name}</span>
					<span class="count">{p.timeline.length}<small>/{game.cardsToWin}</small></span>
					<span class="tokens" title="{p.tokens} tokens">
						{#each { length: E.MAX_TOKENS } as _, i}<i class:full={i < p.tokens}></i>{/each}
					</span>
				</div>
			{/each}
		</div>
		<button class="btn ghost small" onclick={onquit}>Quit</button>
	</header>

	<h2 class="turn" style:--c={colorOf(me.id)}><span>{me.name}</span>'s turn</h2>

	{#if shownTrack}
		<MysteryTrack track={shownTrack} {revealed} />
	{/if}

	<div class="panel">
		{#if game.phase === 'listen'}
			<p>Listen, then tap the gap in your timeline where this track belongs.</p>
			<div class="actions">
				<button class="btn" disabled={me.tokens < E.SKIP_COST} onclick={() => act(E.skipTrack)}
					>Skip track · 1 ●</button
				>
				<button class="btn" disabled={me.tokens < E.BUY_COST} onclick={() => act(E.buyCard)}
					>Buy card · 3 ●</button
				>
			</div>
		{:else if game.phase === 'challenge'}
			{#if game.challenge}
				<p>
					<b style:color={colorOf(game.challenge.playerId)}>{nameOf(game.challenge.playerId)}</b> challenges!
					Moment of truth…
				</p>
			{:else if challenger}
				<p>
					<b style:color={colorOf(challenger)}>{nameOf(challenger)}</b>, tap the gap you think is right.
				</p>
				<div class="actions">
					<button class="btn ghost" onclick={() => (challenger = null)}>Cancel</button>
				</div>
			{:else}
				<p>Locked in. Anyone think {me.name} is wrong? Challenge for 1 token:</p>
				<div class="actions">
					{#each canChallenge as p (p.id)}
						<button class="btn" style:border-color={colorOf(p.id)} onclick={() => (challenger = p.id)}
							>⚔ {p.name}</button
						>
					{:else}
						<span class="muted">Nobody has tokens to challenge.</span>
					{/each}
				</div>
			{/if}
			{#if !challenger}
				<div class="actions">
					<button class="btn primary" onclick={() => act(E.reveal)}>Reveal ▸</button>
				</div>
			{/if}
		{:else if result}
			<p class="result" class:good={result.good}>{result.text}</p>
			{#if game.phase === 'reveal'}
				<div class="actions">
					<button class="btn" disabled={game.bonusGranted} onclick={() => onupdate(E.grantNameBonus(game))}
						>{game.bonusGranted ? 'Bonus taken' : `${me.name} named artist + title · +1 ●`}</button
					>
					<button class="btn primary" onclick={() => act(E.nextTurn)}>Next turn ▸</button>
				</div>
			{/if}
		{/if}
	</div>

	<section>
		<h3 style:color={colorOf(me.id)}>{me.name}'s timeline</h3>
		<Timeline
			tracks={me.timeline}
			interactive={game.phase === 'listen' || (game.phase === 'challenge' && !!challenger)}
			placedSlot={game.phase === 'challenge' ? game.placedSlot : null}
			placedColor={colorOf(me.id)}
			challengeSlot={game.phase === 'challenge' ? (game.challenge?.slot ?? null) : null}
			challengeColor={game.challenge ? colorOf(game.challenge.playerId) : 'white'}
			highlightId={revealed && game.lastResult?.winnerOfCard === me.id ? game.lastResult.track.id : null}
			{onslot}
		/>
	</section>

	<details class="others">
		<summary>Other timelines</summary>
		{#each game.players.filter((p) => p.id !== me.id) as p (p.id)}
			<div class="mini">
				<b style:color={colorOf(p.id)}>{p.name}</b>
				<span>{p.timeline.map((t) => t.year).join(' · ')}</span>
			</div>
		{/each}
	</details>
</div>

{#if game.phase === 'over' && winner}
	<div class="overlay">
		<div class="win" style:--c={colorOf(winner.id)}>
			<div class="kicker">{game.current || game.deck.length ? 'Winner' : 'Deck empty — winner'}</div>
			<div class="who">{winner.name}</div>
			<p>{winner.timeline.length} cards · {winner.timeline[0].year} → {winner.timeline.at(-1)?.year}</p>
			<div class="actions">
				<button class="btn primary" onclick={onrematch}>Rematch</button>
				<button class="btn" onclick={onquit}>New players</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.table {
		max-width: 980px;
		margin: 0 auto;
		padding: 1rem 1.25rem 3rem;
		display: grid;
		gap: 1.1rem;
	}
	header {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.logo {
		font-weight: 900;
		font-size: 1.3rem;
		letter-spacing: 0.05em;
	}
	.logo span,
	.turn span {
		color: var(--c, var(--accent));
	}
	.logo span {
		color: var(--accent);
	}
	.scores {
		display: flex;
		gap: 0.5rem;
		flex: 1;
		overflow-x: auto;
	}
	.chip {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.75rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--panel);
		white-space: nowrap;
		font-size: 0.85rem;
	}
	.chip.active {
		border-color: var(--c);
		box-shadow: 0 0 14px color-mix(in srgb, var(--c) 35%, transparent);
	}
	.chip .name {
		color: var(--c);
		font-weight: 700;
	}
	.count {
		font-family: var(--mono);
		font-weight: 800;
	}
	.count small {
		color: var(--muted);
		font-weight: 400;
	}
	.tokens {
		display: flex;
		gap: 2px;
	}
	.tokens i {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--line);
	}
	.tokens i.full {
		background: #ffd54a;
		box-shadow: 0 0 5px #ffd54a;
	}
	.small {
		padding: 0.4rem 0.8rem;
		font-size: 0.8rem;
	}
	.turn {
		margin: 0.5rem 0 0;
		font-size: 1.6rem;
		font-weight: 800;
	}
	.panel {
		min-height: 5.5rem;
	}
	.panel p {
		margin: 0 0 0.6rem;
	}
	.actions {
		display: flex;
		gap: 0.6rem;
		flex-wrap: wrap;
		margin-top: 0.5rem;
	}
	.muted {
		color: var(--muted);
	}
	.result {
		font-size: 1.25rem;
		font-weight: 800;
		color: var(--bad);
	}
	.result.good {
		color: var(--good);
	}
	h3 {
		margin: 0;
		font-size: 0.75rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}
	.others {
		color: var(--muted);
		font-size: 0.9rem;
	}
	.others summary {
		cursor: pointer;
	}
	.mini {
		display: flex;
		gap: 0.75rem;
		padding: 0.35rem 0;
		font-family: var(--mono);
	}
	.overlay {
		position: fixed;
		inset: 0;
		background: #000c;
		display: grid;
		place-items: center;
		backdrop-filter: blur(6px);
		animation: fade 0.4s;
	}
	.win {
		text-align: center;
		padding: 2.5rem 3rem;
		border: 2px solid var(--c);
		border-radius: 24px;
		background: var(--panel);
		box-shadow: 0 0 60px color-mix(in srgb, var(--c) 40%, transparent);
	}
	.kicker {
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--muted);
		font-size: 0.8rem;
	}
	.who {
		font-size: 3rem;
		font-weight: 900;
		color: var(--c);
	}
	.win .actions {
		justify-content: center;
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
</style>
