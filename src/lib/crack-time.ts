const second = 1;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;
const year = 365.25 * day;

const units = [
	['year', year],
	['day', day],
	['hour', hour],
	['minute', minute],
	['second', second]
] as const;

const formatDuration = (seconds: number) => {
	if (seconds < second) return 'under a second';
	if (seconds > 1e12 * year) return 'over a trillion years';
	const [unit, size] = units.find(([, unitSize]) => seconds >= unitSize)!;
	return new Intl.NumberFormat('en-US', {
		style: 'unit',
		unit,
		unitDisplay: 'long',
		notation: 'compact',
		compactDisplay: 'long',
		maximumSignificantDigits: 2
	}).format(seconds / size);
};

// On average the right password turns up halfway through all the combinations.
export const averageCrackTime = (bits: number, guessesPerSecond: number) =>
	formatDuration(2 ** (bits - 1) / guessesPerSecond);
