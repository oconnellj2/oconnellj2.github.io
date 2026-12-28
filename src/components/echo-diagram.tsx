import type {Step} from '@/components/scroll-stage';
import {shownAt, track} from '@/lib/step-track';

export const echoSteps: Step[] = [
	{
		short: 'Pulse',
		title: 'A radar sends a pulse',
		body: 'The pulse spreads out as it travels. It goes straight down, and to the sides too.'
	},
	{
		short: 'Ground',
		title: 'The ground echoes first',
		body: 'The point straight below the radar is called nadir. Here it is the closest ground, so its echo comes back first. Part of the pulse goes on into the ground.'
	},
	{
		short: 'Layer',
		title: 'Two echoes at the same moment',
		body: 'The pulse reaches a buried layer at nadir, A. At the same moment it reaches a hillside to the side, or off-nadir, B. Both are equally far from the radar.'
	},
	{
		short: 'Image',
		title: 'One spot in the image',
		body: 'The radar only records the two-way travel time of an echo, not where it came from. A and B land on the same spot, so the hillside looks like a buried layer. That is clutter.'
	}
];

// In the units of the drawing. The layer and the hillside are both exactly 378.7 away from the radar.
const radar = {x: 500, y: 60};
const ground = 360;
const layer = {x: 500, y: 438.7};
const hillside = {x: 783, y: 311.6};
const reach = 378.7;
const groundOutline = 'stroke-secondary';
const image = {x: 362, top: 112, bottom: 486};

const from = (first: number) => shownAt(echoSteps.map((_, step) => step >= first));
const drawn = (first: number) => track(echoSteps.map((_, step) => Number(step < first)));
const pulse = track([96, ground - radar.y, reach, reach]);

const Ray = ({to, first, className}: {to: {x: number; y: number}; first: number; className: string}) => (
	<path
		d={`M${radar.x} ${radar.y} L${to.x} ${to.y}`}
		pathLength={1}
		strokeDasharray="1 1"
		strokeWidth={2}
		className={className}
		style={{strokeDashoffset: drawn(first), opacity: from(first)}}
	/>
);

const Orbiter = () => (
	<g transform={`translate(${radar.x} ${radar.y})`} className="fill-background stroke-foreground" strokeWidth={2}>
		<path d="M-34 -7 h22 v14 h-22z M12 -7 h22 v14 h-22z M-23 -7 v14 M23 -7 v14" />
		<rect x={-12} y={-11} width={24} height={22} />
		<path d="M-8 18 a8 8 0 0 1 16 0z M0 11 v-1" className="fill-foreground" />
	</g>
);

