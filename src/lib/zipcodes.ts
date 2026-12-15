import {geoAlbersUsa} from 'd3-geo';

import zipcodes from '@/assets/zipcodes.json?raw';

export const mapWidth = 975;
export const mapHeight = 610;

const project = geoAlbersUsa().translate([mapWidth / 2, mapHeight / 2]);

export type ZipPoint = {zipcode: string; location: string; x: number; y: number};

export const zipPoints = (JSON.parse(zipcodes) as [string, string | null, number, number][]).flatMap(
	([zipcode, place, latitude, longitude]): ZipPoint[] => {
		const position = project([longitude, latitude]);
		if (!position) return [];
		const location = place ? `${place} ${zipcode}` : `${zipcode} (no place name on record)`;
		return [{zipcode, location, x: position[0], y: position[1]}];
	}
);
