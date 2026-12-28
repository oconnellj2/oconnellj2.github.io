import {fileURLToPath} from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';

import {homePage, notFoundPage, projectPages, siteUrl, type SitePage} from './src/site-pages.ts';

const contentSecurityPolicy = [
	"default-src 'none'",
	"script-src 'self'",
	"style-src 'self'",
	"font-src 'self'",
	"img-src 'self'",
	"base-uri 'none'",
	"form-action 'none'",
	"require-trusted-types-for 'script'",
	"trusted-types 'none'"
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

const withDetails = (html: string, {path, title, description, preview}: SitePage) =>
	html.replace(
		'<!--page-details-->',
		`<title>${title}</title>
		<meta name="description" content="${description}" />
		<link rel="canonical" href="${siteUrl}${path}" />
		<meta property="og:type" content="website" />
		<meta property="og:url" content="${siteUrl}${path}" />
		<meta property="og:title" content="${title}" />
		<meta property="og:description" content="${description}" />
		<meta property="og:image" content="${siteUrl}${preview.image}" />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
		<meta property="og:image:alt" content="${preview.alt}" />
		<meta name="twitter:card" content="summary_large_image" />`
	);

// GitHub Pages serves /qr-fi from qr-fi.html, so every page gets its own file and link preview.
const pageFiles: Plugin = {
	name: 'page-files',
	transformIndexHtml: (html, {server}) => (server ? withDetails(html, homePage) : html),
	generateBundle: {
		order: 'post',
		handler(_options, bundle) {
			const index = bundle['index.html'];
			if (index?.type !== 'asset') return;
			const html = String(index.source);
			index.source = withDetails(html, homePage);
			this.emitFile({type: 'asset', fileName: '404.html', source: withDetails(html, notFoundPage)});
			for (const page of Object.values(projectPages)) {
				this.emitFile({type: 'asset', fileName: `${page.path.slice(1)}.html`, source: withDetails(html, page)});
			}
		}
	}
};

const searchEngineFiles: Plugin = {
	name: 'search-engine-files',
	generateBundle() {
		const addresses = [homePage, ...Object.values(projectPages)].map(
			({path}) => `<url><loc>${siteUrl}${path}</loc></url>`
		);
		this.emitFile({
			type: 'asset',
			fileName: 'sitemap.xml',
			source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.join('\n')}
</urlset>
`
		});
		this.emitFile({
			type: 'asset',
			fileName: 'robots.txt',
			source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
		});
	}
};

export default defineConfig({
	plugins: [react(), tailwindcss(), contentSecurityPolicyMeta, pageFiles, searchEngineFiles],
	resolve: {alias: {'@': fileURLToPath(new URL('./src', import.meta.url))}},
	// The zip code data is a lazy chunk of about 1.1 MB.
	build: {chunkSizeWarningLimit: 1200}
});
