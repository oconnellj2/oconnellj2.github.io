export const siteUrl = 'https://oconnellj2.github.io';

export type SitePage = {path: string; title: string; description: string};

export const homePage: SitePage = {
	path: '/',
	title: "James O'Connell",
	description: 'Read it before you send it, plus a few small tools.'
};

export const notFoundPage: SitePage = {
	path: '/404',
	title: 'Page not found',
	description: 'There is nothing at this address.'
};

export const projectPages = {
	clutterSimulator: {
		path: '/clutter-simulator',
		title: 'Clutter Simulator',
		description: 'See which radar echoes the surface explains, on Mars, the Moon and Earth.'
	},
	qrFi: {path: '/qr-fi', title: 'QR-FI', description: 'Turn your WiFi login into a QR code guests can scan.'},
	passGen: {
		path: '/pass-gen',
		title: 'Password Generator',
		description: 'Make a strong password and see how long it would take to crack.'
	},
	zipViz: {path: '/zip-viz', title: 'Zip Viz', description: 'Search and zoom a map of 33,642 US zip codes.'}
} satisfies Record<string, SitePage>;
