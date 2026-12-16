import type {ComponentProps} from 'react';

import type {Layer, World} from '@/clutter-worlds';

const files = import.meta.glob<string>('/src/assets/clutter/*.avif', {eager: true, import: 'default'});

/** One layer of a world. The three layers line up pixel for pixel, so they can cover each other. */
export const RadarImage = ({
	world,
	layer,
	alt = '',
	...props
}: ComponentProps<'img'> & {world: World['id']; layer: Layer}) => {
	const file = (width: number) => files[`/src/assets/clutter/${world}-${layer}-${width}.avif`];

	return (
		<img
			src={file(1200)}
			srcSet={`${file(1200)} 1200w, ${file(2400)} 2400w`}
			width={2400}
			height={900}
			alt={alt}
			loading="lazy"
			decoding="async"
			draggable={false}
			{...props}
		/>
	);
};
