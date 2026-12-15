import {Code} from 'lucide-react';

import {ExternalLink} from '@/components/external-link';
import {WithTooltip} from '@/components/with-tooltip';
import {Button} from '@/components/ui/button';

const year = new Date().getFullYear();

export const SiteFooter = () => (
	<footer className="flex items-center justify-between border-t py-6 text-sm text-muted-foreground">
		<p>
			© {year}{' '}
			<a href="mailto:jdo.info@pm.me" className="text-foreground underline underline-offset-4">
				James O'Connell
			</a>
			. All rights reserved.
		</p>
		<WithTooltip label="Source code">
			<Button asChild variant="ghost" size="icon">
				<ExternalLink href="https://github.com/oconnellj2/oconnellj2.github.io">
					<Code />
					<span className="sr-only">Source code</span>
				</ExternalLink>
			</Button>
		</WithTooltip>
	</footer>
);
