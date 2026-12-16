import {Fragment, useState, type ComponentProps, type ReactNode} from 'react';
import {
	Archive,
	ArrowDown,
	ArrowUpRight,
	AudioWaveform,
	ChartColumn,
	Clock,
	Contrast,
	Crosshair,
	Diff,
	FileText,
	GitCompare,
	Layers,
	Mountain,
	MountainSnow,
	ScanSearch,
	Timer,
	Triangle
} from 'lucide-react';

import {worlds, type World} from '@/clutter-worlds';
import {GithubIcon, NasaLogotype} from '@/components/brand-icons';
import {CopyButton} from '@/components/copy-button';
import {EchoDiagram, echoSteps} from '@/components/echo-diagram';
import {EchoSymbol} from '@/components/echo-symbol';
import {ExternalLink} from '@/components/external-link';
import {RadarCompare} from '@/components/radar-compare';
import {RadarImage} from '@/components/radar-image';
import {RadarScene} from '@/components/radar-scene';
import {ScrollStage} from '@/components/scroll-stage';
import {Ticker} from '@/components/ticker';
import {TypedText} from '@/components/typed-text';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';

const [mars, moon, earth] = worlds;

const repository = 'https://github.com/oconnellj2/clutter-simulator';
const nasaArchive = 'https://doi.org/10.17189/nbdh-2k53';
const userGuide = 'https://pds-geosciences.wustl.edu/mro/urn-nasa-pds-mro_sharad_simulations/document/userguide.pdf';

const geosciencesNode = 'https://pds-geosciences.wustl.edu/';

const heroSpecs = [
	{name: 'Observation', value: mars.observation},
	{name: 'Mission', value: mars.radar},
	{name: 'Acquired', value: '2009-05-01 04:55 UTC'},
	{name: 'Altitude', value: '318.7 km'}
];

const answer = [
	{
		icon: Crosshair,
		title: 'Measure the surface',
		body: 'MOLA timed laser pulses to the ground and back. Its map of Mars has a height every 463 m from north to south.'
	},
	{
		icon: AudioWaveform,
		title: 'Simulate its echoes',
		body: 'The simulator flies the same track over that map, and works out when each slope should echo.'
	},
	{
		icon: GitCompare,
		title: 'Compare the two',
		body: 'An echo in both can be surface clutter. An echo only in the radargram needs another explanation.'
	}
];

const method = [
	{
		icon: Mountain,
		title: 'Start with topography',
		body: 'A digital terrain model gives the height of the ground. Mars has MOLA, the Moon has the laser altimeter LOLA, and Alaska has ArcticDEM, made from satellite images.'
	},
	{
		icon: Triangle,
		title: 'Build triangular facets',
		body: 'At every position along the track, the terrain in range becomes a grid of triangular facets.'
	},
	{
		icon: Timer,
		title: 'Time each facet',
		body: 'Each facet returns one echo. Its two-way travel time is the way to the facet and back at the speed of light.'
	},
	{
		icon: ChartColumn,
		title: 'Sum by travel time',
		body: 'The power of all echoes is added up by travel time. That makes one column of the simulated radargram, or cluttergram.'
	}
];

const numbers = [
	{value: '24,000', meaning: 'triangular facets for each column'},
	{value: '4,719', meaning: 'columns along the whole track'},
	{value: '37.5', unit: 'ns', meaning: 'of travel time for each sample'},
	{value: '0.976', meaning: "median correlation with the simulation in NASA's archive"}
];

const limits = [
	{
		icon: Clock,
		title: 'Travel time is accurate',
		body: 'The simulation shows when the surface should echo. That is what to compare with a radargram.'
	},
	{
		icon: Contrast,
		title: 'Echo power is approximate',
		body: 'Real power also depends on roughness and composition, which are poorly known. Brightness is only a rough guide.'
	},
	{
		icon: Diff,
		title: 'Do not subtract',
		body: 'Because the power is not accurate, subtracting a simulation does not remove the clutter from a radargram.'
	},
	{
		icon: MountainSnow,
		title: 'Terrain models have gaps',
		body: 'MOLA heights are interpolated between orbits. Clutter from terrain that the model misses is not in the simulation.'
	},
	{
		icon: Layers,
		title: 'Orange does not rule out a layer',
		body: 'A real layer can return an echo at the same time as the surface. The clutter only means that the echo cannot prove it.'
	},
	{
		icon: ScanSearch,
		title: 'Blue is not proof',
		body: 'It is a reason to look closer, not proof of something buried.'
	}
];

