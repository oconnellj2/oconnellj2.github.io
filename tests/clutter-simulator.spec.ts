import {expect, test, type Locator, type Page} from '@playwright/test';
import {PNG} from 'pngjs';

const worldFigure = (page: Page, world: string) =>
	page
		.getByRole('navigation', {name: `${world}, steps`})
		.locator('..')
		.getByRole('img');
const compareFigure = (page: Page) => page.getByRole('slider', {name: 'Layers'}).locator('../../..').getByRole('img');

/** Names the layer that a part of a figure shows, by its colors. Recordings are gray, and simulations only have orange. */
const layerOf = ({data, width, height}: PNG, from: number, to: number) => {
	let orange = 0;
	let gray = 0;
	let pixels = 0;
	for (let index = 0; index < width * height; index++) {
		const column = (index % width) / width;
		if (column < from || column >= to) continue;
		const [red, , blue] = data.subarray(index * 4);
		if (red - blue > 40) orange++;
		else if (red > 60) gray++;
		pixels++;
	}
	if (orange / pixels < 0.004) return 'recorded';
	return gray / pixels > 0.1 ? 'combined' : 'simulated';
};
const layerShown = async (figure: Locator) => layerOf(PNG.sync.read(await figure.screenshot()), 0, 1);

/** Scrolls until a heading is where it is read, below or beside the figure, or partway to the next one. */
const scrollToStep = (page: Page, title: string, extra = 0) =>
	page.getByRole('heading', {name: title}).evaluate((heading, rest) => {
		const isBeside = heading.getBoundingClientRect().left > innerWidth / 2;
		const line = innerHeight * (isBeside ? 0.45 : 0.78);
		scrollTo({top: scrollY + heading.getBoundingClientRect().top - line + rest, behavior: 'instant'});
	}, extra);

/** Waits until a figure has caught up with the scrolling. */
const figureSettles = (page: Page, world: string) =>
	worldFigure(page, world).evaluate(async figure => {
		// Empty until the page has placed the figure for the first time.
		const step = () => figure.closest<HTMLElement>('[style*="--step"]')?.style.getPropertyValue('--step') ?? '';
		let last = '';
		let still = 0;
		while (still < 5) {
			await new Promise(requestAnimationFrame);
			still = step() && step() === last ? still + 1 : 0;
			last = step();
		}
	});

/** The page slides in, and a press in that time can miss its target. */
const entranceEnds = (page: Page) =>
	expect.poll(() => page.evaluate(() => document.querySelector('main > div')!.getAnimations().length)).toBe(0);

test.beforeEach(async ({page}) => {
	await page.goto('/clutter-simulator');
	await expect(page.getByRole('heading', {level: 1})).toBeVisible();
});

test('scrolling through the steps of Mars shows the recording, the simulation and the two combined', async ({page}) => {
	for (const [title, layer] of [
		['What the radar recorded', 'recorded'],
		['What the surface alone returns', 'simulated'],
		['The two together', 'combined'],
		['What the radar recorded', 'recorded']
	]) {
		await scrollToStep(page, title);
		await expect(page.getByRole('heading', {name: title})).toBeInViewport();
		await expect.poll(() => layerShown(worldFigure(page, 'Mars'))).toBe(layer);
	}
});

test('the rail along the figure leads to its steps', async ({page}) => {
	const rail = page.getByRole('navigation', {name: 'Mars, steps'});
	const simulated = rail.getByRole('button', {name: 'Simulation'});
	// WebKit drops a smooth scroll that starts while the page still slides in, sooner than anyone could get here.
	await entranceEnds(page);
	await simulated.press('Enter');
	await expect(page.getByRole('heading', {name: 'What the surface alone returns'})).toBeInViewport();
	await expect(simulated).toHaveAttribute('aria-current', 'step');
	await expect(rail.locator('[aria-current]')).toHaveCount(1);
	await expect.poll(() => layerShown(worldFigure(page, 'Mars'))).toBe('simulated');
	await expect(simulated).toBeFocused();

	for (const button of await rail.getByRole('button').all()) {
		const {width, height} = (await button.boundingBox())!;
		expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
	}
});

