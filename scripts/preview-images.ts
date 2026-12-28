/**
 * Makes the link preview image of every project page, from the page itself.
 *
 * Run `npm run build && npm run preview` in one terminal, and this in another:
 *
 *     node scripts/preview-images.ts
 */
import {mkdir, readFile} from 'node:fs/promises';

import {chromium, type Page} from '@playwright/test';

import {qrShape} from '../src/lib/qr-shape.ts';
import {projectPages, siteUrl, type SitePage} from '../src/site-pages.ts';

const localSite = 'http://localhost:4173';

const radarImage = async (layer: string) =>
	`data:image/avif;base64,${await readFile(`src/assets/clutter/mars-${layer}-2400.avif`, 'base64')}`;

/** The part of each page to show, as HTML, and where it goes on the card. */
const pictures: Record<keyof typeof projectPages, {html: (page: Page) => Promise<string>; style: string}> = {
	clutterSimulator: {
		html: async () => {
			const [recorded, simulated] = await Promise.all(['recorded', 'simulated'].map(radarImage));
			const half =
				'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 32% 8%';
			const label = "position: absolute; bottom: 20px; font: 500 24px 'Geist Mono Variable'";
			return `
				<img src="${recorded}" style="${half}">
				<img src="${simulated}" style="${half}; clip-path: inset(0 0 0 50%)">
				<div style="position: absolute; left: 50%; top: 0; bottom: 0; width: 3px; background: #fff"></div>
				<span style="${label}; left: 90px">Radargram</span>
				<span style="${label}; left: calc(50% + 30px)">Clutter Sim</span>`;
		},
		style: 'inset: 330px 0 0 0'
	},
	qrFi: {
		html: async () => {
			// Scanning the picture opens the page that it advertises.
			const {path, size} = qrShape(`${siteUrl}${projectPages.qrFi.path}`, 'dots');
			return `<svg viewBox="0 0 ${size} ${size}" fill="#fff"><path d="${path}" fill-rule="evenodd"/></svg>`;
		},
		style: 'right: 40px; top: 65px; width: 500px'
	},
	passGen: {
		html: async page => page.getByRole('main').locator('code').first().innerHTML(),
		style: "left: 90px; top: 390px; font: 600 88px 'Geist Mono Variable'"
	},
	zipViz: {
		html: async page => {
			const map = page.getByRole('application');
			await map.waitFor();
			await page.waitForTimeout(500);
			const source = await map.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
			return `<img src="${source}" style="width: 100%">`;
		},
		style: 'right: 30px; top: 190px; width: 640px'
	}
};

const card = ({title, description}: SitePage, picture: string, pictureStyle: string) => `
	<div style="position: absolute; ${pictureStyle}">${picture}</div>
	<div style="position: absolute; left: 90px; top: 80px; width: ${pictureStyle.includes('right:') ? 460 : 1020}px">
		<p style="font: 700 72px/1.2 'Geist Mono Variable'; margin: 0">
			<span style="color: #a6a6a6">&gt;</span> ${title}_
		</p>
		<p style="font: 400 32px/1.4 'Geist Variable'; color: #d4d4d4; margin: 20px 0 0">${description}</p>
	</div>`;

await mkdir('public/previews', {recursive: true});
const browser = await chromium.launch();
await Promise.all(
	Object.entries(pictures).map(async ([name, {html, style}]) => {
		const details = projectPages[name as keyof typeof projectPages];
		const page = await browser.newPage({
			bypassCSP: true,
			colorScheme: 'dark',
			deviceScaleFactor: 1,
			reducedMotion: 'reduce',
			viewport: {width: 1200, height: 630}
		});
		await page.goto(`${localSite}${details.path}`, {waitUntil: 'networkidle'});
		const content = card(details, await html(page), style);
		await page.evaluate(markup => {
			document.body.innerHTML = markup;
			return document.fonts.ready;
		}, content);
		await page.waitForLoadState('networkidle');
		await page.screenshot({path: `public${details.preview.image}`, type: 'jpeg', quality: 88});
	})
);
await browser.close();