const commands = `git clone ${repository}
cd clutter-simulator
make run ${mars.observation}`;

const radars = [
	{radar: 'MRO / SHARAD', where: 'Mars', example: mars.observation},
	{radar: 'Mars Express / MARSIS', where: 'Mars', example: 'e_08700'},
	{radar: 'Kaguya / LRS', where: 'Lunar', example: moon.observation},
	{radar: 'IceBridge / ARES', where: 'Alaska', example: earth.observation}
];

/** Lets a long name wrap after an underscore. */
const LongName = ({children}: {children: string}) =>
	children.split(/(?<=_)/).map(part => (
		<Fragment key={part}>
			{part}
			<wbr />
		</Fragment>
	));

const Kicker = ({text, icon, children}: {text: string; icon?: ReactNode; children?: ReactNode}) => (
	<p className="flex items-center gap-3 font-mono text-xs text-muted-foreground uppercase after:h-px after:flex-1 after:bg-border">
		{icon}
		{text}
		{children}
	</p>
);

/** A link that looks like a command, in the type of the labels around it. */
const CommandLink = ({children, ...props}: ComponentProps<'a'>) => (
	<ExternalLink
		{...props}
		className="group inline-flex h-11 w-fit items-center gap-3 border border-foreground/40 px-4 font-mono text-xs uppercase no-underline transition-colors outline-none hover:border-foreground hover:bg-foreground hover:text-background focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4"
	>
		{children}
		<ArrowUpRight
			aria-hidden="true"
			className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
		/>
	</ExternalLink>
);

const Heading = ({kicker, title, logo}: {kicker: string; title: string; logo?: ReactNode}) => (
	<div className="space-y-4">
		<Kicker text={kicker} />
		<h2 className="pt-0 text-3xl text-balance sm:text-5xl">
			<TypedText text={title} logo={logo} />
		</h2>
	</div>
);

const Section = ({
	kicker,
	title,
	logo,
	children
}: {
	kicker: string;
	title: string;
	/** Ends the title. */
	logo?: ReactNode;
	children: ReactNode;
}) => (
	<section className="space-y-6 py-14 sm:py-20">
		<Heading kicker={kicker} title={title} logo={logo} />
		{children}
	</section>
);

/** The radargram of Mars, and a scan line that uncovers the result once both images are there. */
const HeroImage = () => {
	const [loaded, setLoaded] = useState(0);
	const animationPlayState = loaded < 2 ? 'paused' : 'running';
	const image = {
		world: mars.id,
		sizes: 'max(100vw, 128vh)',
		loading: 'eager',
		onLoad: () => setLoaded(count => count + 1)
	} as const;

	return (
		<div className="dark relative h-[42svh] overflow-clip bg-stage text-foreground sm:aspect-8/3 sm:h-auto sm:max-h-[48svh] sm:w-full">
			<RadarImage {...image} layer="recorded" className="absolute inset-0 size-full object-cover object-[32%_8%]" />
			<RadarImage
				{...image}
				layer="combined"
				alt="The north polar ice cap of Mars in a radargram. Its surface is orange, and the layers of ice below it are blue."
				fetchPriority="high"
				className="absolute inset-0 size-full animate-reveal object-cover object-[32%_8%]"
				style={{animationPlayState}}
			/>
			<div
				aria-hidden="true"
				className="absolute inset-y-0 w-16 -translate-x-full animate-sweep border-r border-foreground bg-linear-to-l from-foreground/25 to-transparent motion-reduce:hidden"
				style={{animationPlayState}}
			/>
			<div aria-hidden="true" className="absolute inset-4 text-foreground/70 corner-brackets" />
		</div>
	);
};

/** Leads to the three worlds. The heading takes the focus, so that a keyboard or a screen reader goes on from there. */
const WorldLinks = () => (
	<nav
		aria-label="Worlds"
		className="flex items-center gap-x-6 font-mono text-xs uppercase after:h-px after:flex-1 after:bg-border sm:gap-x-8"
	>
		{worlds.map(({id, name, icon: Icon}) => (
			<button
				key={id}
				type="button"
				onClick={() => {
					const heading = document.getElementById(id)!;
					heading.focus({preventScroll: true});
					heading.scrollIntoView({
						behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
					});
				}}
				className="group flex min-h-11 cursor-pointer items-center gap-2 rounded-md text-muted-foreground uppercase transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
			>
				<Icon className="size-5 text-foreground transition-transform group-hover:scale-110" />
				{name}
			</button>
		))}
	</nav>
);

