import type { DrawerRootProps } from '$lib/types/index.js';

// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			drawerProps?: DrawerRootProps;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

declare module 'svelte/elements' {
	export interface HTMLAttributes {
		ondrawersnapstart?: (event: CustomEvent<{ deviceType: 'pointer' | 'keyboard' }>) => void;
	}
}

export {};
