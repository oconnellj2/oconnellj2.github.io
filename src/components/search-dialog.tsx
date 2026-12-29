import {useCallback, useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import {cn} from 'cn';
import {Code, Hash, Home, Mail, Moon, Search, Sun, SunMoon, X, type LucideIcon} from 'lucide-react';
import {useNavigate} from 'react-router';

import {clutterSections} from '@/clutter-sections';
import {GithubIcon, LinkedinIcon} from '@/components/brand-icons';
import {Button} from '@/components/ui/button';
import {setTheme, useIsDark} from '@/lib/use-theme';
import {projects} from '@/projects';
import {githubUrl, linkedinUrl, projectPages, sourceUrl} from '@/site-pages';

const groups = ['Pages', 'Commands', 'Sections'] as const;

type Choice = {
	group: (typeof groups)[number];
	name: string;
	hint: string;
	icon: LucideIcon | typeof GithubIcon;
	run: () => void;
	/** Other words that find it. */
	aliases?: string;
	/** Only shows for someone who types a part of its name. */
	isRare?: boolean;
	/** Shows which mode is on. The dialog stays open to show the change. */
	isTheme?: boolean;
};

const modes = ['light', 'dark'] as const;
const modeIcons = {light: Sun, dark: Moon};

/** Shows which mode is on. The knob slides to the other one. */
const ThemeSwitch = ({isDark}: {isDark: boolean}) => (
	<span className="relative flex rounded-full border border-foreground/30 bg-background p-0.5 forced-color-adjust-none">
		<span className="sr-only">{isDark ? 'Dark' : 'Light'} mode is on</span>
		<span
			aria-hidden="true"
			className={cn(
				'absolute inset-y-0.5 left-0.5 w-8 rounded-full bg-foreground transition-transform duration-300 ease-in-out',
				isDark && 'translate-x-full'
			)}
		/>
		{modes.map(mode => {
			const Icon = modeIcons[mode];
			const isOn = isDark === (mode === 'dark');
			return (
				<span key={mode} aria-hidden="true" className="relative flex h-6 w-8 items-center justify-center">
					<Icon
						className={cn(
							'size-4 transition-[rotate,scale,color] duration-300 ease-in-out',
							isOn ? 'text-background' : 'scale-80 -rotate-45 text-muted-foreground'
						)}
					/>
				</span>
			);
		})}
	</span>
);

const openTab = (url: string) => window.open(url, '_blank', 'noopener');

const useChoices = (typed: string): Choice[] => {
	const navigate = useNavigate();
	const isDark = useIsDark();
	const words = typed.trim().toLowerCase();

	const choices: Choice[] = [
		{group: 'Pages', name: 'Home', hint: 'Read it before you send it', icon: Home, run: () => void navigate('/')},
		...projects.map(({path, title, description, icon}): Choice => ({
			group: 'Pages',
			name: title,
			hint: description,
			icon,
			run: () => void navigate(path)
		})),
		{
			group: 'Commands',
			name: '/theme',
			hint: '',
			icon: SunMoon,
			// Someone who types a mode wants that one, even if it is already on.
			run: () => setTheme(modes.find(mode => words.includes(mode)) ?? (isDark ? 'light' : 'dark')),
			aliases: '/dark /light /dark-mode /light-mode /toggle',
			isTheme: true
		},
		{
			group: 'Commands',
			name: '/linkedin',
			hint: 'James on LinkedIn',
			icon: LinkedinIcon,
			run: () => openTab(linkedinUrl)
		},
		{
			group: 'Commands',
			name: '/github',
			hint: 'James on GitHub',
			icon: GithubIcon,
			run: () => openTab(githubUrl)
		},
		{
			group: 'Commands',
			name: '/email',
			hint: 'Write to James',
			icon: Mail,
			run: () => window.open('mailto:jdo.info@pm.me', '_self'),
			aliases: '/contact'
		},
		{
			group: 'Commands',
			name: '/source',
			hint: 'The code of this site',
			icon: Code,
			run: () => openTab(sourceUrl),
			aliases: '/code'
		},
		...Object.entries(clutterSections).map(([id, title]): Choice => ({
			group: 'Sections',
			name: title,
			hint: projectPages.clutterSimulator.title,
			icon: Hash,
			run: () => void navigate(`${projectPages.clutterSimulator.path}#${id}`),
			aliases: id,
			isRare: true
		}))
	];
	return choices.filter(({name, hint, aliases = '', isRare}) =>
		isRare
			? words && `${name} ${aliases}`.toLowerCase().includes(words)
			: `${name} ${hint} ${aliases}`.toLowerCase().includes(words)
	);
};

const SearchBox = ({canType, onClose}: {canType: boolean; onClose: () => void}) => {
	const [typed, setTyped] = useState('');
	const [active, setActive] = useState(0);
	const isDark = useIsDark();
	const [isThemeRun, setIsThemeRun] = useState(false);
	const choices = useChoices(typed);
	const inputRef = useRef<HTMLInputElement>(null);
	const id = useId();

	useEffect(() => {
		if (canType) inputRef.current!.focus();
	}, [canType]);

	const run = ({run: act, isTheme}: Choice) => {
		if (isTheme) setIsThemeRun(true);
		else onClose();
		act();
	};
	const onKeyDown = (event: KeyboardEvent) => {
		const move = {ArrowDown: 1, ArrowUp: -1}[event.key];
		if (event.key === 'Enter' && choices[active]) {
			event.preventDefault();
			run(choices[active]);
		} else if (move && choices.length > 0) {
			event.preventDefault();
			const next = (active + move + choices.length) % choices.length;
			setActive(next);
			document.getElementById(`${id}-${next}`)?.scrollIntoView({block: 'nearest'});
		}
	};

	return (
		<>
			<div className="flex items-center gap-2 border-b border-foreground/15 pr-1 pl-4">
				<Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
				<input
					ref={inputRef}
					role="combobox"
					aria-label="Search pages and commands"
					aria-expanded="true"
					aria-controls={`${id}-list`}
					aria-autocomplete="list"
					aria-activedescendant={choices[active] && `${id}-${active}`}
					placeholder="Search, or / for commands"
					value={typed}
					onChange={event => {
						setTyped(event.target.value);
						setActive(0);
						setIsThemeRun(false);
					}}
					onKeyDown={onKeyDown}
					autoComplete="off"
					autoCapitalize="none"
					spellCheck={false}
					className="h-12 w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground"
				/>
				<Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
					<X />
				</Button>
			</div>
			<div className="overflow-y-auto overscroll-contain p-2">
				<div id={`${id}-list`} role="listbox" aria-label="Pages and commands">
					{groups
						.filter(group => choices.some(choice => choice.group === group))
						.map(group => (
							<div key={group} role="group" aria-labelledby={`${id}-${group}`}>
								<p id={`${id}-${group}`} className="px-2 pt-2 pb-1 text-xs text-muted-foreground">
									{group}
								</p>
								{choices.map(
									(choice, index) =>
										choice.group === group && (
											<button
												key={choice.name}
												id={`${id}-${index}`}
												type="button"
												role="option"
												tabIndex={-1}
												aria-selected={index === active}
												onPointerMove={() => setActive(index)}
												onClick={() => run(choice)}
												className="flex min-h-10 w-full cursor-pointer scroll-mt-8 items-center gap-3 rounded-lg px-2 py-2 text-left text-sm aria-selected:bg-foreground/10 pointer-coarse:min-h-11"
											>
												<choice.icon aria-hidden="true" className="size-4 shrink-0" />
												<span
													className={cn(
														'flex-1',
														group === 'Commands' && 'flex flex-wrap items-baseline justify-between gap-x-3'
													)}
												>
													<span className={cn('font-medium', group === 'Commands' && 'font-mono')}>{choice.name}</span>{' '}
													<span className={cn('text-xs text-muted-foreground', group !== 'Commands' && 'block')}>
														{choice.hint}
													</span>
												</span>
												{choice.isTheme && <ThemeSwitch isDark={isDark} />}
											</button>
										)
								)}
							</div>
						))}
				</div>
				<output className={cn('block px-2 text-sm text-muted-foreground', choices.length > 0 && 'sr-only')}>
					{choices.length > 0
						? isThemeRun && `${isDark ? 'Dark' : 'Light'} mode is on`
						: `Nothing here matches “${typed}”.`}
				</output>
			</div>
		</>
	);
};

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Leads to every page, and runs a few commands. */
export const SearchDialog = () => {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [opened, setOpened] = useState<{canType: boolean} | null>(null);

	const open = useCallback((canType: boolean) => {
		if (dialogRef.current!.open) return;
		setOpened({canType});
		dialogRef.current!.showModal();
	}, []);

	useEffect(() => {
		const dialog = dialogRef.current!;
		// A shortcut of a single letter, such as "/", would get in the way of speech control.
		const onKeyDown = (event: globalThis.KeyboardEvent) => {
			if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
			event.preventDefault();
			open(true);
		};
		// The dialog has no padding, so only a press outside of it lands on the dialog itself.
		const onClick = (event: MouseEvent) => event.target === dialog && dialog.close();
		addEventListener('keydown', onKeyDown);
		dialog.addEventListener('click', onClick);
		return () => {
			removeEventListener('keydown', onKeyDown);
			dialog.removeEventListener('click', onClick);
		};
	}, [open]);

	return (
		<>
			<Button
				variant="outline"
				aria-haspopup="dialog"
				aria-keyshortcuts="Meta+K Control+K"
				// On a phone, the keyboard would cover the list, so it waits for a tap on the field.
				onClick={() => open(matchMedia('(pointer: fine)').matches)}
				className="min-w-32 justify-start font-normal text-muted-foreground sm:min-w-44"
			>
				<Search />
				Explore
				<kbd aria-hidden="true" className="ml-auto font-mono text-xs pointer-coarse:hidden">
					{isMac ? '⌘K' : 'Ctrl K'}
				</kbd>
			</Button>
			<dialog
				ref={dialogRef}
				aria-label="Explore"
				// The event comes late, when the dialog may be open again.
				onClose={({currentTarget}) => !currentTarget.open && setOpened(null)}
				className="mx-auto mt-[12dvh] max-h-[min(40rem,76dvh)] w-md max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-foreground/15 bg-popover/75 text-popover-foreground shadow-2xl backdrop-blur-xl backdrop-saturate-150 outline-none backdrop:bg-background/35 backdrop:backdrop-blur-sm open:flex open:animate-in open:duration-150 open:fade-in open:slide-in-from-top-2 pointer-coarse:mt-4 pointer-coarse:max-h-[calc(100dvh-2rem)] [@media(prefers-reduced-transparency:reduce)]:bg-popover"
			>
				{opened && <SearchBox canType={opened.canType} onClose={() => dialogRef.current!.close()} />}
			</dialog>
		</>
	);
};
