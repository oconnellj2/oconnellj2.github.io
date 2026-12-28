import {expect, test, type Page} from '@playwright/test';

const password = (page: Page) => page.getByRole('main').locator('code').first();

test.beforeEach(async ({page}) => {
	await page.goto('/pass-gen');
	await expect(password(page)).not.toBeEmpty();
});

test('the length slider sets the password length', async ({page}) => {
	const slider = page.getByRole('slider');
	await slider.press('Home');
	await expect(password(page)).toHaveText(/^.{8}$/);
	await slider.press('ArrowRight');
	await expect(password(page)).toHaveText(/^.{9}$/);
	await expect(page.getByText('9 characters', {exact: true})).toBeVisible();
});

test('every selected character type is always included', async ({page}) => {
	const slider = page.getByRole('slider');
	await slider.press('Home');
	for (let i = 0; i < 20; i++) {
		await slider.press('ArrowRight');
		await slider.press('ArrowLeft');
		const value = (await password(page).textContent())!;
		for (const type of [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/]) expect(value).toMatch(type);
	}
});

test('unchecked character types are left out', async ({page}) => {
	for (const name of [/capital/i, /numbers/i, /special/i]) await page.getByRole('checkbox', {name}).click();
	await page.getByRole('slider').press('End');
	await expect(password(page)).toHaveText(/^[a-z]+$/);
});

test('the strength reflects length and character types', async ({page}) => {
	await page.getByRole('slider').press('Home');
	await expect(page.getByRole('main')).toContainText(/Weak… do better\s*51\.7 bits of entropy/);
	const box = page.getByRole('status').filter({hasText: 'Strength:'});
	await expect(box).toHaveText(/^Strength: weak$/i);
	for (let length = 8; length < 15; length++) await page.getByRole('slider').press('ArrowRight');
	await expect(box).toHaveText(/good/i);
	await page.getByRole('slider').press('ArrowRight');
	await expect(box).toHaveText(/^Strength: strong$/i);
	await expect(page.getByText('16 × 6.46 = 103.4 bits')).toBeVisible();
	await page.getByRole('slider').press('End');
	await expect(page.getByRole('main')).toContainText(/Strong\. Respect\.\s*206\.7 bits of entropy/);
});

test('passwords do not depend on Math.random', async ({page}) => {
	await page.addInitScript(() => {
		Math.random = () => 0;
	});
	const seen = new Set<string>();
	for (let i = 0; i < 3; i++) {
		await page.reload();
		await expect(password(page)).not.toBeEmpty();
		seen.add((await password(page).textContent())!);
	}
	expect(seen.size).toBe(3);
});

test('a new password can be generated and copied', async ({page, context, browserName}) => {
	if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	const first = (await password(page).textContent())!;
	await page.getByRole('button', {name: /new password/i}).click();
	await expect(password(page)).not.toHaveText(first);
	await page.getByRole('button', {name: /copy password/i}).click();
	await expect(page.getByText('Copied', {exact: true})).toBeAttached();
	// Only Chromium lets a test read the clipboard.
	if (browserName !== 'chromium') return;
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await password(page).textContent());
});

test('the time to crack matches the formula on the page', async ({page}) => {
	// 8 characters from 88 is 51.7 bits: 2^50.7 guesses at 288.5 billion and at 5,750 per second.
	await page.getByRole('slider').press('Home');
	await expect(page.getByRole('definition').filter({hasText: '1.7 hours'}).locator('..')).toContainText('NTLM');
	await expect(page.getByRole('definition').filter({hasText: '9.9 thousand years'}).locator('..')).toContainText(
		'bcrypt'
	);
});

test('each character type has its own color', async ({page}) => {
	const colors = await password(page)
		.locator('span')
		.evaluateAll(characters =>
			characters.map(character => [character.textContent!, getComputedStyle(character).color] as const)
		);
	const colorsOf = (type: RegExp) => new Set(colors.filter(([text]) => type.test(text)).map(([, color]) => color));
	const byType = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].map(colorsOf);
	expect(byType.map(({size}) => size)).toEqual([1, 1, 1, 1]);
	expect(new Set(byType.flatMap(found => [...found])).size).toBe(4);
});

test('a screen reader hears about a new password and a change of strength', async ({page}) => {
	const status = page.getByRole('status');
	await expect(status.filter({hasText: 'Strength: strong'})).toHaveCount(1);
	const message = status.filter({hasText: 'New password ready'});
	await expect(message).toHaveCount(0);
	const button = page.getByRole('button', {name: 'New password'});
	await button.click();
	const first = await message.locator('span').elementHandle();
	await button.click();
	// The same words are only read again if they are a new element.
	await expect.poll(() => first!.evaluate(element => element.isConnected)).toBe(false);
	await expect(message).toHaveCount(1);

	await page.getByRole('slider').press('Home');
	await expect(status.filter({hasText: 'Strength: weak'})).toHaveCount(1);
	await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', '8 characters');
});
