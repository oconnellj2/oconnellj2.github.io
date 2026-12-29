import {lazy, Suspense, useState} from 'react';

import {ExternalLink} from '@/components/external-link';
import {PageTitle} from '@/components/page-title';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {mapFrame} from '@/lib/map-frame';

// The zip codes and the map are large, so the rest of the page does not wait for them.
const ZipMap = lazy(() => import('@/components/zip-map'));
const ZipSummary = lazy(() => import('@/components/zip-summary'));

const ZipViz = () => {
	const [search, setSearch] = useState('');

	return (
		<>
			<PageTitle>Zip Viz</PageTitle>
			<p>Find a US zip code on the map, or pick a dot to see which one it is.</p>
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
					<Suspense fallback={search && 'Loading zip codes…'}>{search && <ZipSummary search={search} />}</Suspense>
				</output>
			</div>
			<div className="@container">
				<Suspense
					fallback={
						<div
							className={`flex ${mapFrame} items-center justify-center rounded-xl border bg-background text-sm text-muted-foreground`}
						>
							Loading the map…
						</div>
					}
				>
					<ZipMap search={search} onPick={setSearch} />
				</Suspense>
			</div>
			<p className="pt-4 text-sm text-muted-foreground">
				Zip codes from the{' '}
				<ExternalLink href="https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html">
					US Census Bureau
				</ExternalLink>
				, place names from <ExternalLink href="https://api.zippopotam.us/">Zippopotam.us</ExternalLink>, and the map
				projection from <ExternalLink href="https://d3js.org/d3-geo/conic#geoAlbersUsa">D3</ExternalLink>.
			</p>
		</>
	);
};

export default ZipViz;
