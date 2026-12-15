import {useMemo, useState} from 'react';
import {geoAlbersUsa} from 'd3-geo';

import zipcodes from '@/assets/zipcodes.json?raw';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';

const width = 975;
const height = 610;
const project = geoAlbersUsa().translate([width / 2, height / 2]);

const points = (JSON.parse(zipcodes) as [string, string | null, number, number][]).flatMap(
	([zipcode, place, latitude, longitude]) => {
		const position = project([longitude, latitude]);
		return position
			? [
					{
						zipcode,
						location: place ? `${place} ${zipcode}` : `${zipcode} (no place name on record)`,
						x: position[0],
						y: position[1]
					}
				]
			: [];
	}
);

type Point = (typeof points)[number];

// One path of zero-length lines draws a dot per point without a DOM node for each.
const dots = (shown: Point[]) => shown.map(({x, y}) => `M${x.toFixed(1)},${y.toFixed(1)}h0`).join('');

const allDots = dots(points);

const summarize = (matches: Point[]) => {
	if (matches.length === 0) return 'No zip codes match';
	if (matches.length === 1) return matches[0].location;
	return `${matches.length.toLocaleString('en-US')} zip codes match`;
};

const ZipViz = () => {
	const [search, setSearch] = useState('');
	const matches = useMemo(() => (search ? points.filter(({zipcode}) => zipcode.startsWith(search)) : []), [search]);

	return (
		<>
			<h1>Zip Viz</h1>
			<p>
				Data sourced from{' '}
				<a href="https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html">census.gov</a>
				; refined with <a href="https://api.zippopotam.us/">zippopotam</a>. Projected using{' '}
				<a href="https://d3js.org/d3-geo/conic#geoAlbersUsa">d3.geoAlbersUsa</a>.
			</p>
			<div className="space-y-2">
				<Label htmlFor="zip">Zip code</Label>
				<Input
					id="zip"
					placeholder="enter a zip"
					inputMode="numeric"
					autoComplete="off"
					value={search}
					onChange={event => setSearch(event.target.value.replace(/\D/g, '').slice(0, 5))}
				/>
				<output className="block min-h-7">{search && summarize(matches)}</output>
			</div>
			<svg
				viewBox={`0 0 ${width} ${height}`}
				role="img"
				aria-label="Map of the United States with a dot for every zip code"
				fill="none"
				strokeLinecap="round"
				className="w-full"
			>
				<path d={allDots} className={search ? 'stroke-foreground/40' : 'stroke-foreground'} />
				<path d={dots(matches)} strokeWidth={matches.length === 1 ? 10 : 3} className="stroke-foreground" />
			</svg>
		</>
	);
};

export default ZipViz;
