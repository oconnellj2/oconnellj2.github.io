import {geoAlbersUsa, geoPath} from 'd3-geo';
import {mesh} from 'topojson-client';
import type {GeometryCollection, Topology} from 'topojson-specification';
import states from 'us-atlas/states-albers-10m.json';

import zipcodes from '@/assets/zipcodes.json?raw';

// us-atlas ships its borders already projected to this size and scale.
export const mapWidth = 975;
export const mapHeight = 610;
const project = geoAlbersUsa()
	.scale(1300)
	.translate([mapWidth / 2, mapHeight / 2]);

const topology = states as unknown as Topology<{states: GeometryCollection}>;

export const stateBorders = geoPath()(mesh(topology, topology.objects.states)) ?? '';

export type ZipPoint = {zipcode: string; location: string; x: number; y: number};

/** One list per field, in order of zip code. The numbers are steps from the row before, which compress better. */
type ZipColumns = {
	places: (string | null)[];
	/** The index in `places` of each row. */
	place: number[];
	zipcode: number[];
	/** In ten-thousandths of a degree, like the longitude. */
	latitude: number[];
	longitude: number[];
};

const runningTotals = (steps: number[]) => {
	let total = 0;
	return steps.map(step => (total += step));
};

const columns = JSON.parse(zipcodes) as ZipColumns;
const latitudes = runningTotals(columns.latitude);
const longitudes = runningTotals(columns.longitude);

export const zipPoints = runningTotals(columns.zipcode).flatMap((number, row): ZipPoint[] => {
	const position = project([longitudes[row] / 10_000, latitudes[row] / 10_000]);
	if (!position) return [];
	const zipcode = String(number).padStart(5, '0');
	const place = columns.places[columns.place[row]];
	const location = place ? `${place} ${zipcode}` : `${zipcode} (no place name on record)`;
	return [{zipcode, location, x: position[0], y: position[1]}];
});

export const zipPointsStartingWith = (search: string) =>
	search ? zipPoints.filter(({zipcode}) => zipcode.startsWith(search)) : [];
