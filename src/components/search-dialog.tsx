import {useCallback, useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';
import {Code, Hash, Home, Mail, Moon, Search, Sun, X, type LucideIcon} from 'lucide-react';
import {useNavigate} from 'react-router';

import {clutterSections} from '@/clutter-sections';
import {GithubIcon, LinkedinIcon} from '@/components/brand-icons';
import {Button} from '@/components/ui/button';
import {setTheme, useIsDark} from '@/lib/use-theme';
import {projects} from '@/projects';
import {githubUrl, linkedinUrl, projectPages, sourceUrl} from '@/site-pages';

type Choice = {
	name: string;
	hint: string;
	icon: LucideIcon | typeof GithubIcon;
	run: () => void;
	/** Other words that find it. */
	aliases?: string;
	/** Only shows for someone who types a part of its name, because there are many. */
	isSection?: boolean;
	/** Said once it has run. The dialog then stays open. */
	result?: string;
};

const openTab = (url: string) => window.open(url, '_blank', 'noopener');

const useChoices = (typed: string): Choice[] => {
	const navigate = useNavigate();
	const isDark = useIsDark();
	const words = typed.trim().toLowerCase();

	const theme = (mode: 'dark' | 'light', icon: LucideIcon): Choice => {
		const isOn = (mode === 'dark') === isDark;
		return {
			name: `/${mode}`,
			hint: isOn ? `Already in ${mode} mode` : `Switch to ${mode} mode`,
			icon,
			run: () => setTheme(mode),
			aliases: `/${mode}-mode${isOn ? '' : ' /toggle /theme'}`,
			result: `${mode === 'dark' ? 'Dark' : 'Light'} mode is on`
		};
	};
	const themes = [theme('light', Sun), theme('dark', Moon)];
	if (!isDark) themes.reverse();

	const choices = [
		{name: 'Home', hint: 'Read it before you send it', icon: Home, run: () => void navigate('/')},
		...projects.map(({path, title, description, icon}) => ({
			name: title,
			hint: description,
			icon,
			run: () => void navigate(path)
		})),
		// The mode that is already on only shows for someone who types its name.
		...(words ? themes : [themes[0]]),
		{
			name: '/linkedin',
			hint: 'James on LinkedIn',
			icon: LinkedinIcon,
			run: () => openTab(linkedinUrl)
		},
		{
			name: '/github',
			hint: 'James on GitHub',
			icon: GithubIcon,
			run: () => openTab(githubUrl)
		},
		{
			name: '/email',
			hint: 'Write to James',
			icon: Mail,
			run: () => window.open('mailto:jdo.info@pm.me', '_self'),
			aliases: '/contact'
		},
		{
			name: '/source',
			hint: 'The code of this site',
			icon: Code,
			run: () => openTab(sourceUrl),
			aliases: '/code'
		},
		...Object.entries(clutterSections).map(([id, title]) => ({
			name: title,
			hint: projectPages.clutterSimulator.title,
			icon: Hash,
			run: () => void navigate(`${projectPages.clutterSimulator.path}#${id}`),
			aliases: id,
			isSection: true
		}))
	];
	return choices.filter(({name, hint, aliases = '', isSection}: Choice) =>
		isSection
			? words && `${name} ${aliases}`.toLowerCase().includes(words)
			: `${name} ${hint} ${aliases}`.toLowerCase().includes(words)
	);
};

const SearchBox = ({canType, onClose}: {canType: boolean; onClose: () => void}) => {
	const [typed, setTyped] = useState('');
	const [active, setActive] = useState(0);
	const [message, setMessage] = useState('');
	const choices = useChoices(typed);
	const inputRef = useRef<HTMLInputElement>(null);
	const id = useId();

	useEffect(() => {
		if (canType) inputRef.current!.focus();
	}, [canType]);

	const run = ({run: act, result}: Choice) => {
		if (!result) onClose();
		act();
		setMessage(result ?? '');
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
					aria-label="Search projects and commands"
					aria-expanded="true"
					aria-controls={`${id}-list`}
					aria-autocomplete="list"
					aria-activedescendant={choices[active] && `${id}-${active}`}
					placeholder="Search, or / for commands"
					value={typed}
					onChange={event => {
						setTyped(event.target.value);
						setActive(0);
						setMessage('');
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
				<div id={`${id}-list`} role="listbox" aria-label="Projects and commands">
					{choices.map((choice, index) => (
						<button
							key={choice.name}
							id={`${id}-${index}`}
							type="button"
							role="option"
							tabIndex={-1}
							aria-selected={index === active}
							onPointerMove={() => setActive(index)}
							onClick={() => run(choice)}
							className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left text-sm aria-selected:bg-foreground/10 pointer-coarse:min-h-11"
						>
							<choice.icon aria-hidden="true" className="size-4 shrink-0" />
							<span className="font-medium whitespace-nowrap">{choice.name}</span>
							<span className="truncate text-xs text-muted-foreground">{choice.hint}</span>
						</button>
					))}
				</div>
				<output className="block px-2 text-sm text-muted-foreground empty:hidden">
					{choices.length > 0 ? message : `Nothing here matches “${typed}”.`}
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
				className="font-normal text-muted-foreground"
			>
				<Search />
				Projects
				<kbd aria-hidden="true" className="ml-3 font-mono text-xs pointer-coarse:hidden">
					{isMac ? '⌘K' : 'Ctrl K'}
				</kbd>
			</Button>
			<dialog
				ref={dialogRef}
				aria-label="Search"
				// The event comes late, when the dialog may be open again.
				onClose={({currentTarget}) => !currentTarget.open && setOpened(null)}
				className="mx-auto mt-[12dvh] max-h-[min(28rem,76dvh)] w-md max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-foreground/15 bg-popover/75 text-popover-foreground shadow-2xl backdrop-blur-xl backdrop-saturate-150 outline-none backdrop:bg-background/35 backdrop:backdrop-blur-sm open:flex open:animate-in open:duration-150 open:fade-in open:slide-in-from-top-2 pointer-coarse:mt-4 pointer-coarse:max-h-[calc(100dvh-2rem)] [@media(prefers-reduced-transparency:reduce)]:bg-popover"
			>
				{opened && <SearchBox canType={opened.canType} onClose={() => dialogRef.current!.close()} />}
			</dialog>
		</>
	);
};
