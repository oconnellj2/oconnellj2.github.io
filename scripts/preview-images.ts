/**
 * Makes the link preview image of every project page, from the page itself.
 *
 * Run `npm run build && npm run preview` in one terminal, and this in another:
 *
 *     node scripts/preview-images.ts
 */
import {mkdir} from 'node:fs/promises';

import {chromium, type Page} from '@playwright/test';

import {projectPages, type SitePage} from '../src/site-pages.ts';

const localSite = 'http://localhost:4173';

/** The part of each page to show, as HTML, and where it goes on the card. */
const pictures: Record<keyof typeof projectPages, {html: (page: Page) => Promise<string>; style: string}> = {
	clutterSimulator: {
		html: async page => {
			const image = page.getByRole('img', {name: /north polar ice cap/i}).first();
			const source = await image.evaluate((element: HTMLImageElement) => element.currentSrc);
			return `<img src="${source}" style="width: 100%; height: 100%; object-fit: cover; object-position: 32% 8%">`;
		},
		style: 'inset: 330px 0 0 0'
	},
	qrFi: {
		html: async page => {
			await page.getByLabel('Network Name (SSID)').fill('guests');
			await page.getByLabel('Network Password').fill('read it before you send it');
			return page.getByRole('img', {name: /qr code/i}).evaluate(element => element.outerHTML);
		},
		style: 'right: 62px; top: 62px; width: 288px; zoom: 1.45'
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
