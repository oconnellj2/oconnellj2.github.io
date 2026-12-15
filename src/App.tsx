import {Suspense, lazy, useEffect, useRef} from 'react';
import {KeyRound, Map, QrCode} from 'lucide-react';
import {Navigate, Route, Routes, useLocation} from 'react-router';

import {SiteFooter} from '@/components/site-footer';
import {SiteHeader} from '@/components/site-header';
import Home from '@/pages/home';

const projects = [
	{path: '/qr-fi', title: 'QR-FI', menuLabel: 'QR-FI', icon: QrCode, Page: lazy(() => import('@/pages/qr-fi'))},
	{
		path: '/pass-gen',
		title: 'Password Generator',
		menuLabel: 'Pass Gen',
		icon: KeyRound,
		Page: lazy(() => import('@/pages/pass-gen'))
	},
	{path: '/zip-viz', title: 'Zip Viz', menuLabel: 'Zip Viz', icon: Map, Page: lazy(() => import('@/pages/zip-viz'))}
];

export type Project = (typeof projects)[number];

const App = () => {
	const {pathname, key} = useLocation();
	const mainRef = useRef<HTMLElement>(null);
	const shownKey = useRef(key);

	useEffect(() => {
		const project = projects.find(({path}) => path === pathname);
		document.title = project ? `${project.title} | sup` : 'sup';
		if (shownKey.current !== key) {
			shownKey.current = key;
			window.scrollTo(0, 0);
			mainRef.current?.focus();
		}
	}, [pathname, key]);

	return (
		<div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-4">
			<button
				type="button"
				onClick={() => mainRef.current?.focus()}
				className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:px-4 focus:py-2"
			>
				Skip to content
			</button>
			<SiteHeader projects={projects} />
			<main ref={mainRef} tabIndex={-1} className="flex-1 space-y-4 py-8 leading-7 outline-none">
				<Suspense fallback={<output>Loading…</output>}>
					<Routes>
						<Route path="/" element={<Home />} />
						{projects.map(({path, Page}) => (
							<Route key={path} path={path} element={<Page />} />
						))}
						<Route path="*" element={<Navigate to="/" replace />} />
					</Routes>
				</Suspense>
			</main>
			<SiteFooter />
		</div>
	);
};

export default App;
