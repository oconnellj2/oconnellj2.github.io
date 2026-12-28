import {defineConfig, devices} from '@playwright/test';

const liveURL = process.env.BASE_URL;

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['list']] : 'list',
	use: {baseURL: liveURL ?? 'http://localhost:4173', trace: 'on-first-retry'},
	projects: [
		{
			name: 'chrome',
			// On Linux, smoothed text gets colored edges, which tests that look at colors would count.
			use: {...devices['Desktop Chrome'], launchOptions: {args: ['--disable-lcd-text']}}
		},
		{name: 'firefox', use: devices['Desktop Firefox']},
		{name: 'iphone', use: devices['iPhone 15']},
		{name: 'pixel', use: devices['Pixel 7']}
	],
	webServer: liveURL
		? undefined
		: {
				// The workflow tests the same files that it publishes, so it builds them only once.
				command: `${process.env.CI ? '' : 'npm run build && '}npm run preview -- --port 4173 --strictPort`,
				url: 'http://localhost:4173',
				reuseExistingServer: false
			}
});
