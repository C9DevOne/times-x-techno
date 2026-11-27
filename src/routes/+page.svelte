<script lang="ts">
	import { onMount } from 'svelte';
	import Game from '#lib/components/Game.svelte';
	import Setup from '#lib/components/Setup.svelte';
	import { classicsDeck } from '#lib/decks/classics.ts';
	import { createGame, type GameState } from '#lib/game/engine.ts';

	const STORAGE_KEY = 'txt-game-v1';

	// $state.raw: the engine always returns a fresh object, so deep proxies aren't needed.
	let game = $state.raw<GameState | null>(null);
	let ready = $state(false);

	onMount(() => {
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) game = JSON.parse(saved);
		} catch {
			localStorage.removeItem(STORAGE_KEY);
		}
		ready = true;
	});

	$effect(() => {
		if (!ready) return;
		if (game) localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
		else localStorage.removeItem(STORAGE_KEY);
	});

	function start(names: string[], cardsToWin: number) {
		game = createGame(names, classicsDeck, { cardsToWin });
	}
</script>

{#if ready}
	{#if game}
		<Game
			{game}
			onupdate={(next) => (game = next)}
			onrematch={() => game && start(game.players.map((p) => p.name), game.cardsToWin)}
			onquit={() => (game = null)}
		/>
	{:else}
		<Setup deckSize={classicsDeck.length} onstart={start} />
	{/if}
{/if}
