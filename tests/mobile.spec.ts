import {expect, test} from '@playwright/test';

test.skip(({isMobile}) => !isMobile, 'Only phones have touch screens');

for (const path of ['/', '/clutter-simulator', '/pass-gen', '/qr-fi', '/zip-viz']) {
	test(`${path} suits a touch screen`, async ({page}) => {
		await page.goto(path);
		await expect(page.getByRole('heading', {level: 1})).toBeVisible();

		const fitsWidth = () =>
			page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
		expect(await fitsWidth()).toBe(true);

		// Skips inline text links, which WCAG exempts, and the skip link, which is hidden until focused.
		const smallControls = await page
			.locator('[data-slot=button], [data-slot=input], select, label:has([role=checkbox]), nav a')
			.evaluateAll((controls: HTMLElement[]) =>
				controls.filter(control => control.offsetHeight < 44).map(control => control.outerHTML)
			);
		expect(smallControls).toEqual([]);

		// iOS zooms the whole page in when a focused field has text under 16px.
		const smallFields = await page
			.locator('input:not([type=range], [type=radio]), select')
			.evaluateAll(fields =>
				fields.filter(field => parseFloat(getComputedStyle(field).fontSize) < 16).map(field => field.id)
			);
		expect(smallFields).toEqual([]);

		await page.setViewportSize({width: 740, height: 360});
		expect(await fitsWidth()).toBe(true);
	});
}

test('tapping a dot on the map looks up its zip code', async ({page}) => {
	await page.goto('/zip-viz');
	const map = page.getByRole('application', {name: /map of the united states/i});
	await map.tap();
	await expect(page.getByPlaceholder('enter a zip')).toHaveValue(/^[0-9]{5}$/);
});
