import {useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {cn} from 'cn';

import {createFollower} from '@/lib/follower';

export type Step = {
	/** One word for the rail along the figure. */
	short: string;
	title: string;
	body: string;
	note?: string;
};

// The figure holds still for this share of the way on both sides of a step.
const hold = 0.25;

const stepAt = (distances: number[], isReduced: boolean) => {
	const last = distances.findLastIndex(distance => distance <= 0);
	if (last === -1) return 0;
	if (last === distances.length - 1) return last;
	const share = distances[last] / (distances[last] - distances[last + 1]);
	if (isReduced) return Math.round(last + share);
	const moved = Math.min(Math.max((share - hold) / (1 - 2 * hold), 0), 1);
	return last + moved * moved * (3 - 2 * moved);
};

const reducedMotionSetting = () => matchMedia('(prefers-reduced-motion: reduce)');

/**
 * Keeps the CSS variable `--step` of a figure at the step that is being read, with fractions in between.
 * It changes on every frame of a scroll, so React only hears about whole steps.
 */
const useSteps = () => {
	const stageRef = useRef<HTMLDivElement>(null);
	const figureRef = useRef<HTMLDivElement>(null);
	const listRef = useRef<HTMLOListElement>(null);
	const [current, setCurrent] = useState(0);

	/** How far each step still has to scroll to the middle of the space that the figure leaves free. */
	const distances = useCallback(() => {
		const figure = figureRef.current!;
		const list = listRef.current!;
		const {position, top: bar} = getComputedStyle(figure);
		const isAboveText = list.offsetLeft < figure.offsetWidth && position === 'sticky';
		// Unlike `innerHeight`, this stays the same when the address bar of a phone hides.
		const {clientHeight} = document.documentElement;
		const readingLine = (parseFloat(bar) + (isAboveText ? figure.offsetHeight : 0) + clientHeight) / 2;
		return [...list.children].map(step => {
			const {top, height} = step.getBoundingClientRect();
			return top + height / 2 - readingLine;
		});
	}, []);

	useEffect(() => {
		const stage = stageRef.current!;
		const reducedMotion = reducedMotionSetting();
		let frame = 0;
		let isPlaced = false;

		const shown = createFollower(0, step => {
			figureRef.current!.style.setProperty('--step', step.toFixed(4));
			setCurrent(Math.round(step));
		});
		const update = () => {
			frame = 0;
			const step = stepAt(distances(), reducedMotion.matches);
			// A flick or a click can pass a whole step in a moment, which is too fast to see what changes.
			if (reducedMotion.matches || !isPlaced) shown.jump(step);
			else shown.follow(step);
			isPlaced = true;
		};
		const schedule = () => {
			frame ||= requestAnimationFrame(update);
		};

		const nearby = new IntersectionObserver(
			([{isIntersecting}]) => {
				// Layers for the graphics card take memory, so only the figures nearby have them.
				stage.toggleAttribute('data-near', isIntersecting);
				if (isIntersecting) addEventListener('scroll', schedule, {passive: true});
				else removeEventListener('scroll', schedule);
				schedule();
			},
			{rootMargin: '50%'}
		);
		const resized = new ResizeObserver(schedule);
		nearby.observe(stage);
		resized.observe(stage);
		reducedMotion.addEventListener('change', schedule);

		return () => {
			nearby.disconnect();
			resized.disconnect();
			reducedMotion.removeEventListener('change', schedule);
			removeEventListener('scroll', schedule);
			cancelAnimationFrame(frame);
			shown.stop();
		};
	}, [distances]);

	const scrollToStep = (step: number) => {
		listRef.current!.children[step].scrollIntoView({
			block: 'center',
			behavior: reducedMotionSetting().matches ? 'instant' : 'smooth'
		});
	};

	return {stageRef, figureRef, listRef, current, scrollToStep};
};

const twoDigits = (number: number) => String(number).padStart(2, '0');

const StepRail = ({
	label,
	steps,
	current,
	isOnRadar,
	onPick
}: {
	label: string;
	steps: Step[];
	current: number;
	isOnRadar: boolean;
	onPick: (step: number) => void;
}) => {
	const line = {
		'--ends': `${50 / steps.length}%`,
		'--progress': `calc(var(--step) / ${steps.length - 1})`
	} as CSSProperties;

	return (
		<nav
			aria-label={label}
			className={cn(
				'@container relative flex h-14 shrink-0 border-y font-mono text-xs beside:absolute beside:top-24 beside:bottom-10 beside:left-4 beside:h-auto beside:w-28 beside:flex-col beside:border-0',
				// Radar images are dark in both themes.
				isOnRadar &&
					'beside:[--background:#05070e] beside:[--foreground:#fff] beside:[--muted-foreground:#a6a6a6] beside:[--ring:#fff]'
			)}
		>
			<div
				aria-hidden="true"
				className="absolute inset-x-(--ends) top-4 h-px bg-foreground/30 beside:inset-x-auto beside:inset-y-(--ends) beside:left-1.5 beside:h-auto beside:w-px"
				style={line}
			>
				<div className="size-full origin-top-left scale-x-(--progress) bg-foreground beside:scale-x-100 beside:scale-y-(--progress)" />
				<div className="absolute -top-1 left-[calc(var(--progress)*100%)] size-2.25 -translate-x-1/2 rotate-45 bg-foreground beside:top-[calc(var(--progress)*100%)] beside:-left-1 beside:translate-x-0 beside:-translate-y-1/2" />
			</div>
			{steps.map(({short}, step) => (
				<button
					key={short}
					type="button"
					aria-current={step === current ? 'step' : undefined}
					onClick={() => onPick(step)}
					className="group relative grid flex-1 cursor-pointer justify-center pt-7 text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=step]:text-foreground @lg:flex @lg:gap-2 beside:flex beside:items-center beside:justify-start beside:pt-0 beside:pl-5"
				>
					<span
						aria-hidden="true"
						className="absolute top-3 left-1/2 h-2.25 w-px bg-foreground/60 beside:top-1/2 beside:left-0.5 beside:h-px beside:w-2.25"
					/>
					<span className="col-start-1 row-start-1 text-center transition-opacity group-aria-[current=step]:opacity-0 @lg:group-aria-[current=step]:opacity-100 beside:bg-background/85 beside:px-1.5 beside:leading-5 beside:group-aria-[current=step]:opacity-100">
						{twoDigits(step + 1)}
					</span>{' '}
					<span className="col-start-1 row-start-1 text-center opacity-0 transition-opacity group-focus-visible:opacity-100 group-aria-[current=step]:opacity-100 @lg:opacity-100 beside:bg-background/85 beside:pr-1.5 beside:leading-5 beside:whitespace-nowrap beside:not-group-aria-[current=step]:not-group-hover:not-group-focus-visible:opacity-0">
						{short}
					</span>
				</button>
			))}
		</nav>
	);
};

/** A figure that stays on screen and changes while its steps scroll by. Its parts follow the variable `--step`. */
export const ScrollStage = ({
	name,
	label,
	steps,
	isOnRadar = false,
	children
}: {
	name: string;
	label: string;
	steps: Step[];
	/** Whether the figure is a radar image, which is dark in both themes. */
	isOnRadar?: boolean;
	children: ReactNode;
}) => {
	const {stageRef, figureRef, listRef, current, scrollToStep} = useSteps();

	return (
		<div
			ref={stageRef}
			className="relative overflow-y-clip beside:grid beside:grid-cols-[minmax(0,1fr)_minmax(17rem,30%)]"
		>
			<div
				ref={figureRef}
				className="sticky top-(--bar) z-10 flex h-[calc(60svh-var(--bar))] flex-col bg-background [--step:0] after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-10 after:bg-linear-to-b after:from-background after:to-transparent beside:h-[calc(100svh-var(--bar))] beside:after:hidden tiny:static tiny:h-72"
			>
				<div role="img" aria-label={label} className="[container-type:size] relative flex-1 overflow-clip">
					{children}
				</div>
				<StepRail
					label={`${name}, steps`}
					steps={steps}
					current={current}
					isOnRadar={isOnRadar}
					onPick={scrollToStep}
				/>
			</div>
			<ol
				ref={listRef}
				className="mx-auto w-full max-w-4xl space-y-[6svh] px-4 beside:space-y-0 beside:px-8 beside:py-[calc((45svh-var(--bar))/2)]"
			>
				{steps.map(({title, body, note}, step) => (
					<li
						key={title}
						className="flex min-h-[40svh] scroll-mt-[calc(60svh-var(--bar))] items-center py-6 beside:min-h-[55svh] beside:scroll-mt-0 tiny:scroll-mt-0"
					>
						<div className="grid w-full gap-x-12 gap-y-3 sm:grid-cols-2 beside:grid-cols-1">
							<h3 className="text-xl leading-tight font-semibold text-balance sm:text-3xl short:text-2xl">
								<span aria-hidden="true" className="mb-2 block font-mono text-xs font-normal text-muted-foreground">
									{twoDigits(step + 1)}
								</span>
								{title}
							</h3>
							<div className="space-y-3 leading-6 sm:pt-6 sm:text-lg sm:leading-7 beside:pt-0 short:text-base short:leading-6">
								<p>{body}</p>
								{note && <p className="border-l pl-3 text-sm leading-5 text-muted-foreground">{note}</p>}
							</div>
						</div>
					</li>
				))}
			</ol>
		</div>
	);
};
