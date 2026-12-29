export const siteUrl = 'https://oconnellj2.github.io';
export const linkedinUrl = 'https://www.linkedin.com/in/jdoconnell2';
export const githubUrl = 'https://github.com/oconnellj2';
export const sourceUrl = 'https://github.com/oconnellj2/oconnellj2.github.io';

export type SitePage = {
	path: string;
	title: string;
	description: string;
	/** The image that chat apps and social sites show with a link. */
	preview: {image: string; alt: string};
};

const sitePreview = {image: '/preview.png', alt: 'A terminal prompt that reads: Read it before you send it'};

export const homePage: SitePage = {
	path: '/',
	title: "James O'Connell",
	description: 'Read it before you send it, plus a few small tools.',
	preview: sitePreview
};

export const notFoundPage: SitePage = {
	path: '/404',
	title: 'Page not found',
	description: 'There is nothing at this address.',
	preview: sitePreview
};

// The images come from tests/preview-images.ts.
export const projectPages = {
	clutterSimulator: {
		path: '/clutter-simulator',
		title: 'Clutter Simulator',
		description:
			'Simulates radar echoes of the surface, to allow researchers to better interpret subsurface sounding data.',
		preview: {
			image: '/previews/clutter-simulator.jpg',
			alt: 'Clutter Simulator, above the north polar ice cap of Mars, half as a radargram and half as a simulation of its surface'
		}
	},
	qrFi: {
		path: '/qr-fi',
		title: 'QR-FI',
		description: 'Turn your WiFi login into a QR code guests can scan.',
		preview: {image: '/previews/qr-fi.jpg', alt: 'QR-FI, next to a card with a QR code to join the WiFi'}
	},
	passGen: {
		path: '/pass-gen',
		title: 'Password Generator',
		description: 'Make a strong password and see how long it would take to crack.',
		preview: {
			image: '/previews/pass-gen.jpg',
			alt: 'Password Generator, above a password in four colors that is rated strong'
		}
	},
	zipViz: {
		path: '/zip-viz',
		title: 'Zip Viz',
		description: 'Search and zoom a map of 33,642 US zip codes.',
		preview: {image: '/previews/zip-viz.jpg', alt: 'Zip Viz, next to a map of the United States made of dots'}
	}
} satisfies Record<string, SitePage>;
