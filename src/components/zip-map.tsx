import {useEffect, useRef, useState} from 'react';
import {Minus, Plus, RotateCcw} from 'lucide-react';

import {IconButton} from '@/components/icon-button';
import {createZipMap} from '@/lib/zip-map-canvas';
import {mapFrame} from '@/lib/map-frame';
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
			{/* The frame is taller than the country, so that the buttons do not cover Alaska. */}
			<div className={`relative ${mapFrame}`}>
				<canvas
					ref={canvasRef}
					role="img"
					aria-label="Map of the United States with a dot for each zip code"
					aria-describedby="map-help"
					className="size-full cursor-grab rounded-xl border bg-background text-foreground select-none active:cursor-grabbing"
				/>
				<div className="absolute bottom-2 left-2 flex items-center rounded-lg border bg-background/80 backdrop-blur-sm">
					<IconButton variant="ghost" label="Zoom in" onClick={() => mapRef.current?.zoomBy(2)}>
						<Plus />
					</IconButton>
					<IconButton variant="ghost" label="Zoom out" onClick={() => mapRef.current?.zoomBy(0.5)}>
						<Minus />
					</IconButton>
					<IconButton variant="ghost" label="Reset zoom" onClick={() => mapRef.current?.reset()}>
						<RotateCcw />
					</IconButton>
					<output aria-label="Zoom level" className="min-w-12 pr-3 pl-1 text-right font-mono text-sm">
						{zoomLevel}×
					</output>
				</div>
			</div>
			<p id="map-help" className="text-sm text-muted-foreground">
				<span className="pointer-coarse:hidden">
					Click a dot for its zip code. Scroll to zoom, then drag to move around.
				</span>
				<span className="hidden pointer-coarse:inline">
					Tap a dot for its zip code. Pinch to zoom, then drag to move around.
				</span>
			</p>
		</div>
	);
};

export default ZipMap;
