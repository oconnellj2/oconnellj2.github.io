import type {ReactNode} from 'react';
import {Code} from 'lucide-react';

import {GithubIcon, LinkedinIcon} from '@/components/brand-icons';
import {ExternalLink} from '@/components/external-link';
import {IconButton} from '@/components/icon-button';
import {ThemeIcon} from '@/components/theme-icon';
import {WithTooltip} from '@/components/with-tooltip';
import {Button} from '@/components/ui/button';
import {setTheme, useIsDark} from '@/lib/use-theme';
import {githubUrl, linkedinUrl, sourceUrl} from '@/site-pages';

const year = new Date().getFullYear();

const ThemeToggle = () => {
	const isDark = useIsDark();

	return (
		<IconButton
			variant="ghost"
			onClick={() => setTheme(isDark ? 'light' : 'dark')}
			label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
		>
			<ThemeIcon isMoon={!isDark} />
		</IconButton>
	);
};

const IconLink = ({label, href, children}: {label: string; href: string; children: ReactNode}) => (
	<WithTooltip label={label}>
		<Button asChild variant="ghost" size="icon">
			<ExternalLink href={href}>
				{children}
				<span className="sr-only">{label}</span>
			</ExternalLink>
		</Button>
	</WithTooltip>
);

export const SiteFooter = () => (
	<footer className="flex flex-col items-center justify-between gap-2 border-t py-6 text-sm text-muted-foreground sm:flex-row">
		<p>
			© {year}{' '}
			<a href="mailto:jdo.info@pm.me" className="text-foreground underline underline-offset-4">
				James O'Connell
			</a>
			. All rights reserved.
		</p>
		<div className="flex items-center">
			<IconLink label="LinkedIn" href={linkedinUrl}>
				<LinkedinIcon />
			</IconLink>
			<IconLink label="GitHub" href={githubUrl}>
				<GithubIcon />
			</IconLink>
			<IconLink label="Source code" href={sourceUrl}>
				<Code />
			</IconLink>
			<ThemeToggle />
		</div>
	</footer>
);
