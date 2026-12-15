import {lazy} from 'react';
import {KeyRound, Map, QrCode} from 'lucide-react';

import {projectPages} from '@/site-pages';

export const projects = [
	{...projectPages.qrFi, menuLabel: 'QR-FI', icon: QrCode, Page: lazy(() => import('@/pages/qr-fi'))},
	{...projectPages.passGen, menuLabel: 'Pass Gen', icon: KeyRound, Page: lazy(() => import('@/pages/pass-gen'))},
	{...projectPages.zipViz, menuLabel: 'Zip Viz', icon: Map, Page: lazy(() => import('@/pages/zip-viz'))}
];
