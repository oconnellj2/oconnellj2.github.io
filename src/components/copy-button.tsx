import {useEffect, useState} from 'react';
import {Copy} from 'lucide-react';

import {Button} from '@/components/ui/button';

export const CopyButton = ({label, text}: {label: string; text: string}) => {
	const [message, setMessage] = useState('');

	useEffect(() => {
		if (!message) return;
		const timer = setTimeout(() => setMessage(''), 2000);
		return () => clearTimeout(timer);
	}, [message]);

	const copy = () =>
		navigator.clipboard.writeText(text).then(
			() => setMessage('Copied'),
			() => setMessage('Copy failed')
		);

	return (
		<span className="flex items-center gap-2">
			<output className="text-sm">{message}</output>
			<Button variant="outline" size="icon" onClick={copy} aria-label={label}>
				<Copy />
			</Button>
		</span>
	);
};
