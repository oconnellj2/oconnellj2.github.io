import {cn} from 'cn';

import type {Verdict} from '@/clutter-worlds';

/** Filled when the surface explains an echo and hollow when it does not, so that color is never the only sign. */
export const EchoSymbol = ({verdict, className}: {verdict: Verdict; className?: string}) => (
	<span
		aria-hidden="true"
		className={cn(
			'inline-block size-2.5 shrink-0 border-2',
			verdict === 'explained' ? 'border-explained bg-explained' : 'border-unexplained',
			className
		)}
	/>
);
