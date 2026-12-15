import {useEffect, useState} from 'react';

const greetings = [
	'Welcome',
	'Bienvenue',
	'환영합니다',
	'ようこそ',
	'Ласкаво просимо',
	'Witamy',
	'Willkommen',
	'ברוכים הבאים'
].map(greeting => [...greeting]);

const holdMs = 5000;
const emptyPromptMs = 500;
const eraseMs = 40;
// Uneven gaps between keys read as a person typing.
const keystrokeMs = () => 60 + Math.random() * 90;

export const useGreeting = () => {
	// A frame counts up while a greeting is typed, then keeps counting while it is erased.
	const [{index, frame}, setPosition] = useState({index: 0, frame: greetings[0].length});

	const letters = greetings[index];
	const lastFrame = letters.length * 2;
	const isFullyTyped = frame === letters.length;

	useEffect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const delay = () => {
			if (isFullyTyped) return holdMs;
			if (frame === lastFrame) return emptyPromptMs;
			return frame < letters.length ? keystrokeMs() : eraseMs;
		};
		const timer = setTimeout(
			() =>
				setPosition(frame < lastFrame ? {index, frame: frame + 1} : {index: (index + 1) % greetings.length, frame: 1}),
			delay()
		);
		return () => clearTimeout(timer);
	}, [index, frame, isFullyTyped, lastFrame, letters.length]);

	return {greeting: letters.slice(0, Math.min(frame, lastFrame - frame)).join(''), isTyping: !isFullyTyped};
};
