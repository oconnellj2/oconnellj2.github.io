import {Moon, Sun} from 'lucide-react';
import {Link} from 'react-router';

import {GithubIcon, LinkedinIcon} from '@/components/brand-icons';
import {ExternalLink} from '@/components/external-link';
import {IconButton} from '@/components/icon-button';
import {SearchDialog} from '@/components/search-dialog';
import {WithTooltip} from '@/components/with-tooltip';
import {Button} from '@/components/ui/button';
import {useGreeting} from '@/lib/use-greeting';
import {setTheme, useIsDark} from '@/lib/use-theme';

const ThemeToggle = () => {
	const isDark = useIsDark();

	return (
		<IconButton
			variant="ghost"
			onClick={() => setTheme(isDark ? 'light' : 'dark')}
			label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
		>
			{isDark ? <Sun /> : <Moon />}
		</IconButton>
	);
};

export const SiteHeader = () => {
	const {greeting, isTyping} = useGreeting();

	return (
		<header className="flex flex-col items-center justify-between gap-2 py-8 sm:flex-row">
			<Link to="/" className="font-mono text-2xl font-semibold">
				<span className="sr-only">Home</span>
				<span aria-hidden="true" className="whitespace-pre">
					<span className="text-muted-foreground">{'> '}</span>
					<bdi>
						{greeting}
						<span className={isTyping ? undefined : 'animate-blink'}>_</span>
					</bdi>
				</span>
			</Link>
			<div className="flex items-center">
				<SearchDialog />
				<WithTooltip label="LinkedIn">
					<Button asChild variant="ghost" size="icon">
						<ExternalLink href="https://www.linkedin.com/in/jdoconnell2">
							<LinkedinIcon />
							<span className="sr-only">LinkedIn</span>
						</ExternalLink>
					</Button>
				</WithTooltip>
				<WithTooltip label="GitHub">
					<Button asChild variant="ghost" size="icon">
						<ExternalLink href="https://github.com/oconnellj2">
							<GithubIcon />
							<span className="sr-only">GitHub</span>
						</ExternalLink>
					</Button>
				</WithTooltip>
				<ThemeToggle />
			</div>
		</header>
	);
};
