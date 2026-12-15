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

export const zipPoints = (JSON.parse(zipcodes) as [string, string | null, number, number][]).flatMap(
	([zipcode, place, latitude, longitude]): ZipPoint[] => {
		const position = project([longitude, latitude]);
		if (!position) return [];
		const location = place ? `${place} ${zipcode}` : `${zipcode} (no place name on record)`;
		return [{zipcode, location, x: position[0], y: position[1]}];
	}
);
