import {clutterSections} from '@/clutter-sections';
import {EarthSymbol, MarsSymbol, MoonSymbol, type PlanetSymbol} from '@/components/planet-symbols';
import type {Step} from '@/components/scroll-stage';

/** In the order in which they cover each other. */
export const layers = ['recorded', 'simulated', 'combined'] as const;
export type Layer = (typeof layers)[number];
export const layerNames: Record<Layer, string> = {
	recorded: 'Radargram',
	simulated: 'Simulation',
	combined: 'Combined'
};

/** Whether the shape of the surface explains an echo. */
export type Verdict = 'explained' | 'unexplained';

/** A part of an image: its center and its size, as shares of the image. */
export type Area = {x: number; y: number; width: number; height: number};

/** What a figure shows: a layer, and the area that should fit in the figure. */
export type View = {layer: Layer; area: Area; target?: Area & {name: string; verdict: Verdict}};

export type World = {
	id: 'mars' | 'moon' | 'earth';
	name: string;
	place: string;
	icon: PlanetSymbol;
	intro: string;
	radar: string;
	observation: string;
	/** Numbers with a unit are shown large. */
	specs: {name: string; value: string; unit?: string}[];
	/** Length of the track in the image, and the distance between the labels of its ruler. */
	kilometers: number;
	tick: number;
	/** Describes the whole figure to people who cannot see it. */
	label: string;
	steps: (Step & View)[];
};

/** The whole image. Tall screens cannot fit its width and center on `x` instead. */
export const whole = (x: number): Area => ({x, y: 0.5, width: 1, height: 1});

