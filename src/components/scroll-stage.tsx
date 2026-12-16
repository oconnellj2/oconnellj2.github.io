import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';

import {createFollower} from '@/lib/follower';

export type Step = {
	/** One word for the rail under the figure. */
	short: string;
	title: string;
	body: string;
	note?: string;
};

// The figure holds still for this share of the way on both sides of a step.
const hold = 0.25;

// How long the browser may take to scroll to a step that was picked on the rail.
const pickedScrollMs = 1500;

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
 * Keeps the CSS variable `--step` of a stage at the step that is being read, with fractions in between.
 * It changes on every frame of a scroll, so React only hears about whole steps.
 */
const useSteps = () => {
	const stageRef = useRef<HTMLDivElement>(null);
	const figureRef = useRef<HTMLDivElement>(null);
	const listRef = useRef<HTMLOListElement>(null);
	const pickedAt = useRef(-Infinity);
	const [current, setCurrent] = useState(0);

	/** How far each step still has to scroll to the middle of the space that the figure leaves free. */
	const distances = useCallback(() => {
		const figure = figureRef.current!;
		const list = listRef.current!;
		const isAboveText = list.offsetLeft < figure.offsetWidth && getComputedStyle(figure).position === 'sticky';
		const readingLine = ((isAboveText ? figure.offsetHeight : 0) + innerHeight) / 2;
		return [...list.children].map(step => {
			const {top, height} = step.getBoundingClientRect();
			return top + height / 2 - readingLine;
		});
	}, []);

	useEffect(() => {
		const stage = stageRef.current!;
		const reducedMotion = reducedMotionSetting();
		let frame = 0;

		const shown = createFollower(0, step => {
			stage.style.setProperty('--step', step.toFixed(4));
			setCurrent(Math.round(step));
		});
		const update = () => {
			frame = 0;
			const step = stepAt(distances(), reducedMotion.matches);
			// The figure keeps up with a hand that scrolls, but the jump of a click is too fast to see what changes.
			const wasPicked = performance.now() - pickedAt.current < pickedScrollMs;
			if (!reducedMotion.matches && (wasPicked || shown.isMoving())) shown.follow(step);
			else shown.jump(step);
		};
		const schedule = () => {
			frame ||= requestAnimationFrame(update);
		};

		const nearby = new IntersectionObserver(
			([{isIntersecting}]) => {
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
		pickedAt.current = performance.now();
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
	onPick
}: {
	label: string;
	steps: Step[];
	current: number;
	onPick: (step: number) => void;
}) => {
	const progress = `var(--step) / ${steps.length - 1}`;

	return (
		<nav aria-label={label} className="@container relative flex h-14 shrink-0 border-y font-mono text-xs">
			<div
				aria-hidden="true"
				className="absolute top-4 h-px bg-foreground/30"
				style={{insetInline: `${50 / steps.length}%`}}
			>
				<div className="h-full origin-left bg-foreground" style={{transform: `scaleX(calc(${progress}))`}} />
				<div
					className="absolute -top-1 size-2.25 -translate-x-1/2 rotate-45 bg-foreground"
					style={{left: `calc(${progress} * 100%)`}}
				/>
			</div>
			{steps.map(({short}, step) => (
				<button
					key={short}
					type="button"
					aria-current={step === current ? 'step' : undefined}
					onClick={() => onPick(step)}
					className="group relative grid flex-1 cursor-pointer justify-center pt-7 text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=step]:text-foreground @lg:flex @lg:gap-2"
				>
					<span aria-hidden="true" className="absolute top-3 left-1/2 h-2.25 w-px bg-foreground/60" />
					<span className="col-start-1 row-start-1 text-center transition-opacity group-aria-[current=step]:opacity-0 @lg:group-aria-[current=step]:opacity-100">
						{twoDigits(step + 1)}
					</span>{' '}
					<span className="col-start-1 row-start-1 text-center opacity-0 transition-opacity group-aria-[current=step]:opacity-100 @lg:opacity-100">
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
	children
}: {
	name: string;
	label: string;
	steps: Step[];
	children: ReactNode;
}) => {
	const {stageRef, figureRef, listRef, current, scrollToStep} = useSteps();

	return (
		<div ref={stageRef} className="relative overflow-y-clip [--step:0] short:grid short:grid-cols-2">
			<div
				ref={figureRef}
				className="sticky top-0 z-10 flex h-[60svh] flex-col bg-background after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-10 after:bg-linear-to-b after:from-background after:to-transparent short:h-svh short:after:hidden tiny:static tiny:h-72"
			>
				<div role="img" aria-label={label} className="[container-type:size] relative flex-1 overflow-clip">
					{children}
				</div>
				<StepRail label={`${name}, steps`} steps={steps} current={current} onPick={scrollToStep} />
			</div>
			<ol ref={listRef} className="mx-auto w-full max-w-4xl space-y-[20svh] px-4 short:space-y-0 short:px-8">
				{steps.map(({title, body, note}, step) => (
					<li
						key={title}
						className="flex min-h-[40svh] scroll-mt-[60svh] items-center py-6 short:min-h-svh short:scroll-mt-0 tiny:scroll-mt-0"
					>
						<div className="grid w-full gap-x-12 gap-y-3 sm:grid-cols-2 short:grid-cols-1">
							<h3 className="text-xl leading-tight font-semibold text-balance sm:text-3xl short:text-2xl">
								<span aria-hidden="true" className="mb-2 block font-mono text-xs font-normal text-muted-foreground">
									{twoDigits(step + 1)}
								</span>
								{title}
							</h3>
							<div className="space-y-3 leading-6 sm:pt-6 sm:text-lg sm:leading-7 short:pt-0 short:text-base short:leading-6">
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
