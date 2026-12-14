import type { Snippet } from 'svelte';
import type {
	DragStartEvent,
	DragEvent,
	ReleaseEvent,
	SnapEvent,
	DestroyedEvent,
} from './events.js';

export interface DrawerRootProps {
	ref?: HTMLElement | null;
	range?: { start: string | number; end: string | number };
	snapPoints?: (string | number)[];
	/** On mount, opens the drawer at this value if it matches a point in `snapPoints`, regardless of `isOpen`. Later changes are ignored. Reopening via `isOpen` or the keyboard opens the drawer fully. Default: `undefined`. */
	initialSnapPoint?: string | number;
	/** Value in `snapPoints` where the backdrop reaches maximum opacity. A valid `initialSnapPoint` takes precedence only on first render. Default: smallest snap point or range end. */
	fadeToSnapPoint?: string | number;
	activeSnapPoint?: { index: number; value: string | number } | null;
	isOpen?: boolean;
	/** Controls the slide animation played when the drawer sits on a range or a snap point. Omitted fields fall back to their defaults. */
	transition?: {
		/** Time the drawer takes to slide to the target point (in milliseconds). Assign it a value of `0` to disable the animation and jump instantly. Default: `400`. */
		duration?: number;
		/** Rate at which the drawer’s translation progresses over the duration. Accepts any value valid for the CSS `transition-timing-function` property. Default: `cubic-bezier(0.32, 0.72, 0, 1)`. */
		easing?:
			| 'ease'
			| 'ease-in'
			| 'ease-out'
			| 'ease-in-out'
			| 'linear'
			| 'step-start'
			| 'step-end'
			| string;
	};
	children?: Snippet;
	/** Callback fired when a pointer starts dragging the drawer. Default: `undefined`. */
	ondragstart?: (event: DragStartEvent) => void;
	/** Callback fired as the pointer moves the drawer. Default: `undefined`. */
	ondrag?: (event: DragEvent) => void;
	/** Callback fired when the pointer releases the drawer or the drag is canceled. Default: `undefined`. */
	onrelease?: (event: ReleaseEvent) => void;
	/** Callback fired when the drawer settles at a snap point or either end of the range. Default: `undefined`. */
	onsnap?: (event: SnapEvent) => void;
	/** Callback fired when the component is destroyed. Default: `undefined`. */
	ondestroyed?: (event: DestroyedEvent) => void;
}

export interface DrawerContentProps {
	ref?: HTMLDivElement | null;
	children?: Snippet;
}

export interface DrawerContentHandleProps {
	ref?: HTMLButtonElement | null;
	children?: Snippet;
}

export interface DrawerBackdropProps {
	ref?: HTMLDivElement | null;
}
