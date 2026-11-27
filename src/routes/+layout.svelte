<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Times X Techno</title>
	<meta name="description" content="Place techno classics on your timeline. A party game for DJs and ravers." />
</svelte:head>

{@render children()}

<style>
	:global(:root) {
		--bg: #08080a;
		--panel: #121216;
		--panel-2: #1b1b21;
		--line: #2a2a33;
		--text: #f2f2f5;
		--muted: #8a8a99;
		--accent: #e1123c; /* crimson */
		--good: #3dffa0;
		--bad: #ff3b5c;
		--radius: 14px;
		--mono: ui-monospace, 'JetBrains Mono', 'Cascadia Code', Consolas, monospace;
		color-scheme: dark;
	}
	:global(*) {
		box-sizing: border-box;
	}
	:global(body) {
		margin: 0;
		min-height: 100dvh;
		background:
			radial-gradient(1200px 600px at 50% -10%, #2a0710 0%, transparent 60%),
			var(--bg);
		color: var(--text);
		font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
		-webkit-font-smoothing: antialiased;
	}
	:global(button) {
		font: inherit;
		color: inherit;
		cursor: pointer;
	}
	:global(button:disabled) {
		cursor: not-allowed;
		opacity: 0.4;
	}
	:global(.btn) {
		border: 1px solid var(--line);
		background: var(--panel-2);
		padding: 0.7rem 1.1rem;
		border-radius: 999px;
		font-weight: 600;
		letter-spacing: 0.02em;
		transition:
			transform 0.1s,
			border-color 0.2s,
			background 0.2s;
	}
	:global(.btn:hover:not(:disabled)) {
		border-color: var(--muted);
	}
	:global(.btn:active:not(:disabled)) {
		transform: scale(0.97);
	}
	:global(.btn.primary) {
		background: var(--accent);
		border-color: var(--accent);
		color: white;
		box-shadow: 0 0 24px #e1123c55;
	}
	:global(.btn.ghost) {
		background: transparent;
	}
</style>
