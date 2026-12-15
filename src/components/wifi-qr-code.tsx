import {Download} from 'lucide-react';

import {Button} from '@/components/ui/button';
import {qrShape} from '@/lib/qr-shape';

const downloadSize = 1024;

// Always black on white squares, the easiest version to print and scan.
const download = (text: string) => {
	const {path, size} = qrShape(text, 'squares');
	const canvas = document.createElement('canvas');
	canvas.width = downloadSize;
	canvas.height = downloadSize;
	const context = canvas.getContext('2d')!;
	context.fillStyle = '#fff';
	context.fillRect(0, 0, downloadSize, downloadSize);
	context.scale(downloadSize / size, downloadSize / size);
	context.fillStyle = '#000';
	context.fill(new Path2D(path), 'evenodd');
	canvas.toBlob(blob => {
		if (!blob) return;
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = 'wifi-qr-code.png';
		link.click();
		URL.revokeObjectURL(link.href);
	});
};

export const WifiQrCode = ({text, ssid}: {text: string; ssid: string}) => {
	const shape = qrShape(text, 'dots');

	return (
		<div className="flex flex-col items-center gap-4">
			<svg
				viewBox={`0 0 ${shape.size} ${shape.size}`}
				role="img"
				aria-label={`QR code to join ${ssid}`}
				className="w-full max-w-72 rounded-xl border bg-background fill-foreground"
			>
				<path d={shape.path} fillRule="evenodd" />
			</svg>
			<Button variant="outline" onClick={() => download(text)}>
				<Download />
				Download to print
			</Button>
		</div>
	);
};
