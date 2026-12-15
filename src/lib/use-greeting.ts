import {useEffect, useState} from 'react';

const greetings = [
	'Welcome',
	'Bienvenu',
	'환영합니다',
	'ようこそ',
	'Ласкаво просимо',
	'Powitać',
	'Willkómmen',
	'ברוך הבא'
].map(greeting => [...greeting]);

const keystrokeMs = 50;
const holdMs = 5000;

export const useGreeting = () => {
	// A frame counts up while a greeting is typed, then keeps counting while it is erased.
	const [{index, frame}, setPosition] = useState({index: 0, frame: greetings[0].length});
	const [isPaused, setIsPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

	const letters = greetings[index];
	const isFullyTyped = frame === letters.length;

	useEffect(() => {
		if (isPaused) return;
		const timer = setTimeout(
			() =>
				setPosition(
					frame < letters.length * 2 ? {index, frame: frame + 1} : {index: (index + 1) % greetings.length, frame: 1}
				),
			isFullyTyped ? holdMs : keystrokeMs
		);
		return () => clearTimeout(timer);
	}, [index, frame, isPaused, isFullyTyped, letters.length]);

	const typedCount = isFullyTyped ? frame : Math.min(frame, letters.length * 2 - frame);

	return {
		greeting: letters.slice(0, typedCount).join(''),
		isPaused,
		togglePaused: () => setIsPaused(!isPaused)
	};
};
