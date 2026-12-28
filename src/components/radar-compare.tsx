import {useEffect, useRef, useState, type PointerEvent} from 'react';

import {layerNames, layers, whole, worlds, type View} from '@/clutter-worlds';
import {RadarScene} from '@/components/radar-scene';
import {createFollower} from '@/lib/follower';

const describe = (position: number) => {
	const below = Math.floor(position);
	const share = Math.round((position - below) * 100);
	if (share === 0) return `${layerNames[layers[below]]} only`;
	return `${share}% ${layerNames[layers[below + 1]]} on the left, ${100 - share}% ${layerNames[layers[below]]} on the right`;
};

// Larger changes than this glide, such as those of the Home and End keys.
const smallChange = 0.08;
// Half the width of the knob.
const knobRadius = 22;

/**
 * Splits a slider in two. The input holds the place that was picked, and everything on screen follows the CSS
 * variable `--step`. It stays under a hand that drags the knob, and glides to any place on the line that is pressed.
 */
const useGlide = (start: number) => {
	const shownRef = useRef<HTMLDivElement>(null);
	const isLinePressed = useRef(false);
	const [picked, setPicked] = useState(start);
	const followerRef = useRef<ReturnType<typeof createFollower>>(null);

	useEffect(() => {
		const follower = createFollower(start, position =>
			shownRef.current!.style.setProperty('--step', position.toFixed(4))
		);
		follower.jump(start);
		followerRef.current = follower;
		return follower.stop;
	}, [start]);

	const onPointerDown = ({currentTarget, clientX}: PointerEvent<HTMLInputElement>) => {
		const {left, width} = currentTarget.getBoundingClientRect();
		const knob = left + knobRadius + (picked / Number(currentTarget.max)) * (width - 2 * knobRadius);
		isLinePressed.current = Math.abs(clientX - knob) > knobRadius;
	};

	const pick = (next: number) => {
		const follower = followerRef.current!;
		const isDirect = !isLinePressed.current && !follower.isMoving() && Math.abs(next - picked) < smallChange;
		isLinePressed.current = false;
		setPicked(next);
		if (isDirect || matchMedia('(prefers-reduced-motion: reduce)').matches) follower.jump(next);
		else follower.follow(next);
	};

	return {shownRef, picked, pick, onPointerDown};
};

/** Lets the visitor wipe through the three layers of a world by hand. */
export const RadarCompare = () => {
	const [world, setWorld] = useState(worlds[0]);
	const {shownRef, picked, pick, onPointerDown} = useGlide(0.5);
	const views: View[] = layers.map(layer => ({layer, area: whole(world.steps[0].area.x)}));

	return (
		<div ref={shownRef}>
			<fieldset className="mx-auto max-w-4xl px-4">
				<legend className="sr-only">World</legend>
				<div className="flex justify-center gap-8">
					{worlds.map(option => (
						<label
							key={option.id}
							className="flex min-h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent font-mono text-sm text-muted-foreground uppercase transition-colors hover:text-foreground has-checked:border-foreground has-checked:text-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
						>
							<input
								type="radio"
								name="world"
								value={option.id}
								checked={option === world}
								onChange={() => setWorld(option)}
								className="sr-only"
							/>
							<option.icon className="size-4" />
							{option.name}
						</label>
					))}
				</div>
			</fieldset>
			<div
				role="img"
				aria-label={world.label}
				className="mx-auto w-full max-w-[calc(70svh*8/3)] overflow-clip border-y pb-7"
			>
				<div className="[container-type:size] relative aspect-8/3">
					<RadarScene key={world.id} world={world} views={views} isWhole />
				</div>
			</div>
			<div className="mx-auto max-w-4xl px-4 pt-4">
				<label htmlFor="layers" className="sr-only">
					Layers
				</label>
				<div className="relative">
					<input
						id="layers"
						type="range"
						min={0}
						max={layers.length - 1}
						step={0.01}
						value={picked}
						aria-valuetext={describe(picked)}
						onPointerDown={onPointerDown}
						onChange={event => pick(event.target.valueAsNumber)}
						className="layer-slider rounded-md outline-offset-2 focus-visible:outline-2"
					/>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute top-1/2 size-5.5 -translate-1/2 rounded-full bg-foreground forced-color-adjust-none forced-colors:bg-[CanvasText]"
						style={{left: `calc(22px + (100% - 44px) * var(--step) / ${layers.length - 1})`}}
					/>
				</div>
				<div className="flex justify-between font-mono text-xs uppercase">
					{layers.map((layer, stop) => (
						<button
							key={layer}
							type="button"
							onClick={() => pick(stop)}
							aria-pressed={picked === stop}
							className="min-h-11 min-w-20 cursor-pointer rounded-md text-muted-foreground uppercase outline-none first:text-left last:text-right hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:text-foreground aria-pressed:underline aria-pressed:underline-offset-4"
						>
							{layerNames[layer]}
						</button>
					))}
				</div>
			</div>
		</div>
	);
};
