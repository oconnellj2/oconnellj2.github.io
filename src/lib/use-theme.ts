import {useSyncExternalStore} from 'react';

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};
const isDarkNow = () => document.documentElement.classList.contains('dark');

/** public/theme.js reads the choice back before the page is drawn. */
export const setTheme = (theme: 'dark' | 'light') => {
	document.documentElement.classList.toggle('dark', theme === 'dark');
	localStorage.setItem('theme', theme);
	listeners.forEach(listener => listener());
};

export const useIsDark = () => useSyncExternalStore(subscribe, isDarkNow);
