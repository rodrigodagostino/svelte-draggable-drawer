type Event = {
	/** The input that initiated the interaction, or an external change to `isOpen`. */
	deviceType: 'pointer' | 'keyboard' | 'programmatic';
	/** The drawer root element. */
	root: HTMLElement;
	/** The drawer content element. */
	content: HTMLElement;
	/** The current snap target, or `null` at either end of the range. */
	activeSnapPoint: { index: number; value: string | number } | null;
	/** Whether the drawer is open, or would open if released during a drag. */
	isOpen: boolean;
};

type PointerFields = { deviceType: 'pointer' };

export type DragStartEvent = Event & PointerFields;
export type DragEvent = Event & PointerFields;
export type ReleaseEvent = Event & PointerFields & { isCanceled: boolean };
export type SnapEvent = Event;
export type DestroyedEvent = null;

export interface DrawerRootEvents {
	/** Fired when a pointer starts dragging the drawer. */
	ondragstart: DragStartEvent;
	/** Fired as the pointer moves the drawer. */
	ondrag: DragEvent;
	/** Fired when the pointer releases the drawer or the drag is canceled. */
	onrelease: ReleaseEvent;
	/** Fired when the drawer settles at a snap point or either end of the range. */
	onsnap: SnapEvent;
	/** Fired when the component is destroyed. */
	ondestroyed: DestroyedEvent;
}
