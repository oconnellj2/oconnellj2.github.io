import {useRef, useState} from 'react';
import {ChevronDown, Moon, Sun} from 'lucide-react';
import {Link} from 'react-router';

import {GithubIcon, LinkedinIcon} from '@/components/brand-icons';
import {ExternalLink} from '@/components/external-link';
import {IconButton} from '@/components/icon-button';
import {WithTooltip} from '@/components/with-tooltip';
import {Button} from '@/components/ui/button';
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from '@/components/ui/dropdown-menu';
import {useGreeting} from '@/lib/use-greeting';
import {projects} from '@/projects';

const ThemeToggle = () => {
	const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

	const toggle = () => {
		document.documentElement.classList.toggle('dark', !isDark);
		localStorage.setItem('theme', isDark ? 'light' : 'dark');
		setIsDark(!isDark);
	};

	return (
		<IconButton variant="ghost" onClick={toggle} label={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
			{isDark ? <Sun /> : <Moon />}
		</IconButton>
	);
};

export const SiteHeader = () => {
	const {greeting, isTyping} = useGreeting();
	const isNavigating = useRef(false);

	return (
		<header className="flex flex-col items-center justify-between gap-2 py-8 sm:flex-row">
			<Link to="/" className="font-mono text-2xl font-semibold">
				<span className="sr-only">Home</span>
				<span aria-hidden="true" className="whitespace-pre">
					<span className="text-muted-foreground">~ $ </span>
					<bdi>
						{greeting}
						<span className={isTyping ? undefined : 'animate-blink'}>_</span>
					</bdi>
				</span>
			</Link>
			<div className="flex items-center">
				<DropdownMenu modal={false}>
					<DropdownMenuTrigger asChild>
						<Button variant="ghost" className="group uppercase">
							Projects
							<ChevronDown className="transition-transform group-data-[state=open]:rotate-180" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						onCloseAutoFocus={event => {
							// After navigation the page content takes focus instead of the menu button.
							if (isNavigating.current) event.preventDefault();
							isNavigating.current = false;
						}}
					>
						{projects.map(({path, menuLabel, icon: Icon}) => (
							<DropdownMenuItem key={path} asChild onSelect={() => (isNavigating.current = true)}>
								<Link to={path} className="uppercase pointer-coarse:min-h-11">
									<Icon />
									{menuLabel}
								</Link>
							</DropdownMenuItem>
						))}
					</DropdownMenuContent>
				</DropdownMenu>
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
