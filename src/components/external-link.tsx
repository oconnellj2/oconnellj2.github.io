import type {ComponentProps} from 'react';

export const ExternalLink = ({children, ...props}: ComponentProps<'a'>) => (
	<a {...props} target="_blank" rel="noopener noreferrer">
		{children}
		<span className="sr-only"> (opens in a new tab)</span>
	</a>
);
