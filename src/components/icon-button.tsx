import type {ComponentProps} from 'react';

import {Button} from '@/components/ui/button';
import {WithTooltip} from '@/components/with-tooltip';

export const IconButton = ({label, ...props}: Omit<ComponentProps<typeof Button>, 'size'> & {label: string}) => (
	<WithTooltip label={label}>
		<Button variant="outline" size="icon" aria-label={label} {...props} />
	</WithTooltip>
);
