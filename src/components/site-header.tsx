import {useRef, useState} from 'react';
import {ChevronDown, Moon, Pause, Play, Sun} from 'lucide-react';
import {Link} from 'react-router';

import type {Project} from '@/App';
import {GithubIcon, LinkedinIcon} from '@/components/brand-icons';
import {Button} from '@/components/ui/button';
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from '@/components/ui/dropdown-menu';
import {useGreeting} from '@/lib/use-greeting';

const ThemeToggle = () => {
	const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

	const toggle = () => {
		document.documentElement.classList.toggle('dark', !isDark);
		localStorage.setItem('theme', isDark ? 'light' : 'dark');
		setIsDark(!isDark);
	};

	return (
		<Button variant="ghost" size="icon" onClick={toggle} aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
			{isDark ? <Sun /> : <Moon />}
		</Button>
	);
};

export const SiteHeader = ({projects}: {projects: Project[]}) => {
	const {greeting, isPaused, togglePaused} = useGreeting();
	const isNavigating = useRef(false);

	return (
		<header className="flex flex-col items-center justify-between gap-2 py-8 sm:flex-row">
			<Link to="/" className="text-3xl font-bold uppercase">
				<span className="sr-only">Home</span>
				<span aria-hidden="true">
					_<bdi>{greeting}</bdi>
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
								<Link to={path} className="uppercase">
									<Icon />
									{menuLabel}
								</Link>
							</DropdownMenuItem>
						))}
					</DropdownMenuContent>
				</DropdownMenu>
				<Button asChild variant="ghost" size="icon">
					<a href="https://www.linkedin.com/in/jdoconnell2" aria-label="LinkedIn">
						<LinkedinIcon />
					</a>
				</Button>
				<Button asChild variant="ghost" size="icon">
					<a href="https://github.com/oconnellj2" aria-label="GitHub">
						<GithubIcon />
					</a>
				</Button>
				<ThemeToggle />
				<Button
					variant="ghost"
					size="icon"
					onClick={togglePaused}
					aria-label={`${isPaused ? 'Play' : 'Pause'} greeting animation`}
				>
					{isPaused ? <Play /> : <Pause />}
				</Button>
			</div>
		</header>
	);
};
