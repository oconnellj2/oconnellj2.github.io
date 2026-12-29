import {cn} from 'cn';
import {Moon, Sun} from 'lucide-react';

const icon = 'col-start-1 row-start-1 transition-[rotate,scale,opacity] duration-500 ease-out';
const hidden = 'scale-0 opacity-0';

/** A sun that turns away while a moon turns in, and back. */
export const ThemeIcon = ({isMoon}: {isMoon: boolean}) => (
	<span aria-hidden="true" className="grid">
		<Sun className={cn(icon, isMoon && `rotate-90 ${hidden}`)} />
		<Moon className={cn(icon, !isMoon && `-rotate-90 ${hidden}`)} />
	</span>
);