const Hero = () => (
	<div className="full-bleed -mt-8 border-b">
		<div className="mx-auto max-w-4xl space-y-4 px-4 pt-6 pb-8">
			<WorldLinks />
			<h1 className="text-[clamp(2.5rem,9vw,5.25rem)] leading-none tracking-tight">
				<TypedText text="Clutter Simulator" keystrokeMs={60} />
			</h1>
			<div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
				<p className="max-w-xl text-lg text-balance sm:text-xl">
					See which radar echoes come from the surface, and which may come from below the ground.
				</p>
				<CommandLink href={repository}>
					<GithubIcon />
					View source
				</CommandLink>
			</div>
		</div>
		<HeroImage />
		<div className="mx-auto flex max-w-4xl items-end justify-between gap-4 px-4 py-4 font-mono text-xs uppercase">
			<dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:gap-x-12">
				{heroSpecs.map(({name, value}) => (
					<div key={name} className="sm:flex sm:gap-2">
						<dt className="text-muted-foreground">{name}</dt>
						<dd className="normal-case">{value}</dd>
					</div>
				))}
			</dl>
			<p aria-hidden="true" className="hidden items-center gap-2 sm:flex">
				Scroll <ArrowDown className="size-3.5" />
			</p>
		</div>
	</div>
);

const WorldSection = ({world, index}: {world: World; index: number}) => (
	<section aria-labelledby={world.id} className="border-t">
		<div className="mx-auto max-w-4xl space-y-8 px-4 py-16 sm:py-24">
			<div className="space-y-4">
				<Kicker text={world.name} icon={<world.icon className="size-4" />}>
					<span>
						0{index + 1}/0{worlds.length}
					</span>
				</Kicker>
				<h2
					id={world.id}
					tabIndex={-1}
					className="scroll-mt-28 pt-0 text-4xl leading-none tracking-tight text-balance outline-none sm:text-6xl"
				>
					<TypedText text={world.place} />
				</h2>
				<p className="max-w-2xl text-lg text-pretty sm:text-xl">{world.intro}</p>
			</div>
			<dl className="grid grid-cols-2 gap-px border bg-border sm:grid-cols-4">
				{world.specs.map(({name, value, unit}) => (
					<div key={name} className="space-y-1 bg-background p-4">
						<dt className="font-mono text-xs text-muted-foreground uppercase">{name}</dt>
						<dd className="font-mono text-sm leading-5 text-muted-foreground">
							{unit ? (
								<>
									<span className="text-xl leading-7 text-foreground sm:text-2xl">
										<Ticker value={value} />
									</span>{' '}
									<span className="block">{unit}</span>
								</>
							) : (
								<span className="leading-7 text-foreground">
									<LongName>{value}</LongName>
								</span>
							)}
						</dd>
					</div>
				))}
			</dl>
		</div>
		<ScrollStage name={world.name} label={world.label} steps={world.steps}>
			<RadarScene world={world} views={world.steps} />
		</ScrollStage>
	</section>
);

