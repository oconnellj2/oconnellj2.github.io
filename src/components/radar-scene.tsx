import {useState, type ComponentProps, type CSSProperties, type ReactNode} from 'react';
import {cn} from 'cn';

import {layerNames, layers, type Area, type Layer, type View, type World} from '@/clutter-worlds';
import {EchoSymbol} from '@/components/echo-symbol';
import {RadarImage} from '@/components/radar-image';
import {shownAt, track} from '@/lib/step-track';

const depth = ({layer}: {layer: Layer}) => layers.indexOf(layer);

/**
 * The size and place of the image in the figure. The image always covers the figure, and is larger when the area of
 * the view still fits. `cqw` and `cqh` are the size of the figure.
 */
const camera = (views: View[]) => {
	const follow = (side: keyof Area) => track(views.map(({area}) => area[side]));

	return {
		'--image-width': `max(100cqw, var(--least-height) * 8 / 3, min(100cqw / ${follow('width')}, 100cqh * 8 / 3 / ${follow('height')}))`,
		'--image-height': 'calc(var(--image-width) * 3 / 8)',
		'--image-left': `clamp(100cqw - var(--image-width), 50cqw - ${follow('x')} * var(--image-width), 0px)`,
		'--image-top': `clamp(100cqh - var(--image-height), 50cqh - ${follow('y')} * var(--image-height), 0px)`
	} as CSSProperties;
};

const across = (share: number) => `calc(var(--image-left) + ${share} * var(--image-width))`;
const down = (share: number) => `calc(var(--image-top) + ${share} * var(--image-height))`;

/** Uncovers a layer from left to right, behind a scan line. */
const LayerWipe = ({
	world,
	layer,
	views,
	...props
}: ComponentProps<'img'> & {world: World; layer: Layer; views: View[]}) => {
	const shown = track(views.map(view => Number(depth(view) >= layers.indexOf(layer))));

	return (
		<>
			<RadarImage
				world={world.id}
				layer={layer}
				{...props}
				sizes="max(100vw, 160vh)"
				className="absolute top-0 left-0 h-(--image-height) w-(--image-width) max-w-none beside:mask-t-from-85%"
				style={{
					translate: 'var(--image-left) var(--image-top)',
					clipPath: `inset(0 calc(var(--image-left) + var(--image-width) - 100cqw * ${shown}) 0 0)`
				}}
			/>
			{layer !== 'recorded' && (
				<div
					className="absolute inset-y-0 w-16 -translate-x-full border-r border-foreground bg-linear-to-l from-foreground/25 to-transparent"
					style={{left: `calc(100% * ${shown})`, opacity: `clamp(0, min(${shown}, 1 - ${shown}) * 40, 1)`}}
				>
					<span className="absolute top-1/2 right-2 bg-stage/85 px-1.5 leading-5 whitespace-nowrap">
						{layerNames[layer]}
					</span>
					<span className="absolute top-1/2 left-full ml-2 bg-stage/85 px-1.5 leading-5">
						{layerNames[layers[layers.indexOf(layer) - 1]]}
					</span>
				</div>
			)}
		</>
	);
};

const Ruler = ({kilometers, tick}: World) => (
	<div className="absolute inset-x-0 bottom-0 h-7 overflow-clip border-t border-foreground/15 bg-stage/75 text-muted-foreground">
		<div
			className="absolute top-0 left-0 h-1.5 w-(--image-width) bg-repeat-x"
			style={{
				translate: 'var(--image-left)',
				backgroundImage: 'linear-gradient(90deg, currentColor 1px, transparent 1px)',
				backgroundSize: `${(100 * tick) / kilometers / 5}% 100%`
			}}
		/>
		{Array.from({length: Math.floor(kilometers / tick)}, (_, index) => (index + 1) * tick).map(distance => (
			<span
				key={distance}
				className="absolute top-0 left-0 flex h-full items-end border-l border-foreground/60 pb-0.5 pl-1.5 leading-4 whitespace-nowrap normal-case"
				style={{translate: across(distance / kilometers)}}
			>
				{distance} km
			</span>
		))}
	</div>
);

const captions: Record<Layer, ReactNode> = {
	recorded: 'Radargram',
	simulated: 'Surface clutter simulation',
	combined: (
		<>
			<span className="flex items-center gap-1.5 text-explained">
				<EchoSymbol verdict="explained" /> Surface
			</span>
			<span className="flex items-center gap-1.5 text-unexplained">
				<EchoSymbol verdict="unexplained" /> Unexplained
			</span>
		</>
	)
};

/** The radar image of a world. The variable `--step` picks one of the views, or a place between two of them. */
export const RadarScene = ({world, views}: {world: World; views: View[]}) => {
	// A browser never loads a lazy image that is clipped to nothing, so the covered layers load after the first one.
	const [isNear, setIsNear] = useState(false);

	return (
		<div
			aria-hidden="true"
			className="dark absolute inset-0 bg-stage font-mono text-xs text-foreground uppercase [--least-height:100cqh] beside:[--least-height:65cqh]"
			style={camera(views)}
		>
			{layers.map(layer => (
				<LayerWipe
					key={layer}
					world={world}
					layer={layer}
					views={views}
					loading={isNear ? 'eager' : 'lazy'}
					onLoad={() => setIsNear(true)}
				/>
			))}
			{views.map(
				({target}, step) =>
					target && (
						<div
							key={target.name}
							className={cn(
								'absolute top-0 left-0 corner-brackets',
								target.verdict === 'explained' ? 'text-explained' : 'text-unexplained'
							)}
							style={{
								width: `max(5rem, ${target.width} * var(--image-width))`,
								height: `max(3.5rem, ${target.height} * var(--image-height))`,
								translate: `calc(${across(target.x)} - 50%) calc(${down(target.y)} - 50%)`,
								opacity: shownAt(views.map((_, index) => index === step))
							}}
						>
							<span className="absolute bottom-full left-1/2 mb-1.5 flex -translate-x-1/2 items-center gap-1.5 bg-stage/85 px-1.5 leading-5 whitespace-nowrap">
								<EchoSymbol verdict={target.verdict} /> {target.name}
							</span>
						</div>
					)
			)}
			<Ruler {...world} />
			<p className="absolute top-4 left-4 bg-stage/75 px-1.5 leading-5">
				<span className="font-semibold">{world.name}</span> <span className="text-muted-foreground">{world.radar}</span>
				<span className="hidden text-muted-foreground sm:block">→ Along track</span>
				<span className="hidden text-muted-foreground sm:block">↓ Two-way travel time</span>
			</p>
			<div className="absolute bottom-10 left-4 grid leading-5 sm:top-4 sm:right-4 sm:bottom-auto sm:left-auto sm:justify-items-end">
				{layers.map(layer => (
					<p
						key={layer}
						className="col-start-1 row-start-1 flex w-fit gap-3 bg-stage/75 px-1.5"
						style={{opacity: shownAt(views.map(view => view.layer === layer))}}
					>
						{captions[layer]}
					</p>
				))}
			</div>
		</div>
	);
};
