import {TypedText} from '@/components/typed-text';

export const PageTitle = ({children}: {children: string}) => (
	<h1>
		<TypedText text={children} />
	</h1>
);
