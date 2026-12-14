<script lang="ts">
	import { Drawer } from '$lib/index.js';
	import DummyContent from '../components/DummyContent.svelte';
	import { defaultRootProps } from '../fixtures.js';
	import layoutState from '../states.svelte.js';
	import '$lib/styles.css';

	layoutState.props = {
		...defaultRootProps,
		range: { start: 80, end: 48 },
		snapPoints: [228, 592],
		initialSnapPoint: 228,
	};

	let isOpen = $derived<Drawer.RootProps['isOpen']>(layoutState.props.isOpen);
</script>

<svelte:head>
	<title>With initial snap point — Svelte Draggable Drawer</title>
</svelte:head>

<DummyContent type="landing" bind:isOpen />

<Drawer.Root {...layoutState.props} bind:isOpen>
	<Drawer.Content>
		<DummyContent type="drawer-extended" />
	</Drawer.Content>
	<Drawer.Backdrop />
</Drawer.Root>
