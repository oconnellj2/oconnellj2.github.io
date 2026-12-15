import {fileURLToPath} from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';

const contentSecurityPolicy = [
	"default-src 'none'",
	"script-src 'self'",
	"style-src 'self'",
	"font-src 'self'",
	"img-src 'self'",
	"base-uri 'none'",
	"form-action 'none'"
].join('; ');

// GitHub Pages cannot send custom headers. The dev server injects inline styles, so this applies to builds only.
const contentSecurityPolicyMeta: Plugin = {
	name: 'content-security-policy-meta',
	apply: 'build',
	transformIndexHtml: () => [
		{
			tag: 'meta',
			attrs: {'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy},
			injectTo: 'head-prepend'
		}
	]
};

export default defineConfig({
	plugins: [react(), tailwindcss(), contentSecurityPolicyMeta],
	resolve: {alias: {'@': fileURLToPath(new URL('./src', import.meta.url))}},
	// The zip code data is a lazy chunk of about 1.6 MB.
	build: {chunkSizeWarningLimit: 1700}
});
