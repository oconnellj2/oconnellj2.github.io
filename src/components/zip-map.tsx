import {useEffect, useRef, useState} from 'react';
import {Minus, Plus, RotateCcw} from 'lucide-react';

import {Button} from '@/components/ui/button';
import {createZipMap} from '@/lib/zip-map-canvas';
import type {ZipPoint} from '@/lib/zipcodes';

export const ZipMap = ({matches, onPick}: {matches: ZipPoint[]; onPick: (zipcode: string) => void}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const mapRef = useRef<ReturnType<typeof createZipMap>>(null);
	const [zoomLevel, setZoomLevel] = useState(1);

	useEffect(() => {
		const map = createZipMap(canvasRef.current!, {onPick, onZoom: setZoomLevel});
		mapRef.current = map;
		return map.destroy;
	}, [onPick]);

	useEffect(() => {
		mapRef.current?.showMatches(matches);
	}, [matches]);

	return (
		<div className="space-y-2">
			<canvas
				ref={canvasRef}
				role="img"
				aria-label="Map of the United States with a dot for each zip code"
				className="aspect-975/610 w-full cursor-grab rounded-xl border bg-background text-foreground select-none active:cursor-grabbing"
			/>
			<div className="flex items-center justify-between gap-4">
				<p className="text-sm text-muted-foreground">
					<span className="pointer-coarse:hidden">
						Click a dot for its zip code. Hold Ctrl and scroll to zoom, then drag to move around.
					</span>
					<span className="hidden pointer-coarse:inline">
						Tap a dot for its zip code. Pinch to zoom, then drag to move around.
					</span>
				</p>
				<div className="flex items-center gap-1">
					<output aria-label="Zoom level" className="px-2 font-mono text-sm">
						{zoomLevel}×
					</output>
					<Button variant="outline" size="icon" aria-label="Zoom in" onClick={() => mapRef.current?.zoomBy(2)}>
						<Plus />
					</Button>
					<Button variant="outline" size="icon" aria-label="Zoom out" onClick={() => mapRef.current?.zoomBy(0.5)}>
						<Minus />
					</Button>
					<Button variant="outline" size="icon" aria-label="Reset zoom" onClick={() => mapRef.current?.reset()}>
						<RotateCcw />
					</Button>
				</div>
			</div>
		</div>
	);
};
