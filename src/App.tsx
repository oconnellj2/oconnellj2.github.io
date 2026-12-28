import {Suspense, useEffect, useRef} from 'react';
import {Route, Routes, useLocation} from 'react-router';

import {PageErrorBoundary} from '@/components/page-error';
import {SiteFooter} from '@/components/site-footer';
import {SiteHeader} from '@/components/site-header';
import Home from '@/pages/home';
import NotFound from '@/pages/not-found';
import {projects} from '@/projects';
import {homePage, notFoundPage} from '@/site-pages';

const App = () => {
	const {pathname, hash, key} = useLocation();
	const mainRef = useRef<HTMLElement>(null);
	const shownKey = useRef(key);

	useEffect(() => {
		document.title = ([homePage, ...projects].find(({path}) => path === pathname) ?? notFoundPage).title;
		if (shownKey.current !== key) {
			shownKey.current = key;
			// A page with sections goes to the one in the address by itself.
			if (hash) return;
			window.scrollTo(0, 0);
			mainRef.current?.focus();
		}
	}, [pathname, hash, key]);

	return (
		<div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-4">
			<button
				type="button"
				onClick={() => mainRef.current?.focus()}
				className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:px-4 focus:py-2"
			>
				Skip to content
			</button>
			<SiteHeader />
			<main ref={mainRef} tabIndex={-1} className="flex-1 py-8 leading-7 outline-none">
				<PageErrorBoundary key={pathname}>
					<Suspense fallback={<output>Loading…</output>}>
						<div className="animate-in space-y-4 duration-500 fade-in slide-in-from-bottom-2">
							<Routes>
								<Route path="/" element={<Home />} />
								{projects.map(({path, Page}) => (
									<Route key={path} path={path} element={<Page />} />
								))}
								<Route path="*" element={<NotFound />} />
							</Routes>
						</div>
					</Suspense>
				</PageErrorBoundary>
			</main>
			<SiteFooter />
		</div>
	);
};

export default App;