/** Shows why a hillside can look like a buried layer. It follows the steps of `echoSteps`. */
export const EchoDiagram = () => (
	<svg
		viewBox="290 14 570 486"
		aria-hidden="true"
		className="absolute inset-0 size-full overflow-visible fill-none font-mono text-[22px] uppercase sm:text-[14px] beside:left-28 beside:w-[calc(100%-7rem)] short:text-[19px]"
	>
		<g className="stroke-foreground/10" strokeWidth={1}>
			{Array.from({length: 41}, (_, index) => (index - 20) * 60 + 500).map(x => (
				<path key={x} d={`M${x} -400 V900`} />
			))}
			{Array.from({length: 23}, (_, index) => (index - 8) * 60 + 60).map(y => (
				<path key={y} d={`M-900 ${y} H2000`} />
			))}
		</g>

		<path
			d="M-900 400 C-600 420 -400 350 -200 372 S100 360 300 360 H740 L806 285.8 Q820 270 834 285.8 L900 360 H1100 C1250 360 1300 392 1500 380 S1800 400 2000 380 V1200 H-900z"
			className="fill-secondary stroke-foreground"
			strokeWidth={2}
		/>
		<path
			d="M-900 450 C-500 470 -200 430 100 440 S300 438.7 400 438.7 H600 C760 438.7 800 450 1000 446 S1600 470 2000 440"
			strokeWidth={3}
			strokeDasharray="10 7"
			className="stroke-unexplained"
		/>
		<path d={`M-900 ${radar.y} H2000`} strokeDasharray="2 8" strokeWidth={1.5} className="stroke-foreground/40" />

		<g transform={`translate(${radar.x} ${radar.y})`} className="stroke-foreground">
			{[1, 0.94, 0.88, 0.82].map((size, index) => (
				<path
					key={size}
					d="M98.5 17.4 A100 100 0 0 1 -98.5 17.4"
					vectorEffect="non-scaling-stroke"
					strokeWidth={index === 0 ? 2.5 : 1}
					style={{scale: `calc(${pulse} / 100 * ${size})`, opacity: 1 - index * 0.25}}
				/>
			))}
		</g>

		<Ray to={{x: radar.x, y: ground}} first={1} className="stroke-foreground" />
		<Ray to={layer} first={2} className="stroke-unexplained" />
		<Ray to={hillside} first={2} className="stroke-explained" />

		<g style={{opacity: from(2)}}>
			<path
				d={`M${hillside.x} ${hillside.y} A${reach} ${reach} 0 0 1 ${layer.x} ${layer.y}`}
				strokeWidth={5}
				className="stroke-foreground"
			/>
			<path d="M755 343 L806 285.8" strokeWidth={6} className="stroke-explained" />
			<rect
				x={layer.x - 8}
				y={layer.y - 8}
				width={16}
				height={16}
				strokeWidth={3}
				className="fill-background stroke-unexplained"
			/>
			<rect x={hillside.x - 8} y={hillside.y - 8} width={16} height={16} className="fill-explained" />
		</g>

		<g>
			<rect
				x={image.x - 14}
				y={image.top}
				width={28}
				height={image.bottom - image.top}
				className="fill-background stroke-foreground"
				strokeWidth={1.5}
			/>
			{Array.from({length: 12}, (_, index) => image.top + (index + 1) * 28.5).map(y => (
				<path key={y} d={`M${image.x - 14} ${y} h5`} strokeWidth={1} className="stroke-foreground/60" />
			))}
			<rect
				x={image.x - 14}
				y={ground - 5}
				width={28}
				height={10}
				className="fill-foreground"
				style={{opacity: from(1)}}
			/>
			<g style={{opacity: from(3)}}>
				<path
					d={`M${layer.x - 12} ${layer.y} H${image.x + 18}`}
					strokeWidth={2}
					strokeDasharray="4 4"
					className="stroke-foreground"
				/>
				<rect x={image.x - 14} y={layer.y - 7} width={14} height={14} className="fill-unexplained" />
				<rect x={image.x} y={layer.y - 7} width={14} height={14} className="fill-explained" />
			</g>
		</g>

		<Orbiter />

		{/* The outline of the letters keeps them readable where a line crosses them. */}
		<g className="fill-foreground stroke-background [paint-order:stroke]" strokeWidth={8}>
			<text x={radar.x + 46} y={radar.y + 30}>
				Radar
			</text>
			<text x={image.x} y={image.top - 10} textAnchor="middle">
				Image
			</text>
			<text x={radar.x + 12} y={250} style={{opacity: from(1)}}>
				Nadir
			</text>
			<text x={660} y={172} style={{opacity: from(2)}}>
				Off-nadir
			</text>
			<text x={590} y={ground + 26} className={groundOutline}>
				Ground
			</text>
			<text x={layer.x + 4} y={layer.y + 34} className={`fill-unexplained ${groundOutline}`}>
				A Layer
			</text>
			<text x={854} y={254} textAnchor="end" className="fill-explained">
				B Hillside
			</text>
			<text x={image.x - 22} y={layer.y + 5} textAnchor="end" className={groundOutline} style={{opacity: from(3)}}>
				A+B
			</text>
		</g>
	</svg>
);
