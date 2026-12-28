import {expect, test, type Page} from '@playwright/test';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';

// The test scanner cannot read sharp dots on high-resolution screens. Phone cameras can.
test.use({deviceScaleFactor: 1});

const card = (page: Page) => page.getByRole('main').getByRole('img');

const decode = (image: Buffer) => {
	const {data, width, height} = PNG.sync.read(image);
	return jsQR(new Uint8ClampedArray(data), width, height)?.data;
};

const scan = async (page: Page) => decode(await card(page).screenshot());

test.beforeEach(async ({page}) => {
	await page.goto('/qr-fi');
});

test('the card is empty until a network is entered', async ({page}) => {
	await expect(card(page)).toHaveAccessibleName(/empty card/i);
	await expect(page.getByRole('button', {name: 'Print/Save'})).toBeDisabled();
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

test('the code scans in the high contrast mode of Windows', async ({page}) => {
	await page.emulateMedia({forcedColors: 'active', colorScheme: 'dark'});
	await page.getByLabel(/security/i).selectOption('nopass');
	await page.getByLabel(/network name/i).fill('cafe');
	await expect.poll(() => scan(page)).toBe('WIFI:T:nopass;S:cafe;;');
});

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

test('the card follows the theme', async ({page}) => {
	for (const [colorScheme, color] of [
		['light', 255],
		['dark', 10]
	] as const) {
		await page.emulateMedia({colorScheme});
		await page.reload();
		const colorNearTheTop = async () => {
			const {data, width, height} = PNG.sync.read(await card(page).screenshot());
			return data[4 * (width * Math.round(height * 0.08) + Math.round(width / 2))];
		};
		await expect.poll(colorNearTheTop).toBe(color);
	}
});

test('a password too short for WPA gets a note', async ({page}) => {
	const field = page.getByLabel('Network Password', {exact: true});
	await expect(field).toHaveAccessibleDescription('');
	await field.fill('hunter2');
	await expect(field).toHaveAccessibleDescription(/at least 8 characters/);
	await field.fill('hunter22');
	await expect(field).toHaveAccessibleDescription('');
	await field.fill('abcde');
	await page.getByLabel(/security/i).selectOption('WEP');
	await expect(field).toHaveAccessibleDescription('');
});

test('the card hides the password with the field', async ({page}) => {
	await page.getByLabel(/network name/i).fill('cafe');
	await page.getByLabel('Network Password', {exact: true}).fill('hunter22');
	await expect(card(page)).toHaveAccessibleName(/join cafe/);
	await expect(card(page)).not.toContainText('hunter22');
	await page.getByRole('button', {name: /show password/i}).click();
	await expect(card(page)).toContainText('hunter22');
});

test('only the folded stand is printed, and both of its codes scan', async ({page}) => {
	// About the width of a sheet of paper. A phone that is resized later can stay zoomed in.
	await page.setViewportSize({width: 800, height: 1000});
	await page.reload();
	await page.emulateMedia({colorScheme: 'dark'});
	await page.getByLabel(/network name/i).fill('cafe');
	await page.getByLabel('Network Password', {exact: true}).fill('hunter22');
	await page.evaluate(() => {
		window.print = () => document.body.setAttribute('data-printed', '');
	});
	await page.getByRole('button', {name: 'Print/Save'}).click();
	await expect(page.locator('body')).toHaveAttribute('data-printed');

	await page.emulateMedia({media: 'print'});
	await expect(page.getByRole('main')).toBeHidden();
	const codes = page.locator('.print-sheet svg');
	await expect(codes).toHaveCount(2);
	for (const code of await codes.all()) expect(decode(await code.screenshot())).toBe('WIFI:T:WPA;S:cafe;P:hunter22;;');
	await expect(page.locator('.print-sheet').getByText('hunter22')).toHaveCount(2);

	await page.emulateMedia({media: 'screen'});
	await page.getByRole('checkbox', {name: /show the password/i}).click();
	await expect(page.locator('.print-sheet').getByText('hunter22')).toHaveCount(0);
});
