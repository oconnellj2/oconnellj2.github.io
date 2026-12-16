/** A CSS number with one value for each step. It moves between them with the variable `--step`. */
export const track = (values: number[]) => {
	const moves = values.slice(1).map((value, step) => {
		const change = value - values[step];
		return change === 0 ? '' : ` + ${change} * clamp(0, var(--step) - ${step}, 1)`;
	});
	return `calc(${values[0]}${moves.join('')})`;
};

/** An opacity for something that only shows at some steps. It is gone before what replaces it appears. */
export const shownAt = (steps: boolean[]) => `clamp(0, ${track(steps.map(Number))} * 4 - 3, 1)`;
