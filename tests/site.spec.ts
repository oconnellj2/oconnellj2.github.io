import {AxeBuilder} from '@axe-core/playwright';
import {expect, test} from '@playwright/test';

const pages = [
	{path: '/', heading: 'Do Not Just Say Hello'},
	{path: '/#/pass-gen', heading: 'Password Generator'},
	{path: '/#/qr-fi', heading: 'QR-FI'},
	{path: '/#/zip-viz', heading: 'Zip Viz'}
];

for (const {path, heading} of pages) {
	test.describe(heading, () => {
		test('loads directly, without errors or third-party requests', async ({page, baseURL}) => {
			const problems: string[] = [];
			page.on('pageerror', error => problems.push(error.message));
			page.on('console', message => message.type() === 'error' && problems.push(message.text()));
			page.on('request', request => {
				const {protocol, origin} = new URL(request.url());
				if (protocol.startsWith('http') && origin !== new URL(baseURL!).origin) problems.push(request.url());
			});
			await page.goto(path);
			await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible();
			await page.waitForLoadState('networkidle');
			expect(problems).toEqual([]);
		});

		for (const colorScheme of ['light', 'dark'] as const) {
			test(`has no WCAG A/AA violations in ${colorScheme} mode`, async ({page}) => {
				await page.emulateMedia({colorScheme, reducedMotion: 'reduce'});
				await page.goto(path);
				await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible();
				const {violations} = await new AxeBuilder({page})
					.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
					.analyze();
				expect(violations.map(({id, nodes}) => `${id}: ${nodes.map(node => node.target).join(', ')}`)).toEqual([]);
			});
		}

		test('fits a 320px wide screen', async ({page}) => {
			await page.setViewportSize({width: 320, height: 640});
			await page.goto(path);
			await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible();
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
		});
	});
}

test('the projects menu works with a keyboard alone', async ({page}) => {
	await page.goto('/');
	await page.getByRole('button', {name: /projects/i}).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menuitem')).toHaveText([/qr-fi/i, /pass gen/i, /zip viz/i]);
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('menuitem', {name: /pass gen/i})).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('heading', {name: 'Password Generator', exact: true})).toBeVisible();
	await expect(page).toHaveTitle(/password generator/i);
	await expect(page.getByRole('main')).toBeFocused();
});

test('closing the projects menu returns focus to its button', async ({page}) => {
	await page.goto('/');
	const button = page.getByRole('button', {name: /projects/i});
	await button.press('Enter');
	await expect(page.getByRole('menuitem').first()).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(button).toBeFocused();
});

test('the skip link moves focus to the content', async ({page}) => {
	await page.goto('/');
	await expect(page.getByRole('heading', {name: 'Do Not Just Say Hello'})).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', {name: /skip to content/i})).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('main')).toBeFocused();
});

test('the theme follows the system, switches between white and black, and is remembered', async ({page}) => {
	const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
	await page.emulateMedia({colorScheme: 'light'});
	await page.goto('/');
	await expect.poll(background).toBe('rgb(255, 255, 255)');
	await page.getByRole('button', {name: /dark mode|toggle-color/i}).click();
	await expect.poll(background).toBe('rgb(0, 0, 0)');
	await page.reload();
	await expect.poll(background).toBe('rgb(0, 0, 0)');
});

test('the greeting animation can be paused', async ({page}) => {
	await page.goto('/');
	const greeting = page.getByRole('banner').getByRole('link').first();
	await page.getByRole('button', {name: /pause greeting/i}).click();
	const paused = await greeting.textContent();
	await page.waitForTimeout(1000);
	expect(await greeting.textContent()).toBe(paused);
	await page.getByRole('button', {name: /play greeting/i}).click();
	await expect.poll(() => greeting.textContent(), {timeout: 10_000}).not.toBe(paused);
});

test('contact links are present and the resume is gone', async ({page}) => {
	await page.goto('/');
	await expect(page.getByRole('link', {name: "James O'Connell"})).toHaveAttribute('href', 'mailto:jdo.info@pm.me');
	await expect(page.getByRole('link', {name: /linkedin/i})).toHaveAttribute('href', /linkedin\.com\/in\/jdoconnell2/);
	await expect(page.getByRole('link', {name: /github/i})).toHaveAttribute('href', 'https://github.com/oconnellj2');
	await expect(page.locator('a[href*=".pdf"]')).toHaveCount(0);
});

test('an unknown address falls back to the home page', async ({page}) => {
	await page.goto('/#/nope');
	await expect(page.getByRole('heading', {name: 'Do Not Just Say Hello'})).toBeVisible();
});
