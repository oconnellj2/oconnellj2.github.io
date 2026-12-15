import type {ReactElement} from 'react';

import {Tooltip, TooltipContent, TooltipTrigger} from '@/components/ui/tooltip';

/** Shows what an icon-only control does on hover and keyboard focus. */
export const WithTooltip = ({label, children}: {label: string; children: ReactElement}) => (
	<Tooltip>
		<TooltipTrigger asChild>{children}</TooltipTrigger>
		<TooltipContent>{label}</TooltipContent>
	</Tooltip>
);
