import {useEffect, useRef, useState} from 'react';
import {cn} from 'cn';
import {Link} from 'react-router';

import {SearchDialog} from '@/components/search-dialog';
import {useGreeting} from '@/lib/use-greeting';

/** A bar that stays at the top. Only the space above it scrolls away. */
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
			className="sticky -top-6 z-40 mb-6 flex h-20 items-center justify-between gap-4 pt-6 print:static short:static tiny:static"
		>
			<div
				aria-hidden="true"
				className={cn(
					'absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 border-b border-foreground/10 bg-linear-to-b from-background to-background/70 backdrop-blur-lg transition-opacity duration-300 print:hidden forced-colors:bg-[Canvas] forced-colors:bg-none short:hidden tiny:hidden [@media(prefers-reduced-transparency:reduce)]:to-background',
					isAtTop && 'opacity-0'
				)}
			/>
			<Link to="/" className="flex min-h-11 items-center font-mono text-[clamp(1rem,5vw,1.5rem)] font-semibold">
				<span className="sr-only">Home</span>
				<span aria-hidden="true" className="whitespace-pre">
					<span className="text-muted-foreground">{'> '}</span>
					<bdi>
						{greeting}
						<span className={isTyping ? undefined : 'animate-blink'}>_</span>
					</bdi>
				</span>
			</Link>
			<SearchDialog />
		</header>
	);
};
