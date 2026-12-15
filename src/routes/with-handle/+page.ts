import type { PageLoad } from './$types.js';

export const load: PageLoad = () => ({
	drawerProps: {
		range: { start: 48, end: 48 },
	},
});
