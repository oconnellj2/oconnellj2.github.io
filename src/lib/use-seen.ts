import {useEffect, useRef, useState} from 'react';

/** Whether an element has been on screen. Always true for visitors who prefer reduced motion, so nothing waits. */
export const useSeen = <T extends Element>() => {
	const ref = useRef<T>(null);
	const [isSeen, setIsSeen] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

	useEffect(() => {
		if (isSeen) return;
		const observer = new IntersectionObserver(([{isIntersecting}]) => isIntersecting && setIsSeen(true), {
			rootMargin: '0px 0px -10%'
		});
		observer.observe(ref.current!);
		return () => observer.disconnect();
	}, [isSeen]);

	return {ref, isSeen};
};
