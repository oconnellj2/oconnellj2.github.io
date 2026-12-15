import {expect, test, type Page} from '@playwright/test';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';

const code = (page: Page) => page.getByRole('main').locator('canvas, svg[role=img]');

const scan = async (page: Page) => {
	const {data, width, height} = PNG.sync.read(await code(page).screenshot());
	return jsQR(new Uint8ClampedArray(data), width, height)?.data;
};

test.beforeEach(async ({page}) => {
	await page.goto('/#/qr-fi');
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
