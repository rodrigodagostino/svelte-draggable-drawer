<script lang="ts">
	import { Drawer } from '$lib/index.js';
	import DummyContent from '../components/DummyContent.svelte';
	import { getLayoutState } from '../states.svelte.js';
	import '$lib/styles.css';

	const layoutState = getLayoutState();
</script>

<svelte:head>
	<title>With handle — Svelte Draggable Drawer</title>
</svelte:head>

<DummyContent type="landing" bind:isOpen={layoutState.props.isOpen} />

<Drawer.Root {...layoutState.props} bind:isOpen={layoutState.props.isOpen}>
	<Drawer.Content>
		<Drawer.ContentHandle>
			<span>Handle</span>
		</Drawer.ContentHandle>
		<DummyContent />
	</Drawer.Content>
	<Drawer.Backdrop />
</Drawer.Root>
