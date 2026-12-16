import {lazy} from 'react';
import {KeyRound, Map, QrCode, SatelliteDish} from 'lucide-react';

import {projectPages} from '@/site-pages';

export const projects = [
	{
		...projectPages.clutterSimulator,
		icon: SatelliteDish,
		Page: lazy(() => import('@/pages/clutter-simulator'))
	},
	{...projectPages.qrFi, icon: QrCode, Page: lazy(() => import('@/pages/qr-fi'))},
	{...projectPages.passGen, icon: KeyRound, Page: lazy(() => import('@/pages/pass-gen'))},
	{...projectPages.zipViz, icon: Map, Page: lazy(() => import('@/pages/zip-viz'))}
];
