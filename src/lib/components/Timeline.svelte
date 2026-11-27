<script lang="ts">
	import type { Track } from '#lib/game/engine.ts';

	let {
		tracks,
		interactive = false,
		placedSlot = null,
		placedColor = 'var(--accent)',
		challengeSlot = null,
		challengeColor = 'white',
		highlightId = null,
		onslot
	}: {
		tracks: Track[];
		interactive?: boolean;
		placedSlot?: number | null;
		placedColor?: string;
		challengeSlot?: number | null;
		challengeColor?: string;
		highlightId?: string | null;
		onslot?: (slot: number) => void;
	} = $props();
</script>

{#snippet gap(i: number)}
	{#if placedSlot === i || challengeSlot === i}
		<div class="markers">
			{#if placedSlot === i}
				<div class="mystery" style:--c={placedColor}>?</div>
			{/if}
			{#if challengeSlot === i}
				<div class="mystery challenge" style:--c={challengeColor}>⚔</div>
			{/if}
		</div>
	{:else if interactive}
		<button class="gap" aria-label="Place here" onclick={() => onslot?.(i)}>+</button>
	{:else}
		<div class="spacer"></div>
	{/if}
{/snippet}

<div class="timeline">
	{@render gap(0)}
	{#each tracks as t, i (t.id)}
		<div class="card" class:hl={t.id === highlightId}>
			<div class="year">{t.year}</div>
			<div class="meta">
				<div class="title">{t.title}</div>
				<div class="artist">{t.artist}</div>
			</div>
		</div>
		{@render gap(i + 1)}
	{/each}
</div>

<style>
	.timeline {
		display: flex;
		align-items: stretch;
		gap: 0.4rem;
		overflow-x: auto;
		padding: 0.75rem 0.25rem 1rem;
		scroll-snap-type: x proximity;
	}
	.card {
		flex: none;
		width: 128px;
		min-height: 128px;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 0.7rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		scroll-snap-align: center;
	}
	.card.hl {
		border-color: var(--good);
		box-shadow: 0 0 22px #3dffa055;
		animation: pop 0.5s ease-out;
	}
	.year {
		font-family: var(--mono);
		font-weight: 800;
		font-size: 1.6rem;
		letter-spacing: -0.02em;
	}
	.title {
		font-weight: 700;
		font-size: 0.82rem;
		line-height: 1.2;
	}
	.artist {
		color: var(--muted);
		font-size: 0.75rem;
		margin-top: 0.15rem;
	}
	.gap,
	.spacer {
		flex: none;
		width: 34px;
	}
	.gap {
		border: 1px dashed var(--line);
		background: transparent;
		border-radius: 10px;
		color: var(--muted);
		font-size: 1.3rem;
		transition: all 0.15s;
	}
	.gap:hover {
		border-color: var(--accent);
		color: var(--accent);
		background: #e1123c14;
		width: 56px;
	}
	.markers {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		flex: none;
	}
	.mystery {
		flex: 1;
		width: 72px;
		min-height: 60px;
		border-radius: var(--radius);
		border: 2px solid var(--c);
		box-shadow: 0 0 18px color-mix(in srgb, var(--c) 40%, transparent);
		display: grid;
		place-items: center;
		font-size: 1.8rem;
		font-weight: 900;
		color: var(--c);
		animation: pop 0.25s ease-out;
	}
	@keyframes pop {
		from {
			transform: scale(0.85);
			opacity: 0;
		}
	}
</style>