for (const [reducedMotion, behavior] of [
	['no-preference', 'one layer wipes over the other'],
	['reduce', 'the layers switch at once for visitors who prefer reduced motion']
] as const) {
	test(`between two steps ${behavior}`, async ({page}) => {
		// The page follows the setting without a reload.
		await page.emulateMedia({reducedMotion});
		await scrollToStep(page, 'What the radar recorded');
		await expect.poll(() => layerShown(worldFigure(page, 'Mars'))).toBe('recorded');
		await page.waitForLoadState('networkidle');

		const wayToNext = await page.evaluate(() => {
			const tops = ['What the radar recorded', 'What the surface alone returns'].map(
				title =>
					[...document.querySelectorAll('h3')]
						.find(({textContent}) => textContent.includes(title))!
						.getBoundingClientRect().top
			);
			return tops[1] - tops[0];
		});
		const sides = new Set<string>();
		for (const share of [0, 0.3, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 1]) {
			await scrollToStep(page, 'What the radar recorded', wayToNext * share);
			await figureSettles(page, 'Mars');
			const image = PNG.sync.read(await worldFigure(page, 'Mars').screenshot());
			sides.add(`${layerOf(image, 0, 0.25)} | ${layerOf(image, 0.75, 1)}`);
		}
		const whole = ['recorded | recorded', 'simulated | simulated'];
		if (reducedMotion === 'reduce') {
			expect([...sides]).toEqual(whole);
			return;
		}
		// A side that the edge is crossing has gray and orange, just like the combined layer.
		const settled = [...sides].filter(side => !side.includes('combined'));
		expect(settled).toEqual([whole[0], 'simulated | recorded', whole[1]]);
	});
}

test('every radar image has loaded by the time its figure is on screen', async ({page}) => {
	for (const world of ['Mars', 'Lunar', 'Earth']) {
		const figure = worldFigure(page, world);
		await figure.scrollIntoViewIfNeeded();
		await expect
			.poll(() =>
				figure.locator('img').evaluateAll((images: HTMLImageElement[]) => images.map(image => image.naturalWidth > 0))
			)
			.toEqual([true, true, true]);
	}
});

test('the layers can be compared with a keyboard alone', async ({page}) => {
	const slider = page.getByRole('slider', {name: 'Layers'});
	await slider.focus();
	await page.keyboard.press('Home');
	await expect(slider).toHaveAttribute('aria-valuetext', 'Radargram only');
	await expect.poll(() => layerShown(compareFigure(page))).toBe('recorded');

	await page.keyboard.press('ArrowRight');
	await expect(slider).toHaveAttribute('aria-valuetext', '1% Simulation on the left, 99% Radargram on the right');

	await page.keyboard.press('End');
	await expect(slider).toHaveAttribute('aria-valuetext', 'Combined only');
	await expect.poll(() => layerShown(compareFigure(page))).toBe('combined');

	await page.getByRole('button', {name: 'Simulation', exact: true}).press('Enter');
	await expect(slider).toHaveAttribute('aria-valuetext', 'Simulation only');
	await expect.poll(() => layerShown(compareFigure(page))).toBe('simulated');
});

test('choosing a world changes the images to compare', async ({page}) => {
	const imagesShown = () =>
		compareFigure(page)
			.locator('img')
			.evaluateAll((images: HTMLImageElement[]) => images.map(image => image.currentSrc));
	await page.getByRole('radio', {name: 'Mars'}).focus();
	await expect.poll(async () => (await imagesShown()).every(Boolean)).toBe(true);
	const mars = await imagesShown();

	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('radio', {name: 'Lunar'})).toBeChecked();
	await expect(compareFigure(page)).toHaveAccessibleName(/tycho/i);
	await expect
		.poll(async () => (await imagesShown()).filter(source => source && !mars.includes(source)))
		.toHaveLength(3);
});

test('the figure to compare shows the whole images', async ({page}) => {
	for (const size of [null, {width: 1600, height: 700}, {width: 390, height: 844}]) {
		if (size) await page.setViewportSize(size);
		await compareFigure(page).scrollIntoViewIfNeeded();
		await expect
			.poll(() =>
				compareFigure(page).evaluate(figure => {
					const image = figure.querySelector('img')!.getBoundingClientRect();
					const frame = figure.getBoundingClientRect();
					const cut = [
						frame.left - image.left,
						frame.top - image.top,
						image.right - frame.right,
						image.bottom - frame.bottom
					];
					return Math.max(...cut) < 1.5 && image.width > frame.width - 1.5;
				})
			)
			.toBe(true);
	}
});

