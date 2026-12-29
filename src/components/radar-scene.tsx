import {useState, type ComponentProps, type CSSProperties, type ReactNode} from 'react';
import {cn} from 'cn';

import {layerNames, layers, type Area, type Layer, type View, type World} from '@/clutter-worlds';
import {EchoSymbol} from '@/components/echo-symbol';
import {RadarImage} from '@/components/radar-image';
import {shownAt, track} from '@/lib/step-track';

const depth = ({layer}: {layer: Layer}) => layers.indexOf(layer);

/** The image always covers the figure, and is larger when the area of the view still fits. `cqw` and `cqh` are the size of the figure. */
const widthFor = (width: number | string, height: number | string) =>
	`max(100cqw, var(--least-height) * 8 / 3, min(100cqw / ${width}, 100cqh * 8 / 3 / ${height}))`;

/**
 * The size and place of the image in the figure. The image is drawn once, at its largest size or all of its pixels, and
 * then only moved and scaled. That leaves the work to the graphics card, where a new size would draw it again.
 */
const camera = (views: View[]) => {
	const follow = (side: keyof Area) => track(views.map(({area}) => area[side]));

	return {
		'--drawn-width': `min(var(--all-pixels), max(${views.map(({area}) => widthFor(area.width, area.height)).join(', ')}))`,
		// CSS cannot divide two lengths in every browser yet, but the tangent of their angle is the same number.
		'--image-scale': 'tan(atan2(var(--image-width), var(--drawn-width)))',
		'--image-width': widthFor(follow('width'), follow('height')),
		'--image-height': 'calc(var(--image-width) * 3 / 8)',
		'--image-left': `clamp(100cqw - var(--image-width), 50cqw - ${follow('x')} * var(--image-width), 0px)`,
		'--image-top': `clamp(100cqh - var(--image-height), 50cqh - ${follow('y')} * var(--image-height), 0px)`
	} as CSSProperties;
};

const across = (share: number) => `calc(var(--image-left) + ${share} * var(--image-width))`;
const down = (share: number) => `calc(var(--image-top) + ${share} * var(--image-height))`;

const drawnImage =
	'absolute top-0 left-0 w-(--drawn-width) max-w-none origin-top-left in-data-near:will-change-transform';

/** Uncovers a layer from left to right, behind a scan line. Its window slides in, and the image slides back by as much. */
const LayerWipe = ({
	world,
	layer,
	views,
	...props
}: ComponentProps<'img'> & {world: World; layer: Layer; views: View[]}) => {
	const shown = track(views.map(view => Number(depth(view) >= layers.indexOf(layer))));
	const covered = `100cqw * (1 - ${shown})`;

	return (
		<>
			<div
				className="absolute inset-0 overflow-clip in-data-near:will-change-transform"
				style={{transform: `translateX(calc(-1 * ${covered}))`}}
			>
				<RadarImage
					world={world.id}
					layer={layer}
					{...props}
					sizes="max(100vw, 160vh)"
					className={cn(drawnImage, 'h-auto')}
					style={{
						transform: `translate(calc(var(--image-left) + ${covered}), var(--image-top)) scale(var(--image-scale))`
					}}
				/>
			</div>
			{layer !== 'recorded' && (
				<div
					className="absolute inset-y-0 left-0 w-16 border-r border-foreground bg-linear-to-l from-foreground/25 to-transparent"
					style={{
						translate: `calc(100cqw * ${shown} - 100%)`,
						opacity: `clamp(0, min(${shown}, 1 - ${shown}) * 40, 1)`
					}}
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

/** With `isWhole`, it leaves out a label that the end would cut off, and every other label on small screens. */
const Ruler = ({world: {kilometers, tick}, isWhole}: {world: World; isWhole: boolean}) => (
	<div
		className={cn(
			'absolute inset-x-0 h-7 overflow-clip border-t border-foreground/15 text-muted-foreground',
			isWhole ? 'top-full bg-stage' : 'bottom-0 bg-stage/75'
		)}
	>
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
				className={cn(
					'absolute top-0 left-0 flex h-full items-end border-l border-foreground/60 pb-0.5 pl-1.5 leading-4 whitespace-nowrap normal-case',
					isWhole && (distance / tick) % 2 === 1 && 'max-sm:hidden',
					isWhole && distance / kilometers > 0.95 && 'hidden'
				)}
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

/** The radar image of a world. With `isWhole`, nothing covers its ends, and the ruler is below the scene. The variable `--step` picks one of the views, or a place between two of them. */
export const RadarScene = ({world, views, isWhole = false}: {world: World; views: View[]; isWhole?: boolean}) => {
	// A browser never loads a lazy image that is clipped to nothing, so the covered layers load after the first one.
	const [isNear, setIsNear] = useState(false);

	return (
		<div
			aria-hidden="true"
			className="dark absolute inset-0 bg-stage font-mono text-xs text-foreground uppercase [--all-pixels:2400px] [--least-height:100cqh] beside:[--least-height:65cqh] [@media(min-resolution:1.5dppx)]:[--all-pixels:1200px]"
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
			{!isWhole && (
				<div
					className={cn(drawnImage, 'hidden aspect-8/3 bg-linear-to-b from-stage to-transparent to-15% beside:block')}
					style={{transform: 'translate(var(--image-left), var(--image-top)) scale(var(--image-scale))'}}
				/>
			)}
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
			<Ruler world={world} isWhole={isWhole} />
			<p className={cn('absolute top-4 left-4 bg-stage/75 px-1.5 leading-5', isWhole && 'max-sm:hidden')}>
				<span className="font-semibold">{world.name}</span> <span className="text-muted-foreground">{world.radar}</span>
				<span className="hidden text-muted-foreground sm:block">→ Along track</span>
				<span className="hidden text-muted-foreground sm:block">↓ Two-way travel time</span>
			</p>
			<div
				className={cn(
					'absolute left-4 grid leading-5 sm:top-4 sm:right-4 sm:bottom-auto sm:left-auto sm:justify-items-end',
					isWhole ? 'top-1' : 'bottom-10'
				)}
			>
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
