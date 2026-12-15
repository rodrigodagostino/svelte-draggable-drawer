import type { PageLoad } from './$types.js';

export const load: PageLoad = () => ({
	drawerProps: {
		range: { start: 80, end: 48 },
		snapPoints: [228, 592],
		initialSnapPoint: 228,
	},
});
