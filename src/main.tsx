import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router';

import App from '@/App';
import {TooltipProvider} from '@/components/ui/tooltip';
import '@/index.css';
import {projects} from '@/projects';

// Addresses used to look like /#/qr-fi, and old links should keep working.
const oldPath = location.hash.slice(1);
if (projects.some(({path}) => path === oldPath)) history.replaceState(null, '', oldPath);

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<BrowserRouter>
			<TooltipProvider delayDuration={300}>
				<App />
			</TooltipProvider>
		</BrowserRouter>
	</StrictMode>
);
