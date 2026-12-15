import {useMemo, useState} from 'react';

import {ExternalLink} from '@/components/external-link';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {ZipMap} from '@/components/zip-map';
import {zipPoints, type ZipPoint} from '@/lib/zipcodes';

const summarize = (matches: ZipPoint[]) => {
	if (matches.length === 0) return 'No zip codes match';
	if (matches.length === 1) return matches[0].location;
	return `${matches.length.toLocaleString('en-US')} zip codes match`;
};

const ZipViz = () => {
	const [search, setSearch] = useState('');
	const matches = useMemo(() => (search ? zipPoints.filter(({zipcode}) => zipcode.startsWith(search)) : []), [search]);

	return (
		<>
			<h1>Zip Viz</h1>
			<p>
				Data sourced from{' '}
				<ExternalLink href="https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html">
					census.gov
				</ExternalLink>
				; refined with <ExternalLink href="https://api.zippopotam.us/">zippopotam</ExternalLink>. Projected using{' '}
				<ExternalLink href="https://d3js.org/d3-geo/conic#geoAlbersUsa">d3.geoAlbersUsa</ExternalLink>.
			</p>
			<div className="space-y-2">
				<Label htmlFor="zip">Zip code</Label>
				<Input
					id="zip"
					placeholder="enter a zip"
					inputMode="numeric"
					autoComplete="off"
					value={search}
					onChange={event => setSearch(event.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
				/>
				<output aria-label="Search result" className="block min-h-7">
					{search && summarize(matches)}
				</output>
			</div>
			<ZipMap matches={matches} onPick={setSearch} />
			<p className="text-sm text-muted-foreground">
				Click a dot for its zip code. Pinch or hold Ctrl and scroll to zoom, then drag to move around.
			</p>
		</>
	);
};

export default ZipViz;
