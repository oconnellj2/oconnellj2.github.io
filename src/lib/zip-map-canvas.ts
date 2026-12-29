import {pointer, select} from 'd3-selection';
import 'd3-transition';
import {zoom, zoomIdentity, zoomTransform} from 'd3-zoom';

import {mapHeight, mapWidth, stateBorders, zipPoints, type ZipPoint} from '@/lib/zipcodes';

const maxZoom = 40;
const placeZoom = 12;
const mouseReach = 12;
const fingerReach = 24;
// Turns of a wheel that are closer together than this belong to one gesture.
const wheelPauseMs = 300;

const borders = new Path2D(stateBorders);

const transitionMs = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500);

/** The box around the points, in map units. */
const boundsOf = (points: ZipPoint[]) =>
	points.reduce(
		({left, right, top, bottom}, {x, y}) => ({
			left: Math.min(left, x),
			right: Math.max(right, x),
			top: Math.min(top, y),
			bottom: Math.max(bottom, y)
		}),
		{left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity}
	);

// A press on the map would otherwise leave a blinking text cursor in the page or the search box.
const clearTextCursor = (event: MouseEvent) => {
	event.preventDefault();
	if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
	getSelection()?.removeAllRanges();
};

/** Draws the map on a canvas, because one SVG path of every dot takes too long to repaint while zooming. */
export const createZipMap = (
	canvas: HTMLCanvasElement,
	{onPick, onZoom}: {onPick: (zipcode: string) => void; onZoom: (level: number) => void}
) => {
	const context = canvas.getContext('2d')!;
	const selection = select(canvas);
	let matches: ZipPoint[] = [];
	let pendingFrame = 0;
	let width = canvas.clientWidth;
	let pixelWidth = 0;
	// Where a running zoom will end, so that quick clicks on the zoom buttons add up.
	let targetZoom = 1;

	// A gesture that starts on the page keeps moving the page, also when the map slides under the pointer. One that
	// starts on the map stays there, and does not run on into the page once the map is all the way out.
	let isWheelOnMap = false;
	let lastWheel = -Infinity;
	const startWheel = (event: WheelEvent) => {
		const canZoom = event.deltaY < 0 || zoomTransform(canvas).k > 1;
		if (event.timeStamp - lastWheel > wheelPauseMs) isWheelOnMap = event.target === canvas && canZoom;
		// A pinch on a trackpad arrives as a wheel with Ctrl.
		if (event.ctrlKey || event.metaKey) isWheelOnMap = event.target === canvas;
		lastWheel = event.timeStamp;
	};
	const holdPage = (event: WheelEvent) => {
		if (isWheelOnMap) event.preventDefault();
	};

	const view = () => {
		const {k, x, y} = zoomTransform(canvas);
		return {zoomLevel: k, scale: (k * width) / mapWidth, x, y};
	};

	const drawDots = (points: ZipPoint[], size: number, opacity: number) => {
		const {scale, x: offsetX, y: offsetY} = view();
		const isRound = size > 2.5;
		context.globalAlpha = opacity;
		context.beginPath();
		for (const point of points) {
			const x = point.x * scale + offsetX;
			const y = point.y * scale + offsetY;
			if (x < -size || y < -size || x > width + size || y > canvas.clientHeight + size) continue;
			if (isRound) {
				context.moveTo(x + size / 2, y);
				context.arc(x, y, size / 2, 0, 2 * Math.PI);
			} else {
				context.fillRect(x - size / 2, y - size / 2, size, size);
			}
		}
		context.fill();
	};

	const draw = () => {
		pendingFrame = 0;
		const {zoomLevel, scale, x, y} = view();
		const pixelRatio = devicePixelRatio;
		const color = getComputedStyle(canvas).color;
		context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
		context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

		context.save();
		context.translate(x, y);
		context.scale(scale, scale);
		context.globalAlpha = 0.5;
		context.strokeStyle = color;
		context.lineWidth = 1 / scale;
		context.lineJoin = 'round';
		context.stroke(borders);
		context.restore();

		context.fillStyle = color;
		const dotSize = Math.sqrt(scale);
		drawDots(zipPoints, dotSize, matches.length > 0 ? 0.4 : 1);
		drawDots(matches, matches.length === 1 ? Math.max(8, dotSize * 2) : Math.max(2, dotSize * 1.5), 1);
		canvas.style.touchAction = zoomLevel > 1 ? 'none' : 'pan-y';
	};

	const requestDraw = () => {
		pendingFrame ||= requestAnimationFrame(draw);
	};

	const behavior = zoom<HTMLCanvasElement, unknown>()
		.scaleExtent([1, maxZoom])
		.clickDistance(4)
		.filter((event: MouseEvent | WheelEvent | TouchEvent) => {
			if (event.type === 'wheel') return isWheelOnMap;
			// One-finger swipes over the unzoomed map keep moving the page.
			if ('touches' in event) return event.touches.length > 1 || zoomTransform(canvas).k > 1;
			return !event.ctrlKey && !event.button;
		})
		.on('start.target zoom.target', ({sourceEvent, transform}) => {
			if (sourceEvent) targetZoom = transform.k;
		})
		.on('zoom', ({transform}) => {
			requestDraw();
			onZoom(Math.round(transform.k));
		});

	const transition = () => selection.transition().duration(transitionMs());

	const reset = () => {
		targetZoom = 1;
		transition().call(behavior.transform, zoomIdentity);
	};

	const resize = () => {
		// Setting the transform cancels a running zoom, so do it only for a real change.
		const newPixelWidth = Math.round(canvas.clientWidth * devicePixelRatio);
		if (newPixelWidth === pixelWidth) return;
		pixelWidth = newPixelWidth;
		const {k, x, y} = zoomTransform(canvas);
		targetZoom = k;
		const growth = canvas.clientWidth / width;
		width = canvas.clientWidth;
		canvas.width = pixelWidth;
		canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
		const extent: [[number, number], [number, number]] = [
			[0, 0],
			[width, canvas.clientHeight]
		];
		behavior.extent(extent).translateExtent(extent);
		selection.call(behavior.transform, zoomIdentity.translate(x * growth, y * growth).scale(k));
		// Resizing a canvas clears it, so redraw before the browser paints.
		draw();
	};

	const pickNearest = (event: PointerEvent) => {
		const {scale, x: offsetX, y: offsetY} = view();
		const [x, y] = pointer(event, canvas);
		const distance = (point: ZipPoint) => Math.hypot(point.x * scale + offsetX - x, point.y * scale + offsetY - y);
		const nearest = zipPoints.reduce((best, point) => (distance(point) < distance(best) ? point : best));
		if (distance(nearest) <= (event.pointerType === 'touch' ? fingerReach : mouseReach)) onPick(nearest.zipcode);
	};

	// Registered first, because the zoom behavior stops other mousedown listeners.
	selection.on('mousedown.cursor', clearTextCursor);
	addEventListener('wheel', startWheel, {capture: true, passive: true});
	canvas.addEventListener('wheel', holdPage, {passive: false});
	selection.call(behavior).on('dblclick.zoom', null).on('click', pickNearest);
	resize();
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);
	const themeObserver = new MutationObserver(requestDraw);
	themeObserver.observe(document.documentElement, {attributeFilter: ['class']});

	return {
		showMatches: (points: ZipPoint[]) => {
			matches = points;
			requestDraw();
			if (points.length === 0) {
				reset();
				return;
			}
			const {left, right, top, bottom} = boundsOf(points);
			const fit = 0.8 / Math.max((right - left) / mapWidth, (bottom - top) / mapHeight);
			const level = points.length === 1 ? Math.max(placeZoom, view().zoomLevel) : Math.min(placeZoom, Math.max(1, fit));
			targetZoom = level;
			const unit = width / mapWidth;
			transition().call(
				behavior.transform,
				zoomIdentity
					.translate(width / 2, canvas.clientHeight / 2)
					.scale(level)
					.translate((-unit * (left + right)) / 2, (-unit * (top + bottom)) / 2)
			);
		},
		zoomBy: (factor: number) => {
			targetZoom = Math.min(maxZoom, Math.max(1, targetZoom * factor));
			transition().call(behavior.scaleTo, targetZoom);
		},
		reset,
		destroy: () => {
			cancelAnimationFrame(pendingFrame);
			resizeObserver.disconnect();
			themeObserver.disconnect();
			removeEventListener('wheel', startWheel, {capture: true});
			canvas.removeEventListener('wheel', holdPage);
			selection.interrupt().on('.zoom', null).on('.cursor', null).on('click', null);
		}
	};
};
