import {expect, test, type Page} from '@playwright/test';
import {geoAlbersUsa} from 'd3-geo';

const zoomLevel = (page: Page) => page.getByRole('status', {name: 'Zoom level'});
const map = (page: Page) => page.getByRole('application', {name: /map of the united states/i});

test.beforeEach(async ({page}) => {
	await page.goto('/zip-viz');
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
	await expect(page.getByRole('status', {name: 'Search result'})).toHaveText('27268 (no place name on record)');
});

test('a partial zip code counts its matches', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.pressSequentially('010');
	await expect(page.getByRole('status', {name: 'Search result'})).toHaveText('62 zip codes match');
	await input.fill('00000');
	await expect(page.getByRole('status', {name: 'Search result'})).toHaveText('No zip codes match');
});

test('only digits are accepted', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.pressSequentially('8a0-2');
	await expect(input).toHaveValue('802');
});

test('the map zooms with its buttons', async ({page}) => {
	await expect(zoomLevel(page)).toHaveText('1×');
	await page.getByRole('button', {name: 'Zoom in'}).click();
	await expect(zoomLevel(page)).toHaveText('2×');
	await page.getByRole('button', {name: 'Zoom in'}).click();
	await expect(zoomLevel(page)).toHaveText('4×');
	await page.getByRole('button', {name: 'Zoom out'}).click();
	await expect(zoomLevel(page)).toHaveText('2×');
	await page.getByRole('button', {name: 'Reset zoom'}).click();
	await expect(zoomLevel(page)).toHaveText('1×');
});

test('quick clicks on a zoom button all count', async ({page}) => {
	const zoomIn = page.getByRole('button', {name: 'Zoom in'});
	await zoomIn.click();
	await zoomIn.click();
	await zoomIn.click();
	await expect(zoomLevel(page)).toHaveText('8×');
});

test('scrolling moves the page, and scrolling with Ctrl zooms the map', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no scroll wheel');
	await page.setViewportSize({width: 1000, height: 500});
	await map(page).hover();
	const before = await page.evaluate(() => scrollY);
	await page.mouse.wheel(0, 100);
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
	await expect(zoomLevel(page)).toHaveText('1×');
	await map(page).hover();
	await page.keyboard.down('Control');
	await page.mouse.wheel(0, -100);
	await page.keyboard.up('Control');
	await expect(zoomLevel(page)).not.toHaveText('1×');
});

test('a search zooms to its matches and clearing it zooms back out', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.fill('80202');
	await expect(zoomLevel(page)).toHaveText('12×');
	await input.fill('');
	await expect(zoomLevel(page)).toHaveText('1×');
});

test('clicking a dot looks up its zip code', async ({page}) => {
	// Utqiagvik, Alaska has no close neighbors on the map.
	const [x, y] = geoAlbersUsa().scale(1300).translate([487.5, 305])([-156.8, 71.2])!;
	const box = (await map(page).boundingBox())!;
	await map(page).click({position: {x: (x / 975) * box.width, y: (y / 610) * box.height}});
	await expect(page.getByPlaceholder('enter a zip')).toHaveValue('99723');
	await expect(zoomLevel(page)).toHaveText('12×');
});

test('the arrow keys move the zoomed map, and scroll the page before that', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no arrow keys');
	await page.setViewportSize({width: 1000, height: 500});
	const pixels = () => map(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
	await map(page).focus();
	const before = await page.evaluate(() => scrollY);
	await page.keyboard.press('ArrowDown');
	await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);

	await page.emulateMedia({reducedMotion: 'reduce'});
	await page.getByRole('button', {name: 'Zoom in'}).click();
	await expect(zoomLevel(page)).toHaveText('2×');
	await map(page).focus();
	const unmoved = await pixels();
	await page.keyboard.press('ArrowRight');
	await expect.poll(pixels).not.toBe(unmoved);
	await page.keyboard.press('ArrowLeft');
	await expect.poll(pixels).toBe(unmoved);
	await expect(zoomLevel(page)).toHaveText('2×');
});

test('an arrow key does not stop a running zoom', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no arrow keys');
	await page.getByRole('button', {name: 'Zoom in'}).click();
	await map(page).press('ArrowRight');
	await expect(zoomLevel(page)).toHaveText('2×');
});

test('the page can be used while the map is still loading', async ({page}) => {
	const download = Promise.withResolvers<void>();
	await page.route('**/assets/zipcodes-*.js', async route => {
		await download.promise;
		await route.continue();
	});
	await page.reload();
	await expect(page.getByText('Loading the map…')).toBeVisible();
	await page.getByPlaceholder('enter a zip').fill('80202');
	await expect(page.getByRole('status', {name: 'Search result'})).toHaveText('Loading zip codes…');
	download.resolve();
	await expect(page.getByRole('status', {name: 'Search result'})).toHaveText('Denver, CO 80202');
	await expect(zoomLevel(page)).toHaveText('12×');
});

test('using the map leaves no text cursor behind', async ({page}) => {
	const input = page.getByPlaceholder('enter a zip');
	await input.fill('80202');
	await expect(zoomLevel(page)).toHaveText('12×');
	await map(page).click();
	await expect(input).not.toBeFocused();
	expect(await page.evaluate(() => getSelection()?.type)).toBe('None');
});
