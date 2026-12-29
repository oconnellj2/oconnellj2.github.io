import {expect, test, type Page} from '@playwright/test';
import {geoAlbersUsa} from 'd3-geo';

const zoomLevel = (page: Page) => page.getByRole('status', {name: 'Zoom level'});
const map = (page: Page) => page.getByRole('img', {name: /map of the united states/i});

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

test('scrolling over the map zooms it, and does not run on into the page', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no scroll wheel');
	await page.setViewportSize({width: 1000, height: 500});
	const pageTop = () => page.evaluate(() => scrollY);
	await map(page).hover();
	const before = await pageTop();
	await page.mouse.wheel(0, -300);
	await expect(zoomLevel(page)).not.toHaveText('1×');
	// One long turn of the wheel zooms all the way out, and stops there.
	for (let turn = 0; turn < 8; turn++) await page.mouse.wheel(0, 200);
	await expect(zoomLevel(page)).toHaveText('1×');
	expect(await pageTop()).toBe(before);

	// A new turn moves the page on, because the map cannot zoom out further.
	await page.waitForTimeout(400);
	await page.mouse.wheel(0, 60);
	await expect.poll(pageTop).toBeGreaterThan(before);
	await expect(zoomLevel(page)).toHaveText('1×');
});

test('scrolling up the page does not get caught on the map', async ({page, isMobile}) => {
	test.skip(isMobile, 'Phones have no scroll wheel');
	await page.setViewportSize({width: 1000, height: 500});
	await expect(map(page)).toBeVisible();
	await page.evaluate(() => scrollTo({top: document.body.scrollHeight, behavior: 'instant'}));
	const isOverMap = () => page.evaluate(() => document.elementFromPoint(500, 60)?.tagName === 'CANVAS');
	await page.mouse.move(5, 60);
	// The first turn is beside the map, and the hand moves over it without a pause.
	await page.mouse.wheel(0, -20);
	await page.mouse.move(500, 60);
	expect(await isOverMap()).toBe(true);
	for (let turn = 0; turn < 10; turn++) await page.mouse.wheel(0, -100);
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
	await expect(zoomLevel(page)).toHaveText('1×');
});

test('the buttons on the map leave Alaska and Hawaii free', async ({page}) => {
	const frame = (await map(page).boundingBox())!;
	const button = (await page.getByRole('button', {name: 'Zoom in'}).boundingBox())!;
	const countryBottom = frame.y + (frame.width * 610) / 975;
	expect(button.y).toBeGreaterThanOrEqual(countryBottom - 1);
	expect(button.y + button.height).toBeLessThan(frame.y + frame.height);
	expect(button.x - frame.x).toBeLessThan(20);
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
	await map(page).click({position: {x: (x / 975) * box.width, y: (y / 975) * box.width}});
	await expect(page.getByPlaceholder('enter a zip')).toHaveValue('99723');
	await expect(zoomLevel(page)).toHaveText('12×');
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
