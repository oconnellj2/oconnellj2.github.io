import type {HTMLAttributes} from 'react';

type MathElement = 'math' | 'mfrac' | 'mi' | 'mn' | 'mo' | 'mrow' | 'msub' | 'msup';
type MathAttributes = HTMLAttributes<MathMLElement> & {display?: 'block' | 'inline'};

// React renders MathML, but @types/react does not declare its elements.
declare module 'react' {
	namespace JSX {
		interface IntrinsicElements extends Record<MathElement, MathAttributes> {}
	}
}
