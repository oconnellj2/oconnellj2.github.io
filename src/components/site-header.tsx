import {useEffect, useRef, useState} from 'react';
import {cn} from 'cn';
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

/** A bar that stays at the top. Its upper part, with the greeting on a narrow screen, scrolls away. */
export const SiteHeader = () => {
	const {greeting, isTyping} = useGreeting();
	const headerRef = useRef<HTMLElement>(null);
	const [isAtTop, setIsAtTop] = useState(true);

	useEffect(() => {
		// The header is only whole while the page is at its top.
		const observer = new IntersectionObserver(([{isIntersecting}]) => setIsAtTop(isIntersecting), {threshold: 1});
		observer.observe(headerRef.current!);
		return () => observer.disconnect();
	}, []);

	return (
		<header
			ref={headerRef}
			className="sticky -top-18 z-40 mb-6 flex flex-col items-center justify-between pt-8 sm:-top-6 sm:flex-row sm:pt-6 print:static short:static tiny:static"
		>
			<div
				aria-hidden="true"
				className={cn(
					'absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 border-b border-foreground/10 bg-background/75 backdrop-blur-lg transition-opacity duration-300 print:hidden forced-colors:bg-[Canvas] short:hidden tiny:hidden [@media(prefers-reduced-transparency:reduce)]:bg-background',
					isAtTop && 'opacity-0'
				)}
			/>
			<Link to="/" className="h-10 font-mono text-2xl font-semibold sm:h-auto">
				<span className="sr-only">Home</span>
				<span aria-hidden="true" className="whitespace-pre">
					<span className="text-muted-foreground">{'> '}</span>
					<bdi>
						{greeting}
						<span className={isTyping ? undefined : 'animate-blink'}>_</span>
					</bdi>
				</span>
			</Link>
			<div className="flex h-14 items-center">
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
