<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import {
		RANGE_END_DEFAULT,
		RANGE_START_DEFAULT,
		SNAP_POINT_OFFSET,
	} from '$lib/constants/index.js';
	import { setDrawerRootState } from '$lib/states/index.js';
	import type { DrawerRootProps, SnapEvent } from '$lib/types/index.js';
	import {
		endPointerSession,
		isActivePointer,
		isOrResidesInInteractiveElement,
		startPointerSession,
		toPixels,
	} from '$lib/utils/index.js';

	let {
		ref = $bindable(null),
		range = { start: RANGE_START_DEFAULT, end: RANGE_END_DEFAULT },
		snapPoints = [],
		initialSnapPoint = undefined,
		activeSnapPoint = $bindable(null),
		fadeToSnapPoint = undefined,
		isOpen = $bindable(false),
		transition = undefined,
		ondragstart,
		ondrag,
		onrelease,
		onsnap,
		ondestroyed,
		children,
		...restProps
	}: DrawerRootProps & { class?: string } = $props();

	const rootState = setDrawerRootState();
	let finalizeSnap: (() => void) | null = null;

	const _transition = $derived({
		duration: transition?.duration ?? 400,
		easing: transition?.easing ?? 'cubic-bezier(0.32, 0.72, 0, 1)',
	});

	$effect.pre(() => {
		const wasOpen = untrack(() => rootState.props.isOpen);
		const isDragging = untrack(() => rootState.dragState.startsWith('drag'));
		const sortedPoints = snapPoints.sort((a, b) => toPixels(a, 0) - toPixels(b, 0));
		const initialPoint = wasOpen === undefined ? untrack(() => initialSnapPoint) : undefined;
		const initialIndex = initialPoint === undefined ? -1 : sortedPoints.indexOf(initialPoint);

		rootState.props = {
			ref,
			range,
			snapPoints: sortedPoints,
			initialSnapPoint,
			activeSnapPoint,
			fadeToSnapPoint,
			isOpen: isOpen || initialIndex !== -1,
			transition: _transition,
			ondragstart,
			ondrag,
			onrelease,
			onsnap,
			ondestroyed,
		};

		if (initialIndex !== -1) {
			rootState.activeSnapPoint = { index: initialIndex, value: sortedPoints[initialIndex] };
			isOpen = true;
		} else if (!isDragging && wasOpen !== undefined && wasOpen !== isOpen) {
			// External toggles move to the fully open or closed position.
			finalizeSnap = () => handleSnapEnd('programmatic');
			rootState.activeSnapPoint = null;
			rootState.dragState = 'snapping';
		}
	});

	$effect(() => {
		activeSnapPoint = rootState.activeSnapPoint ?? null;
	});

	// Ensure the snapping completes even if `transitionend` doesn’t fire (e.g. reduced motion,
	// a `0` duration, or no change in position). Interrupting the snapping clears the timeout.
	$effect(() => {
		if (rootState.dragState !== 'snapping') return;
		// Restart when toggled again mid-snap.
		void rootState.props.isOpen;
		const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
			? 0
			: _transition.duration;
		const timeoutId = setTimeout(() => finalizeSnap?.(), duration ? duration + 100 : 0);

		return () => clearTimeout(timeoutId);
	});

	const classes = $derived(['sdd-root', restProps.class]);
	let pointerSession: AbortController | null = null;
	let pointerId: PointerEvent['pointerId'] | null = null;
	let pointerMoveRafId: number | null = null;
	let lastPointer = { x: 0, y: 0 };

	onDestroy(() => {
		pointerSession = endPointerSession(pointerSession);
		if (pointerMoveRafId !== null) cancelAnimationFrame(pointerMoveRafId);
		ondestroyed?.(null);
	});

	const START_THRESHOLD = 2 / 5;
	const END_THRESHOLD = 2 / 5;

	function handlePointerDown(e: PointerEvent) {
		if (!rootState.content || pointerId !== null) return;

		const target = e.target as HTMLElement;
		const isOrResidesInContent = target.closest('.sdd-content');
		if (!isOrResidesInContent) return;

		const isOrResidesInInteractiveElem = isOrResidesInInteractiveElement(target, rootState.content);
		// Stop non-main buttons from interacting with the drawer.
		if (e.button !== 0) {
			// Let non-main buttons act normally on interactive elements.
			if (!isOrResidesInInteractiveElem) e.preventDefault();
			return;
		}

		// Prevent dragging if the current drawer contains a content handle, but we’re not dragging from it.
		const hasHandle = !!rootState.handle;
		const isOrResidesInHandle = target.closest('.sdd-content-handle');
		if (hasHandle && !isOrResidesInHandle && !isOrResidesInInteractiveElem) {
			e.preventDefault();
			return;
		}

		// Prevent dragging if the current drawer contains an interactive element and
		// we’re also not dragging from a handle inside that interactive element.
		if (isOrResidesInInteractiveElem && !isOrResidesInHandle) return;

		const draggedElem = rootState.handle ?? rootState.content;
		finalizeSnap = null;
		pointerId = e.pointerId;
		draggedElem.setPointerCapture(pointerId);
		rootState.pointer = { x: e.clientX, y: e.clientY };
		rootState.pointerOrigin = { x: e.clientX, y: e.clientY };
		rootState.contentOrigin = rootState.content.getBoundingClientRect();
		rootState.dragState = 'drag-starting';

		pointerSession = startPointerSession(pointerSession);
		const { signal } = pointerSession;
		draggedElem.addEventListener('pointermove', handlePointerMove, { signal });
		draggedElem.addEventListener('pointerup', handlePointerUp, { signal });
		draggedElem.addEventListener('pointercancel', handlePointerUp, { signal });
		draggedElem.addEventListener('lostpointercapture', handlePointerUp, { signal });

		ondragstart?.({
			deviceType: 'pointer',
			root: ref!,
			content: rootState.content!,
			activeSnapPoint: rootState.activeSnapPoint && { ...rootState.activeSnapPoint },
			isOpen: rootState.props.isOpen ?? false,
		});
	}

	function handlePointerMove(e: PointerEvent) {
		if (!isActivePointer(e, pointerId)) return;

		lastPointer = { x: e.clientX, y: e.clientY };
		if (pointerMoveRafId === null) pointerMoveRafId = requestAnimationFrame(updateDrag);
	}

	function updateDrag() {
		pointerMoveRafId = null;
		if (!rootState.content || !rootState.pointerOrigin || !rootState.contentOrigin) return;

		rootState.dragState = 'dragging';
		rootState.pointer = lastPointer;
		// Use the current pointer position before the content transform has rendered.
		const draggedTop = rootState.contentOrigin.y + lastPointer.y - rootState.pointerOrigin.y;
		const visibleHeight = window.innerHeight - draggedTop;
		const snapPoints = rootState.props.snapPoints ?? [];
		const snapPointsInPx = (snapPoints ?? []).map((point) => toPixels(point, 0));

		if (snapPointsInPx.length) {
			const isBelowFirst = visibleHeight <= snapPointsInPx[0] - SNAP_POINT_OFFSET;
			const isAboveLast = visibleHeight >= snapPointsInPx.at(-1)! + SNAP_POINT_OFFSET;

			if (isBelowFirst || isAboveLast) {
				rootState.activeSnapPoint = null;
			} else {
				const index = snapPointsInPx.findIndex(
					(point) => Math.abs(visibleHeight - point) <= SNAP_POINT_OFFSET
				);
				if (index !== -1) rootState.activeSnapPoint = { index, value: snapPoints[index] };
			}

			rootState.props.isOpen = !isBelowFirst;
		} else {
			const threshold =
				rootState.pointerOrigin.y > window.innerHeight / 2 ? START_THRESHOLD : END_THRESHOLD;
			rootState.props.isOpen = draggedTop < window.innerHeight * threshold;
		}

		if (isOpen !== rootState.props.isOpen) isOpen = rootState.props.isOpen;
		ondrag?.({
			deviceType: 'pointer',
			root: ref!,
			content: rootState.content!,
			activeSnapPoint: rootState.activeSnapPoint && { ...rootState.activeSnapPoint },
			isOpen: rootState.props.isOpen ?? false,
		});
	}

	function handlePointerUp(e: PointerEvent) {
		if (!isActivePointer(e, pointerId)) return;
		pointerSession = endPointerSession(pointerSession);
		pointerId = null;
		if (pointerMoveRafId !== null) {
			cancelAnimationFrame(pointerMoveRafId);
			updateDrag();
		}

		finalizeSnap = () => handleSnapEnd('pointer');
		rootState.dragState = 'snapping';
		onrelease?.({
			deviceType: 'pointer',
			root: ref!,
			content: rootState.content!,
			activeSnapPoint: rootState.activeSnapPoint && { ...rootState.activeSnapPoint },
			isOpen: rootState.props.isOpen ?? false,
			isCanceled: e.type === 'pointercancel',
		});
	}

	function handleTransitionEnd({ target, propertyName }: TransitionEvent) {
		if (target === rootState.content && propertyName === 'transform') finalizeSnap?.();
	}

	function handleSnapEnd(deviceType: SnapEvent['deviceType']) {
		if (rootState.dragState !== 'snapping') return;

		finalizeSnap = null;
		rootState.pointerOrigin = null;
		rootState.contentOrigin = null;
		rootState.dragState = 'idle';

		if (!rootState.content) return;

		const { content, activeSnapPoint } = rootState;
		onsnap?.({
			deviceType,
			root: ref!,
			content,
			activeSnapPoint: activeSnapPoint && { ...activeSnapPoint },
			isOpen: rootState.props.isOpen ?? false,
		});
	}
</script>

<div
	bind:this={ref}
	class={classes}
	style:--sdd-transition-duration={typeof _transition?.duration === 'number'
		? `${_transition.duration}ms`
		: undefined}
	style:--sdd-transition-easing={_transition?.easing}
	data-drag-state={rootState.dragState}
	onpointerdown={handlePointerDown}
	ondrawersnapstart={({ target, detail }) => {
		if (!(target instanceof Element) || target.closest('.sdd-root') !== ref) return;
		finalizeSnap = () => handleSnapEnd(detail.deviceType);
		isOpen = rootState.props.isOpen ?? false;
	}}
	ontransitionend={handleTransitionEnd}
>
	{@render children?.()}
</div>

<style>
	.sdd-root {
		position: fixed;
		inset: 0;
		pointer-events: none;
		z-index: 9999;

		/* Prevent touch gestures during a pointer drag. */
		&[data-drag-state*='ptr'] {
			touch-action: none;
		}
	}
</style>