test('typed commands and rolling numbers end up complete', async ({page}) => {
	const terminal = page.locator('pre');
	await terminal.scrollIntoViewIfNeeded();
	const untyped = () =>
		terminal.locator('span:not([aria-hidden])').evaluateAll(parts =>
			parts
				.filter(part => getComputedStyle(part).opacity === '0')
				.map(part => part.textContent)
				.join('')
		);
	await expect.poll(untyped, {timeout: 15_000}).toBe('');
	await expect(terminal).toContainText('make run s_01294501');

	const altitude = page.getByRole('definition').filter({hasText: '318.7'}).last();
	await altitude.scrollIntoViewIfNeeded();
	// Each digit is a strip from 0 to 9, and the number is what its window shows.
	const digitsShown = () =>
		altitude.locator('[aria-hidden] > span').evaluateAll(windows =>
			windows
				.map(shown => {
					const {top, height} = shown.getBoundingClientRect();
					const inWindow = [...shown.querySelectorAll('span > span')].find(
						digit => Math.abs(digit.getBoundingClientRect().top - top) < height / 4
					);
					return (inWindow ?? shown).textContent;
				})
				.join('')
		);
	await expect.poll(digitsShown).toBe('318.7');
});

test('a click on a layer glides there', async ({page}) => {
	const slider = page.getByRole('slider', {name: 'Layers'});
	await slider.scrollIntoViewIfNeeded();
	const places = await slider.evaluate(async input => {
		const shown = () => Number(input.closest<HTMLElement>('[style*="--step"]')!.style.getPropertyValue('--step'));
		const seen = new Set<number>();
		[...document.querySelectorAll('button')].find(({textContent}) => textContent === 'Combined')!.click();
		while (shown() !== 2) {
			await new Promise(requestAnimationFrame);
			seen.add(shown());
		}
		return seen.size;
	});
	expect(places).toBeGreaterThan(3);
	await expect(slider).toHaveValue('2');
});

test('the symbols at the top lead to the worlds', async ({page}) => {
	await page.getByRole('navigation', {name: 'Worlds'}).getByRole('button', {name: 'Lunar'}).click();
	const heading = page.getByRole('heading', {name: 'Tycho Crater'});
	await expect(heading).toBeFocused();
	await expect(heading).toBeInViewport();
});

test('the figure stops below the header, which leaves on a phone on its side', async ({page}) => {
	const edges = async () => {
		const header = (await page.getByRole('banner').boundingBox())!;
		const figure = (await worldFigure(page, 'Mars').boundingBox())!;
		return [Math.round(header.y + header.height), Math.round(figure.y)];
	};
	for (const [width, height, bar] of [
		[1280, 800, 56],
		[390, 844, 56]
	]) {
		await page.setViewportSize({width, height});
		await scrollToStep(page, 'What the surface alone returns');
		await expect.poll(edges).toEqual([bar, bar]);
	}
	await page.setViewportSize({width: 740, height: 360});
	await scrollToStep(page, 'What the surface alone returns');
	await expect(page.getByRole('banner')).not.toBeInViewport();
	await expect.poll(async () => (await edges())[1]).toBe(0);
});

test('the slider shows in the high contrast mode of Windows', async ({page}) => {
	await page.emulateMedia({forcedColors: 'active', colorScheme: 'dark'});
	const slider = page.getByRole('slider', {name: 'Layers'});
	await slider.scrollIntoViewIfNeeded();
	const {data, width, height} = PNG.sync.read(await slider.screenshot());
	const isLight = Array.from({length: width * height}, (_, pixel) => data[pixel * 4] > 200);
	// The knob alone is less than this. The line is as long as the slider.
	const lineLength = Math.max(
		...Array.from({length: height}, (_, y) => isLight.slice(y * width, (y + 1) * width).filter(Boolean).length)
	);
	expect(lineLength).toBeGreaterThan(width * 0.7);
	expect(isLight.filter(Boolean).length).toBeGreaterThan(width + 300);
});

test('a flick past several steps changes the figure gradually', async ({page}) => {
	await scrollToStep(page, 'What the radar recorded');
	await figureSettles(page, 'Mars');
	const largestMove = await worldFigure(page, 'Mars').evaluate(async figure => {
		const stage = figure.closest<HTMLElement>('[style*="--step"]')!;
		const step = () => Number(stage.style.getPropertyValue('--step'));
		scrollBy({top: innerHeight * 1.5, behavior: 'instant'});
		let last = step();
		let largest = 0;
		const start = performance.now();
		while (performance.now() - start < 1500) {
			await new Promise(requestAnimationFrame);
			largest = Math.max(largest, Math.abs(step() - last));
			last = step();
		}
		return last > 1.5 ? largest : Infinity;
	});
	expect(largestMove).toBeLessThan(0.7);
});

