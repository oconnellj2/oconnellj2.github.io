import {readFile} from 'node:fs/promises';

import {expect, test, type Page} from '@playwright/test';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';

// The test scanner cannot read sharp dots on high-resolution screens. Phone cameras can.
test.use({deviceScaleFactor: 1});

const code = (page: Page) => page.getByRole('main').locator('canvas, svg[role=img]');

const decode = (image: Buffer) => {
	const {data, width, height} = PNG.sync.read(image);
	return jsQR(new Uint8ClampedArray(data), width, height)?.data;
};

const scan = async (page: Page) => decode(await code(page).screenshot());

test.beforeEach(async ({page}) => {
	await page.goto('/qr-fi');
});

test('there is no code until a network is entered', async ({page}) => {
	await expect(page.getByLabel(/network name/i)).toBeVisible();
	await expect(code(page)).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`a secured network scans in ${colorScheme} mode`, async ({page}) => {
		await page.emulateMedia({colorScheme});
		await page.getByLabel(/network name/i).fill('cafe');
		await page
			.getByRole('textbox', {name: /network password/i})
			.or(page.locator('input[type=password]'))
			.first()
			.fill('hunter22');
		await expect.poll(() => scan(page)).toMatch(/^WIFI:(?=.*S:cafe;)(?=.*T:WPA;)(?=.*P:hunter22;).*;;$/);
	});
}

test('special characters are escaped', async ({page}) => {
	await page.getByLabel(/network name/i).fill('"foo;bar\\baz"');
	await page.locator('input[type=password]').fill('a:b,c;d');
	await expect.poll(() => scan(page)).toContain('S:\\"foo\\;bar\\\\baz\\";');
	expect(await scan(page)).toContain('P:a\\:b\\,c\\;d;');
});

test('an open network needs no password', async ({page}) => {
	const protocol = page.getByRole('combobox', {name: /security/i}).or(page.getByRole('textbox', {name: /security/i}));
	await protocol.first().selectOption('nopass', {timeout: 3000});
	await page.getByLabel(/network name/i).fill('cafe');
	await expect.poll(() => scan(page)).toBe('WIFI:T:nopass;S:cafe;;');
});

test('the password can be shown and hidden', async ({page}) => {
	const field = page.getByLabel('Network Password', {exact: true});
	await expect(field).toHaveAttribute('type', 'password');
	await page.getByRole('button', {name: /show password/i}).click();
	await expect(field).toHaveAttribute('type', 'text');
	await page.getByRole('button', {name: /hide password/i}).click();
	await expect(field).toHaveAttribute('type', 'password');
});

test('a hidden network is marked as hidden', async ({page}) => {
	await page.getByLabel(/security/i).selectOption('nopass');
	await page.getByLabel(/network name/i).fill('cafe');
	await page.getByRole('checkbox', {name: /hidden network/i}).click();
	await expect.poll(() => scan(page)).toBe('WIFI:T:nopass;S:cafe;H:true;;');
});

test('the code changes color with the theme', async ({page}) => {
	await page.emulateMedia({colorScheme: 'light'});
	await page.reload();
	await page.getByLabel(/security/i).selectOption('nopass');
	await page.getByLabel(/network name/i).fill('cafe');
	const colors = () =>
		code(page).evaluate(svg => [getComputedStyle(svg).backgroundColor, getComputedStyle(svg.firstElementChild!).fill]);
	const [black, white] = ['rgb(0, 0, 0)', 'rgb(255, 255, 255)'];
	await expect.poll(colors).toEqual([white, black]);
	await page.getByRole('button', {name: /dark mode/i}).click();
	await expect.poll(colors).toEqual([black, white]);
});

test('the downloaded code is black on white and scans', async ({page}) => {
	await page.emulateMedia({colorScheme: 'dark'});
	await page.getByLabel(/security/i).selectOption('nopass');
	await page.getByLabel(/network name/i).fill('cafe');
	const downloading = page.waitForEvent('download');
	await page.getByRole('button', {name: /download/i}).click();
	const image = await readFile(await (await downloading).path());
	expect([...PNG.sync.read(image).data.subarray(0, 3)]).toEqual([255, 255, 255]);
	expect(decode(image)).toBe('WIFI:T:nopass;S:cafe;;');
});