// Distances are measured along level ground. All numbers belong to the images in src/assets/clutter.
export const worlds: World[] = [
	{
		id: 'mars',
		name: 'Mars',
		place: clutterSections.mars,
		icon: MarsSymbol,
		intro: 'A cross section of the ice cap at the north pole of Mars. The ground track reaches 87.4° N.',
		radar: 'MRO / SHARAD',
		observation: 's_01294501',
		specs: [
			{name: 'Mission', value: 'MRO'},
			{name: 'Instrument', value: 'SHARAD'},
			{name: 'Observation', value: 's_01294501'},
			{name: 'Acquired', value: '04:55:55', unit: 'UTC, 1 May 2009'},
			{name: 'Spacecraft altitude', value: '318.7', unit: 'km'},
			{name: 'Along track', value: '1,020', unit: 'km in 5 min 29 s'},
			{name: 'Cross track', value: '90', unit: 'km'},
			{name: 'Triangular facets', value: '113', unit: 'million'}
		],
		kilometers: 1020,
		tick: 100,
		label:
			'Radar image of the north polar ice cap of Mars, a dome with dozens of layers below its surface. The simulation shows the outline of the dome and a few faint streaks. Combined, the outline and the streaks turn orange and the layers stay gray.',
		steps: [
			{
				short: 'Radargram',
				title: 'What the radar recorded',
				body: 'A radargram is a cross section below the flight track. Distance along the track runs from left to right, and two-way travel time runs down.',
				layer: 'recorded',
				area: whole(0.3)
			},
			{
				short: 'Simulation',
				title: 'What the surface alone returns',
				body: 'This is the surface clutter simulation. It knows the topography, and nothing about what lies below it. It works out when every slope in range should echo.',
				layer: 'simulated',
				area: whole(0.3)
			},
			{
				short: 'Combined',
				title: 'The two together',
				body: 'The radargram again, with every echo that the shape of the surface explains in orange. Most of the inside of the cap stays gray.',
				layer: 'combined',
				area: whole(0.45)
			},
			{
				short: 'Clutter',
				title: 'A layer that is not there',
				body: 'This short streak looks like something buried. It comes from the wall of a trough 38 km to the left of the track, whose echo arrives at the same time as one from deep in the ice.',
				layer: 'combined',
				area: {x: 0.204, y: 0.7, width: 0.36, height: 0.4},
				target: {x: 0.204, y: 0.728, width: 0.05, height: 0.08, name: 'Trough wall to the side', verdict: 'explained'}
			},
			{
				short: 'Ice',
				title: 'Real layers of ice',
				body: 'These bands are ice, layer on layer. Nothing on the surface explains them.',
				layer: 'combined',
				area: {x: 0.5, y: 0.56, width: 0.45, height: 0.5},
				target: {x: 0.5, y: 0.57, width: 0.24, height: 0.3, name: 'Layers of ice', verdict: 'unexplained'}
			}
		]
	},
	{
		id: 'moon',
		name: 'Lunar',
		place: clutterSections.moon,
		icon: MoonSymbol,
		intro:
			"A lunar impact crater 85 km wide, recorded by the Lunar Radar Sounder (LRS) on Japan's Kaguya orbiter. The ground track passes about 2 km from its center.",
		radar: 'Kaguya / LRS',
		observation: 'LRS_SWH_RV20_20080613175958',
		specs: [
			{name: 'Mission', value: 'Kaguya (SELENE)'},
			{name: 'Instrument', value: 'LRS'},
			{name: 'Observation', value: 'LRS_SWH_RV20_20080613175958'},
			{name: 'Acquired', value: '18:07:58', unit: 'UTC, 13 June 2008, 8 min into the recording'},
			{name: 'Spacecraft altitude', value: '89.8', unit: 'km'},
			{name: 'Along track', value: '187', unit: 'km in 2 min'},
			{name: 'Cross track', value: '90', unit: 'km'},
			{name: 'Triangular facets', value: '173', unit: 'million'}
		],
		kilometers: 187,
		tick: 20,
		label:
			'Radar image of Tycho crater on the Moon, with a dip in the middle and a large X of echoes below it. The simulation shows the walls and the floor of the crater, its central peak, and a second bowl below the floor. Combined, the crater and the second bowl turn orange and the X stays gray.',
		steps: [
			{
				short: 'Radargram',
				title: 'A cross section of a crater',
				body: 'The orbit crosses the crater from one side to the other. The dip in the middle is Tycho.',
				layer: 'recorded',
				area: whole(0.52)
			},
			{
				short: 'Simulation',
				title: 'The surface alone draws two bowls',
				body: 'The upper one is the floor of the crater, with the central peak in the middle. The lower one is not a floor at all.',
				layer: 'simulated',
				area: whole(0.52)
			},
			{
				short: 'Combined',
				title: 'The second bowl is the walls',
				body: 'It looks buried, but it is the crater walls to the side. They are farther away than the floor, so their echoes arrive later.',
				layer: 'combined',
				area: {x: 0.52, y: 0.42, width: 0.56, height: 0.6},
				target: {x: 0.52, y: 0.53, width: 0.24, height: 0.16, name: 'Walls to the side', verdict: 'explained'}
			},
			{
				short: 'Tails',
				title: 'Unexplained, but not buried',
				body: 'The simulation does not show this X, but that does not make it a layer. The data is not focused along the track, so echoes have long tails.',
				layer: 'combined',
				area: {x: 0.52, y: 0.62, width: 0.7, height: 0.76},
				target: {x: 0.51, y: 0.78, width: 0.28, height: 0.24, name: 'Tails of echoes', verdict: 'unexplained'}
			}
		]
	},
	{
		id: 'earth',
		name: 'Earth',
		place: clutterSections.earth,
		icon: EarthSymbol,
		intro:
			'A cross section of a glacier valley and the mountains around it, recorded from a DHC‑3 Otter airplane with the Arizona Radio Echo Sounder (ARES).',
		radar: 'IceBridge / ARES',
		observation: 'IRARES1B_20180523-191456',
		specs: [
			{name: 'Mission', value: 'Operation IceBridge'},
			{name: 'Instrument', value: 'ARES'},
			{name: 'Observation', value: 'IRARES1B_20180523-191456'},
			{name: 'Acquired', value: '19:14:56', unit: 'UTC, 23 May 2018'},
			{name: 'Aircraft altitude', value: '1.7', unit: 'km above ground'},
			{name: 'Along track', value: '35', unit: 'km'},
			{name: 'Cross track', value: '6', unit: 'km'},
			{name: 'Triangular facets', value: '246', unit: 'million'}
		],
		kilometers: 35,
		tick: 5,
		label:
			'Radar image of Barnard Glacier in Alaska, a flat valley floor between two groups of mountains drawn as overlapping arches. The simulation draws the same valley and arches. Combined, the outline of the mountains turns orange, with more orange patches deep below the peaks on the right.',
		steps: [
			{
				short: 'Radargram',
				title: 'A flight over mountains',
				body: 'The outline is the ground below the airplane. The flat floor between the mountains is Barnard Glacier.',
				layer: 'recorded',
				area: whole(0.42)
			},
			{
				short: 'Simulation',
				title: 'Every peak draws an arch',
				body: 'A peak is closest when the airplane is right beside it. Before and after that its echo arrives later, and the line bends down.',
				layer: 'simulated',
				area: whole(0.62)
			},
			{
				short: 'Combined',
				title: 'Mountains, not depth',
				body: 'These echoes sit far below the peaks, but they are orange. They come from slopes beside the airplane, not from inside the mountain.',
				layer: 'combined',
				area: {x: 0.58, y: 0.6, width: 0.6, height: 0.8},
				target: {x: 0.59, y: 0.79, width: 0.2, height: 0.22, name: 'Slopes to the side', verdict: 'explained'}
			},
			{
				short: 'Glacier',
				title: 'The glacier in the valley',
				body: 'The orange line is the top of the ice. The surface does not explain what lies below it, so that is worth a closer look.',
				note: 'Gray is not proof. Many of the gray arches in this image are in the simulation too, but too faint there to count as explained.',
				layer: 'combined',
				area: {x: 0.37, y: 0.7, width: 0.5, height: 0.6},
				target: {x: 0.375, y: 0.85, width: 0.11, height: 0.1, name: 'Top of the ice', verdict: 'explained'}
			}
		]
	}
];
