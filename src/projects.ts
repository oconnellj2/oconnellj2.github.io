import {lazy} from 'react';
import {KeyRound, Map, QrCode} from 'lucide-react';

export const projects = [
	{
		path: '/qr-fi',
		title: 'QR-FI',
		menuLabel: 'QR-FI',
		description: 'Turn your WiFi login into a QR code guests can scan.',
		icon: QrCode,
		Page: lazy(() => import('@/pages/qr-fi'))
	},
	{
		path: '/pass-gen',
		title: 'Password Generator',
		menuLabel: 'Pass Gen',
		description: 'Make a strong password and see how long it would take to crack.',
		icon: KeyRound,
		Page: lazy(() => import('@/pages/pass-gen'))
	},
	{
		path: '/zip-viz',
		title: 'Zip Viz',
		menuLabel: 'Zip Viz',
		description: 'Search and zoom a map of 33,642 US zip codes.',
		icon: Map,
		Page: lazy(() => import('@/pages/zip-viz'))
	}
];
