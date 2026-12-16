import {useSeen} from '@/lib/use-seen';

const digits = [...'0123456789'];

/** A number whose digits roll into place once it is on screen, like a mechanical counter. */
export const Ticker = ({value}: {value: string}) => {
	const {ref, isSeen} = useSeen<HTMLSpanElement>();

	return (
		<span ref={ref} className="whitespace-nowrap">
			<span className="sr-only">{value}</span>
			<span aria-hidden="true" className="inline-flex">
				{[...value].map((character, index) =>
					digits.includes(character) ? (
						// oxlint-disable-next-line react/no-array-index-key -- digits repeat and have no identity
						<span key={index} className="h-lh overflow-clip">
							<span
								className="flex flex-col transition-transform duration-1400 ease-out"
								style={{
									transform: `translateY(-${isSeen ? Number(character) * 10 : 0}%)`,
									transitionDelay: `${index * 90}ms`
								}}
							>
								{digits.map(digit => (
									<span key={digit}>{digit}</span>
								))}
							</span>
						</span>
					) : (
						// oxlint-disable-next-line react/no-array-index-key -- characters repeat and have no identity
						<span key={index} className={character === ':' ? 'animate-blink' : undefined}>
							{character}
						</span>
					)
				)}
			</span>
		</span>
	);
};
