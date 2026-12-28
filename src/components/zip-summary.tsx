import {zipPointsStartingWith} from '@/lib/zipcodes';

const ZipSummary = ({search}: {search: string}) => {
	const matches = zipPointsStartingWith(search);
	if (matches.length === 0) return 'No zip codes match';
	if (matches.length === 1) return matches[0].location;
	return `${matches.length.toLocaleString('en-US')} zip codes match`;
};

export default ZipSummary;
