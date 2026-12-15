import {encode} from 'uqr';

const margin = 4;
const finderSize = 7;

const circle = (x: number, y: number, radius: number) =>
	`M${x - radius},${y}a${radius},${radius} 0 1,0 ${2 * radius},0a${radius},${radius} 0 1,0 ${-2 * radius},0`;

const roundedSquare = (x: number, y: number, size: number, radius: number) => {
	const side = size - 2 * radius;
	const corner = (dx: number, dy: number) => `a${radius},${radius} 0 0,1 ${dx * radius},${dy * radius}`;
	return `M${x + radius},${y}h${side}${corner(1, 1)}v${side}${corner(-1, 1)}h${-side}${corner(-1, -1)}v${-side}${corner(1, -1)}z`;
};

// Some scanners miss sharp, high-resolution dots, so print uses squares.
const modules = {
	dots: (x: number, y: number) => circle(x + 0.5, y + 0.5, 0.48),
	squares: (x: number, y: number) => `M${x},${y}h1v1h-1z`
};

// Filled with the even-odd rule, the middle square is a hole.
const finder = (x: number, y: number) =>
	roundedSquare(x, y, 7, 2) + roundedSquare(x + 1, y + 1, 5, 1.25) + roundedSquare(x + 2, y + 2, 3, 1);

/** The code as one even-odd path on a square canvas of `size` units, quiet zone included. */
export const qrShape = (text: string, style: keyof typeof modules) => {
	const {data, size} = encode(text, {ecc: 'M', border: 0});
	const farEdge = size - finderSize;
	const isFinder = (row: number, column: number) =>
		(row < finderSize && (column < finderSize || column >= farEdge)) || (row >= farEdge && column < finderSize);

	const drawModule = modules[style];
	const drawn = data.flatMap((cells, row) =>
		cells.map((isDark, column) => (isDark && !isFinder(row, column) ? drawModule(margin + column, margin + row) : ''))
	);
	const finders = [finder(margin, margin), finder(margin + farEdge, margin), finder(margin, margin + farEdge)];
	return {path: [...finders, ...drawn].join(''), size: size + 2 * margin};
};
