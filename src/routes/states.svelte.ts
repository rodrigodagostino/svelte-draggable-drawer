import { createContext } from 'svelte';
import type { DrawerRootProps } from '$lib/types/index.js';
import { defaultRootProps } from './fixtures.js';

export const [getLayoutState, setLayoutState] = createContext<{
	readonly props: DrawerRootProps;
}>();

export function createDrawerProps(overrides?: DrawerRootProps) {
	const props = $state({ ...defaultRootProps, ...overrides });
	return props;
}
