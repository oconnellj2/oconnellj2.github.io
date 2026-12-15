import {lazy} from 'react';
import {KeyRound, Map, QrCode} from 'lucide-react';

import {projectPages} from '@/site-pages';

export const projects = [
	{...projectPages.qrFi, icon: QrCode, Page: lazy(() => import('@/pages/qr-fi'))},
	{...projectPages.passGen, icon: KeyRound, Page: lazy(() => import('@/pages/pass-gen'))},
	{...projectPages.zipViz, icon: Map, Page: lazy(() => import('@/pages/zip-viz'))}
];
