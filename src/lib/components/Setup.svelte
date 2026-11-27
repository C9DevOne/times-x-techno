<script lang="ts">
	import { PLAYER_COLORS } from '#lib/ui.ts';

	let {
		deckSize,
		onstart
	}: { deckSize: number; onstart: (names: string[], cardsToWin: number) => void } = $props();

	let names = $state(['', '']);
	let cardsToWin = $state(8);

	const filled = $derived(names.map((n) => n.trim()).filter(Boolean));
	// Rough check: each player needs (cardsToWin - 1) more cards, plus some for misses.
	const deckTight = $derived(filled.length * cardsToWin > deckSize);

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (filled.length) onstart(filled, cardsToWin);
	}
</script>

<form class="setup" onsubmit={submit}>
	<h1 class="logo">TIMES <span>×</span> TECHNO</h1>
	<p class="tag">Hear the track. Place it in time. Build the longest timeline.</p>

	<section>
		<h2>Players</h2>
		{#each names as _, i (i)}
			<div class="row">
				<span class="dot" style:background={PLAYER_COLORS[i]}></span>
				<!-- svelte-ignore a11y_autofocus -->
				<input
					bind:value={names[i]}
					placeholder="Player {i + 1}"
					maxlength="16"
					autofocus={i === 0}
				/>
				{#if names.length > 1}
					<button
						type="button"
						class="x"
						aria-label="Remove player"
						onclick={() => names.splice(i, 1)}>×</button
					>
				{/if}
			</div>
		{/each}
		{#if names.length < PLAYER_COLORS.length}
			<button type="button" class="btn ghost" onclick={() => names.push('')}>+ Add player</button>
		{/if}
	</section>

	<section>
		<h2>Cards to win</h2>
		<div class="seg">
			{#each [5, 8, 10] as n}
				<button type="button" class:on={cardsToWin === n} onclick={() => (cardsToWin = n)}
					>{n}</button
				>
			{/each}
		</div>
		{#if deckTight}
			<p class="warn">Heads up: the deck has {deckSize} tracks — it may run out first. Most cards wins then.</p>
		{/if}
	</section>

	<button class="btn primary big" disabled={!filled.length}>Drop the needle ▸</button>

	<details class="rules">
		<summary>How to play</summary>
		<ul>
			<li>Everyone starts with one revealed track on their timeline.</li>
			<li>On your turn, listen to the mystery track and tap the gap where you think it belongs.</li>
			<li>Others may spend <b>1 token</b> to challenge with a different gap. If you're wrong and they're right, they steal the card.</li>
			<li>Name artist <i>and</i> title for <b>+1 token</b> (max 5).</li>
			<li>Spend 1 token to skip a track, or 3 to buy the card outright.</li>
			<li>First to the target number of cards wins. Same year counts as correct on either side.</li>
		</ul>
	</details>
</form>

<style>
	.setup {
		max-width: 460px;
		margin: 0 auto;
		padding: 3rem 1.25rem;
		display: grid;
		gap: 1.5rem;
	}
	.logo {
		font-size: clamp(2.2rem, 8vw, 3.2rem);
		font-weight: 900;
		letter-spacing: 0.08em;
		margin: 0;
		text-align: center;
	}
	.logo span {
		color: var(--accent);
		text-shadow: 0 0 20px var(--accent);
	}
	.tag {
		text-align: center;
		color: var(--muted);
		margin: -0.75rem 0 0;
	}
	h2 {
		font-size: 0.75rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--muted);
		margin: 0 0 0.6rem;
	}
	section {
		display: grid;
		gap: 0.5rem;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.dot {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		flex: none;
		box-shadow: 0 0 10px currentColor;
	}
	input {
		flex: 1;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 10px;
		padding: 0.7rem 0.9rem;
		color: var(--text);
		font: inherit;
	}
	input:focus {
		outline: none;
		border-color: var(--accent);
	}
	.x {
		background: none;
		border: none;
		color: var(--muted);
		font-size: 1.4rem;
		width: 2rem;
	}
	.seg {
		display: flex;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 4px;
	}
	.seg button {
		flex: 1;
		border: none;
		background: none;
		padding: 0.55rem;
		border-radius: 999px;
		font-family: var(--mono);
		font-weight: 700;
	}
	.seg button.on {
		background: var(--accent);
	}
	.warn {
		color: #ffb300;
		font-size: 0.85rem;
		margin: 0;
	}
	.big {
		padding: 1rem;
		font-size: 1.1rem;
	}
	.rules {
		color: var(--muted);
		font-size: 0.9rem;
		line-height: 1.5;
	}
	.rules summary {
		cursor: pointer;
		color: var(--text);
	}
</style>
