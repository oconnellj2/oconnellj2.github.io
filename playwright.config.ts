import {defineConfig, devices} from '@playwright/test';

const liveURL = process.env.BASE_URL;

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['list']] : 'list',
	use: {...devices['Desktop Chrome'], baseURL: liveURL ?? 'http://localhost:4173', trace: 'on-first-retry'},
	webServer: liveURL
		? undefined
		: {
				command: 'npm run build && npm run preview -- --port 4173 --strictPort',
				url: 'http://localhost:4173',
				reuseExistingServer: false
			}
});
