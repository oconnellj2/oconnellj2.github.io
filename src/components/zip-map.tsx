import {useEffect, useRef, useState} from 'react';
import {Minus, Plus, RotateCcw} from 'lucide-react';

import {IconButton} from '@/components/icon-button';
import {createZipMap} from '@/lib/zip-map-canvas';
import {zipPointsStartingWith} from '@/lib/zipcodes';

const ZipMap = ({search, onPick}: {search: string; onPick: (zipcode: string) => void}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const mapRef = useRef<ReturnType<typeof createZipMap>>(null);
	const [zoomLevel, setZoomLevel] = useState(1);

	useEffect(() => {
		const map = createZipMap(canvasRef.current!, {onPick, onZoom: setZoomLevel});
		mapRef.current = map;
		return map.destroy;
	}, [onPick]);

	useEffect(() => {
		mapRef.current?.showMatches(zipPointsStartingWith(search));
	}, [search]);

	return (
		<div className="space-y-2">
			<canvas
				ref={canvasRef}
				// oxlint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role -- screen readers pass the arrow keys on to an application
				role="application"
				aria-label="Map of the United States with a dot for each zip code"
				aria-describedby="map-help"
				tabIndex={0}
				className="aspect-975/610 w-full cursor-grab rounded-xl border bg-background text-foreground outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing"
			/>
			<div className="flex items-center justify-between gap-4">
				<p id="map-help" className="text-sm text-muted-foreground">
					<span className="pointer-coarse:hidden">
						Click a dot for its zip code. Hold Ctrl and scroll to zoom, then drag or press the arrow keys to move
						around.
					</span>
					<span className="hidden pointer-coarse:inline">
						Tap a dot for its zip code. Pinch to zoom, then drag to move around.
					</span>
				</p>
				<div className="flex items-center gap-1">
					<output aria-label="Zoom level" className="px-2 font-mono text-sm">
						{zoomLevel}×
					</output>
					<IconButton label="Zoom in" onClick={() => mapRef.current?.zoomBy(2)}>
						<Plus />
					</IconButton>
					<IconButton label="Zoom out" onClick={() => mapRef.current?.zoomBy(0.5)}>
						<Minus />
					</IconButton>
					<IconButton label="Reset zoom" onClick={() => mapRef.current?.reset()}>
						<RotateCcw />
					</IconButton>
				</div>
			</div>
		</div>
	);
};

export default ZipMap;