test('a click on the rail changes the figure gradually', async ({page}) => {
	const rail = page.getByRole('navigation', {name: 'Mars, steps'});
	await entranceEnds(page);
	await rail.getByRole('button').first().click();
	await expect(rail.getByRole('button').first()).toHaveAttribute('aria-current', 'step');
	const milliseconds = await rail.evaluate(async element => {
		const stage = element.closest<HTMLElement>('[style*="--step"]')!;
		const step = () => Number(stage.style.getPropertyValue('--step'));
		while (step() !== 0) await new Promise(requestAnimationFrame);
		element.querySelectorAll('button')[1].click();
		while (step() < 0.05) await new Promise(requestAnimationFrame);
		const start = performance.now();
		while (step() < 0.95) await new Promise(requestAnimationFrame);
		return performance.now() - start;
	});
	expect(milliseconds).toBeGreaterThan(250);
});

test('a press anywhere on the slider glides there', async ({page}) => {
	const slider = page.getByRole('slider', {name: 'Layers'});
	await entranceEnds(page);
	await slider.scrollIntoViewIfNeeded();
	const {x, y, width, height} = (await slider.boundingBox())!;
	// Keeps every place that is shown, from before the first press.
	const places = await slider.evaluateHandle(input => {
		const stage = input.closest<HTMLElement>('[style*="--step"]')!;
		const seen: number[] = [];
		const look = () => {
			seen.push(Number(stage.style.getPropertyValue('--step')));
			requestAnimationFrame(look);
		};
		look();
		return seen;
	});
	// The knob starts at a quarter of the line. The first press is right next to it, and the others are further away.
	for (const pixels of [x + 22 + (width - 44) / 4 + 26, x + width * 0.9, x + width * 0.3]) {
		await places.evaluate(seen => seen.splice(0, seen.length - 1));
		await page.mouse.move(pixels, y + height / 2);
		await page.mouse.down();
		// A hand is never quite still.
		await page.mouse.move(pixels + 1, y + height / 2);
		await page.mouse.up();
		const picked = Number(await slider.inputValue());
		await expect.poll(() => places.evaluate(seen => seen.at(-1))).toBe(picked);

		const seen = await places.jsonValue();
		const way = Math.abs(picked - seen[0]);
		const largestMove = Math.max(...seen.slice(1).map((value, index) => Math.abs(value - seen[index])));
		expect(way).toBeGreaterThan(0.02);
		expect(largestMove).toBeLessThan(way / 2);
	}
});

test('the cursor ends right after the last letter of every heading', async ({page}) => {
	await entranceEnds(page);
	for (const heading of await page.locator('h1, h2').filter({visible: true}).all()) {
		await heading.scrollIntoViewIfNeeded();
		const cursor = heading.locator('[aria-hidden]');
		await expect(cursor).toHaveCSS('animation-name', 'cursor');
		const {right, up} = await cursor.evaluate(element => {
			const letter = document.createRange();
			letter.selectNodeContents(element.previousSibling!);
			const letterBox = letter.getBoundingClientRect();
			const cursorBox = element.getBoundingClientRect();
			return {right: cursorBox.left - letterBox.right, up: letterBox.bottom - cursorBox.bottom};
		});
		expect(Math.abs(right)).toBeLessThan(4);
		expect(Math.abs(up)).toBeLessThan(4);
	}
});

test('wide windows and phones on their side show the steps beside the figure', async ({page}) => {
	const rail = page.getByRole('navigation', {name: 'Mars, steps'});
	const railIsUpright = async () => {
		const {width, height} = (await rail.boundingBox())!;
		return height > width;
	};
	for (const [width, height, isBeside] of [
		[1280, 800, true],
		[740, 360, true],
		[390, 844, false],
		[1080, 1920, false]
	] as const) {
		await page.setViewportSize({width, height});
		await expect.poll(railIsUpright).toBe(isBeside);
		const railBox = (await rail.boundingBox())!;
		const figureBox = (await worldFigure(page, 'Mars').boundingBox())!;
		const isOverFigure = railBox.x >= figureBox.x && railBox.y < figureBox.y + figureBox.height - 1;
		expect(isOverFigure).toBe(isBeside);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
	}
});
