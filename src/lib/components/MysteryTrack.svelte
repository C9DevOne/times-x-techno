<script lang="ts">
	import type { Track } from '#lib/game/engine.ts';

	let { track, revealed }: { track: Track; revealed: boolean } = $props();

	let audio = $state<HTMLAudioElement>();
	let src = $state<string | null>(null);
	let cover = $state<string | null>(null);
	let deezerUrl = $state<string | null>(null);
	let failed = $state(false);
	let playing = $state(false);
	let progress = $state(0);

	// New track → fetch a fresh (signed, short-lived) preview URL from our server.
	$effect(() => {
		const id = track.id;
		src = cover = deezerUrl = null;
		failed = playing = false;
		progress = 0;
		const ctrl = new AbortController();
		fetch(`/api/preview/${encodeURIComponent(id)}`, { signal: ctrl.signal })
			.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
			.then((d) => {
				src = d.preview;
				cover = d.cover;
				deezerUrl = d.deezerUrl;
			})
			.catch((e) => {
				if (!ctrl.signal.aborted) failed = true;
			});
		return () => ctrl.abort();
	});

	function toggle() {
		if (!audio || !src) return;
		if (audio.paused) audio.play().catch(() => (failed = true));
		else audio.pause();
	}
</script>

<div class="deck">
	<button
		class="vinyl"
		class:spin={playing}
		onclick={toggle}
		disabled={!src}
		aria-label={playing ? 'Pause' : 'Play mystery track'}
	>
		<div class="label" style:background-image={revealed && cover ? `url(${cover})` : undefined}>
			{#if !(revealed && cover)}
				<span>{playing ? '❚❚' : '▶'}</span>
			{/if}
		</div>
	</button>

	<div class="info">
		{#if revealed}
			<div class="year">{track.year}</div>
			<div class="title">{track.title}</div>
			<div class="artist">{track.artist}</div>
			<div class="sub">
				{[track.label, track.style].filter(Boolean).join(' · ')}
				{#if deezerUrl}· <a href={deezerUrl} target="_blank" rel="noopener">Deezer ↗</a>{/if}
			</div>
		{:else}
			<div class="year hidden">????</div>
			<div class="title">Mystery track</div>
			<div class="artist">
				{#if failed}Preview unavailable — skip or guess blind{:else if !src}Cueing…{:else if playing}Now playing — where does it belong?{:else}Tap the record to play{/if}
			</div>
		{/if}
		<div class="bar"><div style:width="{progress * 100}%"></div></div>
	</div>

	{#if src}
		<audio
			bind:this={audio}
			{src}
			preload="auto"
			onplay={() => (playing = true)}
			onpause={() => (playing = false)}
			onended={() => (playing = false)}
			ontimeupdate={(e) => {
				const a = e.currentTarget;
				progress = a.duration ? a.currentTime / a.duration : 0;
			}}
		></audio>
	{/if}
</div>

<style>
	.deck {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 22px;
		padding: 1.25rem;
	}
	.vinyl {
		flex: none;
		width: 150px;
		height: 150px;
		border-radius: 50%;
		border: none;
		padding: 0;
		background:
			radial-gradient(circle, transparent 30%, #0000 31%),
			repeating-radial-gradient(circle, #111 0 2px, #1c1c1c 2px 4px);
		box-shadow:
			0 0 0 2px #222,
			0 10px 40px #000a;
		display: grid;
		place-items: center;
	}
	.vinyl.spin {
		animation: spin 1.8s linear infinite; /* ≈ 33⅓ rpm */
	}
	.label {
		width: 46%;
		height: 46%;
		border-radius: 50%;
		background: var(--accent) center / cover;
		display: grid;
		place-items: center;
		font-size: 1.3rem;
		color: white;
		box-shadow: 0 0 20px #e1123c66;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	.info {
		min-width: 0;
		flex: 1;
	}
	.year {
		font-family: var(--mono);
		font-size: 2.6rem;
		font-weight: 900;
		line-height: 1;
		color: var(--good);
	}
	.year.hidden {
		color: var(--line);
	}
	.title {
		font-size: 1.2rem;
		font-weight: 800;
		margin-top: 0.35rem;
	}
	.artist {
		color: var(--muted);
	}
	.sub {
		color: var(--muted);
		font-size: 0.8rem;
		margin-top: 0.3rem;
	}
	.sub a {
		color: inherit;
	}
	.bar {
		height: 4px;
		background: var(--line);
		border-radius: 4px;
		margin-top: 0.9rem;
		overflow: hidden;
	}
	.bar div {
		height: 100%;
		background: var(--accent);
		transition: width 0.25s linear;
	}
	@media (max-width: 520px) {
		.deck {
			flex-direction: column;
			text-align: center;
		}
	}
</style>
