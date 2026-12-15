import {expect, test, type Page} from '@playwright/test';

const password = (page: Page) => page.getByRole('main').locator('code').first();

test.beforeEach(async ({page}) => {
	await page.goto('/#/pass-gen');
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
	for (const name of [/capital/i, /numbers/i, /symbols/i]) await page.getByRole('checkbox', {name}).click();
	await page.getByRole('slider').press('End');
	await expect(password(page)).toHaveText(/^[a-z]+$/);
});

test('the strength reflects length and character types', async ({page}) => {
	await page.getByRole('slider').press('Home');
	await expect(page.getByRole('main')).toContainText(/51(\.\d+)? ?bits of entropy making it a weak password/);
	await page.getByRole('slider').press('End');
	await expect(page.getByRole('main')).toContainText(/bits of entropy making it a strong password/);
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

test('a new password can be generated and copied', async ({page, context}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	const first = (await password(page).textContent())!;
	await page.getByRole('button', {name: /new password/i}).click();
	await expect(password(page)).not.toHaveText(first);
	await page.getByRole('button', {name: /copy password/i}).click();
	await expect(page.getByText('Copied', {exact: true})).toBeAttached();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await password(page).textContent());
});

test('the 52 bit example matches the formula on the page', async ({page}) => {
	const days = Math.floor(2 ** 51 / 1e8 / 86_400);
	await expect(page.getByRole('main')).toContainText(new RegExp(`${days}\\s*days`));
	await expect(page.getByRole('main')).not.toContainText(/75\s*minutes/);
});
