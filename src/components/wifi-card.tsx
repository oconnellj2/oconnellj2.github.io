import {useState} from 'react';
import {cn} from 'cn';
import {Printer, QrCode} from 'lucide-react';
import {createPortal} from 'react-dom';

import {Button} from '@/components/ui/button';
import {Checkbox} from '@/components/ui/checkbox';
import {Label} from '@/components/ui/label';
import {qrShape} from '@/lib/qr-shape';
import {wifiQrText, type WifiNetwork} from '@/lib/wifi';

const Code = ({text}: {text: string}) => {
	const {path, size} = qrShape(text, 'squares');

	return (
		<svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="size-[38cqw] rounded-[2cqw] bg-white fill-black">
			<path d={path} fillRule="evenodd" />
		</svg>
	);
};

const Line = ({name, value, className = ''}: {name: string; value: string; className?: string}) => (
	<div>
		<p className="text-[2.8cqw] uppercase opacity-70">{name}</p>
		{value ? (
			<p className={`text-[4.4cqw] font-semibold wrap-anywhere ${className}`}>{value}</p>
		) : (
			<span className="my-[1cqw] block h-[3.6cqw] w-4/5 rounded-[1cqw] bg-current opacity-20" />
		)}
	</div>
);

type CardProps = {qrText: string | null; ssid: string; password: string | null; isPaper?: boolean};

/** Follows the theme, and is black on white on paper. The code is always black on white, so that it scans. Every size follows the width of the card. */
const Card = ({qrText, ssid, password, isPaper = false}: CardProps) => (
	<div className="@container forced-color-adjust-none">
		<div
			className={cn(
				'flex aspect-85/54 items-center gap-[4cqw] rounded-[3cqw] border p-[5cqw] leading-tight',
				isPaper ? 'border-neutral-400 bg-white text-black' : 'border-input bg-card text-card-foreground'
			)}
		>
			<div className="min-w-0 flex-1 space-y-[3cqw]">
				<p className="font-mono text-[4cqw] font-semibold">
					<span className="opacity-60">&gt;</span> Join the WiFi_
				</p>
				<Line name="Network" value={ssid} />
				{password !== null && <Line name="Password" value={password} className="font-mono" />}
			</div>
			<div className="flex flex-col items-center gap-[1cqw]">
				{qrText ? (
					<Code text={qrText} />
				) : (
					<div className="flex size-[38cqw] items-center justify-center rounded-[2cqw] border-2 border-dashed border-current opacity-60">
						<QrCode className="size-[14cqw]" strokeWidth={1.5} />
					</div>
				)}
				<p className="text-[2.8cqw] opacity-70">Scan me</p>
			</div>
		</div>
	</div>
);

/** A card that prints twice, to fold into a stand that reads from both sides. */
export const WifiCard = ({network, isPasswordShown}: {network: WifiNetwork; isPasswordShown: boolean}) => {
	const [hasPassword, setHasPassword] = useState(true);
	const {security, ssid, password} = network;
	const isOpen = security === 'nopass';
	const qrText = wifiQrText(network);
	const card = {qrText, ssid, password: hasPassword && !isOpen ? password : null};
	const masked = card.password && !isPasswordShown ? '•'.repeat(Math.min(password.length, 12)) : card.password;

	return (
		<div className="space-y-4">
			<div
				role="img"
				aria-label={qrText ? `Card with a QR code to join ${ssid}` : 'Empty card. Its QR code needs a network.'}
			>
				<Card {...card} password={masked} />
			</div>
			{!isOpen && (
				<Label className="min-h-6 pointer-coarse:min-h-11">
					<Checkbox checked={hasPassword} onCheckedChange={checked => setHasPassword(checked === true)} />
					Show the password, for guests who cannot scan
				</Label>
			)}
			<Button onClick={() => window.print()} disabled={!qrText} className="w-full">
				<Printer />
				Print/Save
			</Button>
			<p className="text-center text-sm text-muted-foreground">
				It prints black on white. Fold along the dashed line to stand it on a table.
			</p>
			{qrText &&
				createPortal(
					<div className="print-sheet mx-auto w-[150mm]">
						<div className="rotate-180">
							<Card {...card} isPaper />
						</div>
						<p className="my-[2mm] border-t border-dashed border-neutral-400 text-center text-[8pt] text-neutral-600">
							Fold here
						</p>
						<Card {...card} isPaper />
					</div>,
					document.body
				)}
		</div>
	);
};
