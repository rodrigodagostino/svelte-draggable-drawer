export { default as Root } from '$lib/components/Drawer.svelte';
export { default as Content } from '$lib/components/DrawerContent.svelte';
export { default as ContentHandle } from '$lib/components/DrawerContentHandle.svelte';
export { default as Backdrop } from '$lib/components/DrawerBackdrop.svelte';

export type {
	DrawerRootProps as RootProps,
	DrawerRootEvents as RootEvents,
} from '$lib/types/index.js';
