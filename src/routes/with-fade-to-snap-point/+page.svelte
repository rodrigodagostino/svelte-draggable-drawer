<script lang="ts">
	import { Drawer } from '$lib/index.js';
	import DummyContent from '../components/DummyContent.svelte';
	import { getLayoutState } from '../states.svelte.js';
	import '$lib/styles.css';

	const layoutState = getLayoutState();
</script>

<svelte:head>
	<title>With fade to snap point — Svelte Draggable Drawer</title>
</svelte:head>

<DummyContent type="landing" bind:isOpen={layoutState.props.isOpen} />

<Drawer.Root {...layoutState.props} bind:isOpen={layoutState.props.isOpen}>
	<Drawer.Content>
		<DummyContent type="drawer-extended" />
	</Drawer.Content>
	<Drawer.Backdrop />
</Drawer.Root>
