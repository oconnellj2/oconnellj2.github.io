// Higher is faster. At 8, most of the way takes half a second.
const stiffness = 8;

/** A number that goes after a target like a damped spring: it starts and lands softly, also when the target changes on the way. */
export const createFollower = (start: number, onMove: (value: number) => void) => {
	let value = start;
	let target = start;
	let velocity = 0;
	let frame = 0;
	let last = 0;

	const land = () => {
		cancelAnimationFrame(frame);
		frame = 0;
		velocity = 0;
		value = target;
		onMove(value);
	};

	const move = (now: number) => {
		// A page in the background gets no frames, and must not leap when it is back.
		const seconds = Math.min(Math.max(now - last, 0) / 1000, 0.05);
		last = now;
		// The exact path of a critically damped spring, so it is the same at every frame rate.
		const distance = value - target;
		const pull = velocity + stiffness * distance;
		const decay = Math.exp(-stiffness * seconds);
		value = target + (distance + pull * seconds) * decay;
		velocity = (velocity - stiffness * pull * seconds) * decay;
		if (Math.abs(value - target) < 0.001 && Math.abs(velocity) < 0.02) {
			land();
			return;
		}
		onMove(value);
		frame = requestAnimationFrame(move);
	};

	return {
		isMoving: () => frame !== 0,
		follow: (next: number) => {
			target = next;
			if (frame || value === target) return;
			last = performance.now();
			frame = requestAnimationFrame(move);
		},
		jump: (next: number) => {
			target = next;
			land();
		},
		stop: () => {
			cancelAnimationFrame(frame);
			frame = 0;
		}
	};
};
