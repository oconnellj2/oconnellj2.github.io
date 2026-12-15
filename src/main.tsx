import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router';

import App from '@/App';
import '@/index.css';
import {projects} from '@/projects';

// Addresses used to look like /#/qr-fi, and old links should keep working.
const oldPath = location.hash.slice(1);
if (projects.some(({path}) => path === oldPath)) history.replaceState(null, '', oldPath);

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</StrictMode>
);
