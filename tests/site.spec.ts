import {AxeBuilder} from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';

const expectAccessible = async (page: Page, skippedRules: string[] = []) => {
	const {violations} = await new AxeBuilder({page})
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
		.disableRules(skippedRules)
		.analyze();
	expect(violations.map(({id, nodes}) => `${id}: ${nodes.map(node => node.target).join(', ')}`)).toEqual([]);
};

const pages = [
	{path: '/', heading: 'Read It Before You Send It'},
	{path: '/clutter-simulator', heading: 'Clutter Simulator'},
	{path: '/pass-gen', heading: 'Password Generator'},
	{path: '/qr-fi', heading: 'QR-FI'},
	{path: '/zip-viz', heading: 'Zip Viz'}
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
			test(`has no WCAG A/AA violations in ${colorScheme} mode`, async ({page, browserName}) => {
				test.skip(
					browserName === 'firefox' && path === '/clutter-simulator',
					"About one in ten of these scans crashes Playwright's Firefox. The page itself never did without a scan."
				);
				await page.emulateMedia({colorScheme, reducedMotion: 'reduce'});
				await page.goto(path);
				await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible();
				await expectAccessible(page);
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

for (const colorScheme of ['light', 'dark'] as const) {
	test(`has no WCAG A/AA violations once used in ${colorScheme} mode`, async ({page}) => {
		await page.emulateMedia({colorScheme, reducedMotion: 'reduce'});

		await page.goto('/nope');
		await expect(page.getByRole('heading', {name: 'Page not found'})).toBeVisible();
		await expectAccessible(page);

		await page.getByRole('button', {name: /projects/i}).click();
		await expect(page.getByRole('menuitem').first()).toBeVisible();
		// Open menus sit outside the page landmarks by design.
		await expectAccessible(page, ['region']);

		await page.getByRole('menuitem', {name: /qr-fi/i}).click();
		await page.getByLabel('Network Name (SSID)').fill('cafe');
		await page.getByLabel('Network Password').fill('espresso');
		await expect(page.getByRole('button', {name: 'Download to print'})).toBeVisible();
		await expectAccessible(page);

		await page.goto('/zip-viz');
		await page.getByPlaceholder('enter a zip').fill('80202');
		await expect(page.getByText('Denver, CO 80202').first()).toBeVisible();
		await expectAccessible(page);
	});
}

test('the projects menu works with a keyboard alone', async ({page}) => {
	await page.goto('/');
	await page.getByRole('button', {name: /projects/i}).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menuitem')).toHaveText([
		/clutter simulator/i,
		/qr-fi/i,
		/password generator/i,
		/zip viz/i
	]);
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('menuitem', {name: /qr-fi/i})).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('menuitem', {name: /password generator/i})).toBeFocused();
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

test('the skip link moves focus to the content', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no Tab key');
	await page.goto('/');
	await expect(page.getByRole('heading', {name: 'Read It Before You Send It'})).toBeVisible();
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

test('the greeting changes, and holds still for visitors who prefer reduced motion', async ({page}) => {
	const greeting = page.getByRole('banner').getByRole('link').first();
	await page.clock.install();
	await page.goto('/');
	await expect(greeting).toContainText('Welcome');
	await page.clock.runFor(8000);
	await expect(greeting).toContainText('Bienvenue');

	await page.emulateMedia({reducedMotion: 'reduce'});
	await page.reload();
	await page.clock.runFor(7000);
	await expect(greeting).toContainText('Welcome');
});

for (const {path, heading} of pages) {
	test(`links to other sites from ${heading} open in a new tab`, async ({page}) => {
		await page.goto(path);
		await expect(page.getByRole('heading', {name: heading, exact: true})).toBeVisible();
		const links = await page
			.locator('a[href^="http"]')
			.evaluateAll(anchors => anchors.map(anchor => [anchor.getAttribute('target'), anchor.textContent]));
		expect(links.length).toBeGreaterThan(0);
		for (const [target, text] of links) {
			expect(target).toBe('_blank');
			expect(text).toContain('opens in a new tab');
		}
	});
}

test('the home page links to every project', async ({page}) => {
	await page.goto('/');
	await page
		.getByRole('navigation')
		.getByRole('link', {name: /zip viz/i})
		.click();
	await expect(page.getByRole('heading', {name: 'Zip Viz', exact: true})).toBeVisible();
});

test('old addresses with a hash still work', async ({page}) => {
	await page.goto('/#/pass-gen');
	await expect(page.getByRole('heading', {name: 'Password Generator', exact: true})).toBeVisible();
	expect(new URL(page.url()).pathname).toBe('/pass-gen');
});

test('each page has its own link preview', async ({request}) => {
	for (const [path, title, preview] of [
		['/', "James O'Connell", '/preview.png'],
		['/clutter-simulator', 'Clutter Simulator', '/previews/clutter-simulator.jpg'],
		['/qr-fi', 'QR-FI', '/previews/qr-fi.jpg'],
		['/pass-gen', 'Password Generator', '/previews/pass-gen.jpg'],
		['/zip-viz', 'Zip Viz', '/previews/zip-viz.jpg']
	]) {
		const response = await request.get(path);
		expect(response.status()).toBe(200);
		const html = await response.text();
		expect(html).toContain(`<meta property="og:title" content="${title}" />`);
		expect(html).toContain(`<meta property="og:url" content="https://oconnellj2.github.io${path}" />`);
		expect(html).toContain(`<meta property="og:image" content="https://oconnellj2.github.io${preview}" />`);
		const image = await request.get(preview);
		expect(image.headers()['content-type']).toMatch(/^image\//);
	}
});

test('search engines find every page', async ({request}) => {
	expect(await (await request.get('/robots.txt')).text()).toContain('https://oconnellj2.github.io/sitemap.xml');
	const sitemap = await (await request.get('/sitemap.xml')).text();
	for (const {path} of pages) expect(sitemap).toContain(`<loc>https://oconnellj2.github.io${path}</loc>`);
});

test('a page that fails to download says so, and the rest of the site still works', async ({page}) => {
	await page.route('**/assets/qr-fi-*.js', route => route.abort());
	await page.goto('/');
	const projects = page.getByRole('navigation', {name: 'Project pages'});
	await projects.getByRole('link', {name: /qr-fi/i}).click();
	await expect(page.getByRole('alert')).toContainText('This page did not load');
	await expectAccessible(page);

	await page.getByRole('banner').getByRole('link', {name: 'Home'}).click();
	await projects.getByRole('link', {name: /zip viz/i}).click();
	await expect(page.getByRole('heading', {name: 'Zip Viz', exact: true})).toBeVisible();

	await page.goBack();
	await projects.getByRole('link', {name: /qr-fi/i}).click();
	await page.unroute('**/assets/qr-fi-*.js');
	await page.getByRole('button', {name: 'Reload'}).click();
	await expect(page.getByRole('heading', {name: 'QR-FI', exact: true})).toBeVisible();
});

test('contact links are present and the resume is gone', async ({page}) => {
	await page.goto('/');
	await expect(page.getByRole('link', {name: "James O'Connell"})).toHaveAttribute('href', 'mailto:jdo.info@pm.me');
	await expect(page.getByRole('link', {name: /linkedin/i})).toHaveAttribute('href', /linkedin\.com\/in\/jdoconnell2/);
	await expect(page.getByRole('link', {name: /github/i})).toHaveAttribute('href', 'https://github.com/oconnellj2');
	await expect(page.locator('a[href*=".pdf"]')).toHaveCount(0);
});

test('an unknown address says so and leads home', async ({page}) => {
	await page.goto('/nope');
	await expect(page.getByRole('heading', {name: 'Page not found', exact: true})).toBeVisible();
	await expect(page.getByText('no such file or directory: /nope')).toBeVisible();
	await page.getByRole('link', {name: 'Go home'}).click();
	await expect(page.getByRole('heading', {name: 'Read It Before You Send It'})).toBeVisible();
});

test('icon buttons explain themselves on keyboard focus', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no keyboard focus');
	await page.goto('/');
	await page.getByRole('button', {name: /projects/i}).focus();
	await page.getByRole('button', {name: /dark mode/i}).focus();
	await expect(page.getByRole('tooltip')).toHaveText('Switch to dark mode');
});
