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

	const shown = text.slice(0, Math.max(typed, 0));

	return (
		// Without the class, Chrome scrolls the page by a line when the letters it uses as an anchor wrap.
		<span ref={ref} className="[overflow-anchor:none]">
			{shown.slice(0, -1)}
			{/* The cursor hangs on the last letter. By itself, Chrome can put it on the line below a heading that wraps. */}
			<span className="relative">
				{shown.slice(-1)}
				{wasTyped && shown && (
					<span
						aria-hidden="true"
						className={`absolute bottom-0 left-full leading-[normal] ${isTyping ? '' : 'animate-cursor'}`}
					>
						_
					</span>
				)}
			</span>
			<span className="opacity-0">{text.slice(shown.length)}</span>
		</span>
	);
};