const ClutterSimulator = () => (
	<>
		<Hero />

		<Section kicker="The problem" title="An echo does not say where it came from">
			<p className="max-w-2xl text-lg text-pretty">
				A sounding radar looks for layers below the ground. It measures how long an echo takes, but not which direction
				it came from. A slope to the side can echo at the same time as a buried layer, and look just like it. That is
				surface clutter.
			</p>
		</Section>
		<div className="full-bleed border-y">
			<ScrollStage
				name="The problem"
				label="Diagram, not to scale. A pulse spreads out from a radar above the ground. It reaches a buried layer straight below and a hillside off to the side at the same moment, so both echoes land on the same spot of the radar image."
				steps={echoSteps}
			>
				<EchoDiagram />
				<p aria-hidden="true" className="absolute top-4 left-4 font-mono text-xs text-muted-foreground uppercase">
					Not to scale
				</p>
			</ScrollStage>
		</div>

		<Section kicker="The answer" title="Simulate the surface">
			<div className="max-w-2xl space-y-4 text-lg text-pretty">
				<p>
					Radar echoes come from interfaces, where one material meets another. The surface is the one interface that a
					laser can measure from above. On Mars, the Mars Orbiter Laser Altimeter (MOLA) did that from orbit.
				</p>
				<p>
					That matters because laser light stops at the surface, while radar waves go on into the ground. A simulation
					built on MOLA heights knows nothing about what is buried. If it shows an echo, the surface alone is enough to
					explain it.
				</p>
			</div>
			<ol className="grid gap-px border bg-border sm:grid-cols-3">
				{answer.map(({icon: Icon, title, body}) => (
					<li key={title} className="space-y-2 bg-background p-4 sm:p-5">
						<Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
						<h3 className="font-semibold">{title}</h3>
						<p className="text-sm leading-6 text-muted-foreground">{body}</p>
					</li>
				))}
			</ol>
			<p className="max-w-2xl text-lg text-pretty">Every echo in the radargram then gets one of two colors.</p>
			<dl className="grid gap-4 sm:grid-cols-2">
				<div className="space-y-2 rounded-xl border bg-card p-6">
					<dt className="flex items-center gap-3 text-lg font-semibold text-explained">
						<EchoSymbol verdict="explained" className="size-4" /> Orange
					</dt>
					<dd>The simulation has a clear echo here too. The surface explains it.</dd>
				</div>
				<div className="space-y-2 rounded-xl border bg-card p-6">
					<dt className="flex items-center gap-3 text-lg font-semibold text-unexplained">
						<EchoSymbol verdict="unexplained" className="size-4" /> Blue
					</dt>
					<dd>The simulation has no clear echo here. It may come from below the ground.</dd>
				</div>
			</dl>
		</Section>

		<div className="full-bleed border-b">
			{worlds.map((world, index) => (
				<WorldSection key={world.id} world={world} index={index} />
			))}
			<section className="border-t pt-14 pb-12 sm:pt-20">
				<div className="mx-auto max-w-4xl space-y-6 px-4 pb-4">
					<Heading kicker="Try it" title="Compare them yourself" />
					<p className="max-w-2xl text-lg text-pretty">
						Move the slider from the radargram, to the surface clutter simulation, to the two combined.
					</p>
				</div>
				<RadarCompare />
			</section>
		</div>

		<Section kicker="The method" title="How it works">
			<ol className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
				{method.map(({icon: Icon, title, body}, index) => (
					<li key={title} className="space-y-3 bg-card p-6">
						<div
							aria-hidden="true"
							className="flex items-center justify-between font-mono text-xs text-muted-foreground"
						>
							<Icon className="size-6 text-foreground" strokeWidth={1.5} />0{index + 1}
						</div>
						<h3 className="text-lg font-semibold">{title}</h3>
						<p className="text-muted-foreground">{body}</p>
					</li>
				))}
			</ol>
			<div className="grid items-center gap-6 rounded-xl border bg-card p-6 sm:grid-cols-2 sm:p-8">
				<math display="block" className="text-3xl">
					<mi>P</mi>
					<mo>=</mo>
					<mfrac>
						<msup>
							<mrow>
								<mo>(</mo>
								<mi>A</mi>
								<mo>⋅</mo>
								<mi>cos</mi>
								<mi>θ</mi>
								<mo>)</mo>
							</mrow>
							<mn>2</mn>
						</msup>
						<msup>
							<mi>r</mi>
							<mn>4</mn>
						</msup>
					</mfrac>
				</math>
				<div className="space-y-2">
					<p>
						The power <var>P</var> of an echo grows with the area <var>A</var> of its facet. It shrinks with the angle
						of incidence <var>θ</var>, and with the distance <var>r</var>.
					</p>
					<p className="text-sm text-muted-foreground">
						After{' '}
						<ExternalLink href="https://doi.org/10.1109/LGRS.2016.2581799">
							Choudhary, Holt and Kempf (2016)
						</ExternalLink>
						.
					</p>
				</div>
			</div>
			<div className="space-y-4">
				<h3 className="text-lg font-semibold">
					SHARAD observation <code className="bg-transparent p-0">{mars.observation}</code>
				</h3>
				<dl className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
					{numbers.map(({value, unit, meaning}) => (
						<div key={value} className="flex flex-col-reverse justify-end gap-1 border-l pl-4">
							<dt className="text-sm leading-5 text-muted-foreground">{meaning}</dt>
							<dd className="font-mono text-2xl leading-none tracking-tight sm:text-4xl">
								<Ticker value={value} />
								{unit && ` ${unit}`}
							</dd>
						</div>
					))}
				</dl>
			</div>
		</Section>

		<Section kicker="The limits" title="How far to trust it">
			<ul className="grid list-none space-y-0 gap-x-12 gap-y-8 pl-0 sm:grid-cols-2">
				{limits.map(({icon: Icon, title, body}) => (
					<li key={title} className="flex gap-4">
						<Icon className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden="true" />
						<div>
							<h3 className="text-lg font-semibold">{title}</h3>
							<p className="text-muted-foreground">{body}</p>
						</div>
					</li>
				))}
			</ul>
		</Section>

		<Section kicker="Get started" title="Run it yourself">
			<div className="rounded-xl border bg-card">
				<div className="flex items-center justify-between border-b py-2 pr-2 pl-4 font-mono text-xs text-muted-foreground uppercase">
					Terminal
					<CopyButton label="Copy commands" text={commands} />
				</div>
				<pre className="rounded-none bg-transparent leading-7 break-words">
					<code className="bg-transparent">
						{commands.split('\n').map((line, index, lines) => (
							<span key={line} className="block">
								<span aria-hidden="true" className="text-muted-foreground select-none">
									${' '}
								</span>
								<TypedText text={line} keystrokeMs={25} waitFor={lines.slice(0, index).join('').length} />
							</span>
						))}
					</code>
				</pre>
			</div>
			<p>
				It runs on Linux and macOS, with <code>make</code>, <code>git</code> and{' '}
				<ExternalLink href="https://docs.astral.sh/uv/getting-started/installation/">uv</ExternalLink>. It downloads the
				terrain and the radargram by itself, and no account is needed. These instruments work:
			</p>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Mission / instrument</TableHead>
						<TableHead>Where</TableHead>
						<TableHead>Example</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{radars.map(({radar, where, example}) => (
						<TableRow key={radar}>
							<TableCell className="whitespace-normal">{radar}</TableCell>
							<TableCell>{where}</TableCell>
							<TableCell className="whitespace-normal">
								<code className="bg-transparent p-0">
									<LongName>{example}</LongName>
								</code>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<CommandLink href={repository}>
				<GithubIcon />
				View source
			</CommandLink>
		</Section>

		<Section kicker="In the archive" title="Archived at " logo={<NasaLogotype />}>
			<p className="max-w-2xl text-lg text-pretty">
				Surface clutter simulations of SHARAD observations are stored in NASA's Planetary Data System (PDS), at its{' '}
				<ExternalLink href={geosciencesNode}>Geosciences Node</ExternalLink>. Each one comes with cluttergrams, a map of
				where the echoes come from, and the positions of the spacecraft. Figure 3 of the user guide shows{' '}
				<code>{mars.observation}</code>, the same observation as on this page.
			</p>
			<div className="flex flex-wrap gap-3">
				<CommandLink href={nasaArchive}>
					<Archive aria-hidden="true" />
					PDS archive
				</CommandLink>
				<CommandLink href={userGuide}>
					<FileText aria-hidden="true" />
					User guide (PDF)
				</CommandLink>
			</div>
			<div className="space-y-2 border-t pt-6 text-sm leading-6 text-muted-foreground">
				<h3 className="font-semibold text-foreground">Credits</h3>
				<p>
					This simulator is the latest of several iterations. MultiSim, by Michael Christoffersen, and UTSIM came first.
					James O'Connell wrote clutter-simulator in 2019, and Michael Christoffersen wrote{' '}
					<ExternalLink href="https://github.com/lpl-tapir/simc">simc</ExternalLink> in 2020. Roberto Aguilar, Brandon
					S. Tober and the TAPIR lab at the University of Arizona have extended it since. The current version brings
					these lines of work together.
				</p>
				<p>
					Data: SHARAD and MOLA teams through the PDS, Kaguya LRS team through JAXA's DARTS, LOLA team, IceBridge ARES
					through NSIDC, and ArcticDEM from the Polar Geospatial Center.
				</p>
			</div>
		</Section>
	</>
);

export default ClutterSimulator;
