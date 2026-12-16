import type {ComponentProps, ReactNode} from 'react';

export type PlanetSymbol = (props: {className?: string}) => ReactNode;

const Symbol = (props: ComponentProps<'svg'>) => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" {...props} />
);

// The astronomical symbols of https://en.wikipedia.org/wiki/Planetary_symbols
export const MarsSymbol: PlanetSymbol = props => (
	<Symbol {...props}>
		<circle cx={10} cy={14} r={6.5} />
		<path d="M14.6 9.4 21 3M15 3h6v6" />
	</Symbol>
);

export const MoonSymbol: PlanetSymbol = props => (
	<Symbol {...props}>
		<path d="M18 5a9 9 0 1 0 0 14 7 7 0 0 1 0-14z" strokeLinejoin="round" />
	</Symbol>
);

export const EarthSymbol: PlanetSymbol = props => (
	<Symbol {...props}>
		<circle cx={12} cy={12} r={9} />
		<path d="M12 3v18M3 12h18" />
	</Symbol>
);
