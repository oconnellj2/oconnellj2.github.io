import {useEffect, useRef, useState} from 'react';
import {pointer, select} from 'd3-selection';
import 'd3-transition';
import {zoom, zoomIdentity, zoomTransform} from 'd3-zoom';
import {Minus, Plus, RotateCcw} from 'lucide-react';

import {Button} from '@/components/ui/button';
import {mapHeight, mapWidth, zipPoints, type ZipPoint} from '@/lib/zipcodes';

const maxScale = 40;
const placeScale = 12;
const clickRadius = 12;

const mapExtent: [[number, number], [number, number]] = [
	[0, 0],
	[mapWidth, mapHeight]
];

const zoomBehavior = zoom<SVGSVGElement, unknown>()
	.scaleExtent([1, maxScale])
	.extent(mapExtent)
	.translateExtent(mapExtent)
	.filter(function (event: MouseEvent | WheelEvent | TouchEvent) {
		// Plain scrolling and one-finger swipes over the unzoomed map keep moving the page.
		if (event.type === 'wheel') return event.ctrlKey || event.metaKey;
		if ('touches' in event) return event.touches.length > 1 || zoomTransform(this).k > 1;
		return !event.ctrlKey && !event.button;
	});

// One path of zero-length lines draws a dot per point without a DOM node for each.
const dots = (points: ZipPoint[]) => points.map(({x, y}) => `M${x.toFixed(2)},${y.toFixed(2)}h0`).join('');

const allDots = dots(zipPoints);

const transitionMs = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500);

const transformAround = (points: ZipPoint[], currentScale: number) => {
	if (points.length === 0) return zoomIdentity;
	const xs = points.map(({x}) => x);
	const ys = points.map(({y}) => y);
	const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	const fitScale = 0.8 / Math.max((right - left) / mapWidth, (bottom - top) / mapHeight);
	const scale = points.length === 1 ? Math.max(placeScale, currentScale) : Math.max(1, Math.min(placeScale, fitScale));
	return zoomIdentity
		.translate(mapWidth / 2, mapHeight / 2)
		.scale(scale)
		.translate(-(left + right) / 2, -(top + bottom) / 2);
};

export const ZipMap = ({matches, onPick}: {matches: ZipPoint[]; onPick: (zipcode: string) => void}) => {
	const svgRef = useRef<SVGSVGElement>(null);
	const [transform, setTransform] = useState(zoomIdentity);

	const animated = () => select(svgRef.current!).transition().duration(transitionMs());

	useEffect(() => {
		const svg = select(svgRef.current!);
		svg
			.call(zoomBehavior.on('zoom', event => setTransform(event.transform)))
			.on('dblclick.zoom', null)
			.on('click', (event: MouseEvent) => {
				const {k, x, y} = zoomTransform(svg.node()!);
				const [clickX, clickY] = pointer(event, svg.node());
				const distance = (point: ZipPoint) => Math.hypot(point.x * k + x - clickX, point.y * k + y - clickY);
				const nearest = zipPoints.reduce((best, point) => (distance(point) < distance(best) ? point : best));
				if (distance(nearest) <= clickRadius) onPick(nearest.zipcode);
			});
		return () => {
			svg.interrupt().on('.zoom', null).on('click', null);
		};
	}, [onPick]);

	useEffect(() => {
		const svg = svgRef.current!;
		select(svg)
			.transition()
			.duration(transitionMs())
			.call(zoomBehavior.transform, transformAround(matches, zoomTransform(svg).k));
	}, [matches]);

	const {k: scale} = transform;
	const dotSize = 1 / Math.sqrt(scale);

	return (
		<div className="relative overflow-hidden rounded-xl border bg-background">
			<svg
				ref={svgRef}
				viewBox={`0 0 ${mapWidth} ${mapHeight}`}
				role="img"
				aria-label="Map of the United States with a dot for each zip code"
				fill="none"
				strokeLinecap="round"
				className="w-full cursor-grab active:cursor-grabbing"
				style={{touchAction: scale > 1 ? 'none' : 'pan-y'}}
			>
				<g transform={transform.toString()}>
					<path
						d={allDots}
						strokeWidth={dotSize}
						className={matches.length > 0 ? 'stroke-foreground/40' : 'stroke-foreground'}
					/>
					<path
						d={dots(matches)}
						strokeWidth={dotSize * (matches.length === 1 ? 5 : 2.5)}
						className="stroke-foreground"
					/>
				</g>
			</svg>
			<div className="absolute top-2 right-2 flex items-center gap-1">
				<output aria-label="Zoom level" className="rounded-sm bg-background/80 px-2 font-mono text-sm">
					{Math.round(scale)}×
				</output>
				<Button
					variant="outline"
					size="icon"
					aria-label="Zoom in"
					onClick={() => animated().call(zoomBehavior.scaleBy, 2)}
				>
					<Plus />
				</Button>
				<Button
					variant="outline"
					size="icon"
					aria-label="Zoom out"
					onClick={() => animated().call(zoomBehavior.scaleBy, 0.5)}
				>
					<Minus />
				</Button>
				<Button
					variant="outline"
					size="icon"
					aria-label="Reset zoom"
					onClick={() => animated().call(zoomBehavior.transform, zoomIdentity)}
				>
					<RotateCcw />
				</Button>
			</div>
		</div>
	);
};
