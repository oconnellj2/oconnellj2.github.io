import {useEffect, useState} from 'react';
import {Copy} from 'lucide-react';

import {IconButton} from '@/components/icon-button';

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
			<IconButton onClick={copy} label={label}>
				<Copy />
			</IconButton>
		</span>
	);
};
