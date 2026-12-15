import {expect, test} from '@playwright/test';

test.beforeEach(async ({page}) => {
	await page.goto('/#/zip-viz');
});

test('a full zip code names its location', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.pressSequentially('80202');
	await expect(page.getByText('Denver, CO 80202').first()).toBeVisible();
	await input.fill('');
	await input.pressSequentially('01007');
	await expect(page.getByText('Belchertown, MA 01007').first()).toBeVisible();
});

test('a zip code without a place name says so', async ({page}) => {
	await page.getByPlaceholder('enter a zip').fill('27268');
	await expect(page.getByRole('status')).toHaveText('27268 (no place name on record)');
});

test('a partial zip code counts its matches', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.pressSequentially('010');
	await expect(page.getByRole('status')).toHaveText('62 zip codes match');
	await input.fill('00000');
	await expect(page.getByRole('status')).toHaveText('No zip codes match');
});

test('only digits are accepted', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.pressSequentially('8a0-2');
	await expect(input).toHaveValue('802');
});
