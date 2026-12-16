import {useEffect, useState} from 'react';

import {useSeen} from '@/lib/use-seen';

/** Types a text once it is on screen. All of it is there from the start, so nothing moves and it can always be read aloud. */
export const TypedText = ({
	text,
	keystrokeMs = 45,
	waitFor = 0
}: {
	text: string;
	keystrokeMs?: number;
	/** How many keystrokes to wait, for text that is typed before this. */
	waitFor?: number;
}) => {
	const {ref, isSeen} = useSeen<HTMLSpanElement>();
	const [start] = useState(() => (isSeen ? text.length : -waitFor));
	const [typed, setTyped] = useState(start);
	const isTyping = isSeen && typed < text.length;
	const wasTyped = isSeen && start < text.length;

	useEffect(() => {
		if (!isTyping) return;
		// A space comes with the letter after it, so the cursor never waits on the line above that letter.
		const next = typed + (text[typed] === ' ' ? 2 : 1);
		// Uneven gaps between keys read as a person typing.
		const timer = setTimeout(() => setTyped(next), keystrokeMs * (0.5 + Math.random()));
		return () => clearTimeout(timer);
	}, [isTyping, typed, text, keystrokeMs]);

	const cursor = wasTyped && typed >= 0 && (
		<span aria-hidden="true" className={isTyping ? 'absolute' : 'absolute animate-cursor'}>
			_
		</span>
	);

	return (
		<span ref={ref}>
			{text.slice(0, Math.max(typed, 0))}
			{isTyping && cursor}
			<span className="opacity-0">{text.slice(Math.max(typed, 0))}</span>
			{!isTyping && cursor}
		</span>
	);
};
