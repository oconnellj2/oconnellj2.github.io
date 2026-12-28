import {useState} from 'react';
import {Eye, EyeOff} from 'lucide-react';

import {CopyButton} from '@/components/copy-button';
import {ExternalLink} from '@/components/external-link';
import {IconButton} from '@/components/icon-button';
import {PageTitle} from '@/components/page-title';
import {Checkbox} from '@/components/ui/checkbox';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {NativeSelect, NativeSelectOption} from '@/components/ui/native-select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {WifiCard} from '@/components/wifi-card';
import {securityProtocols, type WifiNetwork} from '@/lib/wifi';

const exampleText = 'WIFI:T:WPA;S:mynetwork;P:mypass;;';

const fields = [
	{
		name: 'T',
		meaning: (
			<>
				Security. <code>WPA</code> covers WPA, WPA2 and WPA3. Use <code>nopass</code> for an open network, or{' '}
				<code>WEP</code> for a very old router.
			</>
		)
	},
	{name: 'S', meaning: 'Network name.'},
	{name: 'P', meaning: 'Password. Leave it out for an open network.'},
	{
		name: 'H',
		meaning: (
			<>
				Set to <code>true</code> if the network is hidden. Otherwise leave it out.
			</>
		)
	}
];

const QrFi = () => {
	const [network, setNetwork] = useState<WifiNetwork>({security: 'WPA', ssid: '', password: '', isHidden: false});
	const [isPasswordShown, setIsPasswordShown] = useState(false);
	const isTooShort = network.security === 'WPA' && network.password.length > 0 && network.password.length < 8;

	return (
		<>
			<PageTitle>QR-FI</PageTitle>
			<div className="grid items-center gap-8 sm:grid-cols-2">
				<div className="space-y-6">
					<p>
						Print a card that guests scan to join your WiFi. Your details stay in this browser, but anyone who scans the
						code can read the password, so share a guest network if you have one.
					</p>
					<div className="space-y-2 **:data-[slot=native-select-wrapper]:w-full">
						<Label htmlFor="security">Network Security Protocol</Label>
						<NativeSelect
							id="security"
							value={network.security}
							onChange={event => setNetwork({...network, security: event.target.value as WifiNetwork['security']})}
						>
							{Object.entries(securityProtocols).map(([value, label]) => (
								<NativeSelectOption key={value} value={value}>
									{label}
								</NativeSelectOption>
							))}
						</NativeSelect>
					</div>
					<div className="space-y-2">
						<Label htmlFor="ssid">Network Name (SSID)</Label>
						<Input
							id="ssid"
							value={network.ssid}
							onChange={event => setNetwork({...network, ssid: event.target.value})}
							autoComplete="off"
							autoCapitalize="none"
							spellCheck={false}
						/>
					</div>
					{network.security !== 'nopass' && (
						<div className="space-y-2">
							<Label htmlFor="password">Network Password</Label>
							<div className="flex gap-2">
								<Input
									id="password"
									type={isPasswordShown ? 'text' : 'password'}
									value={network.password}
									onChange={event => setNetwork({...network, password: event.target.value})}
									autoComplete="off"
									autoCapitalize="none"
									spellCheck={false}
									aria-describedby={isTooShort ? 'password-note' : undefined}
								/>
								<IconButton
									label={isPasswordShown ? 'Hide password' : 'Show password'}
									onClick={() => setIsPasswordShown(!isPasswordShown)}
								>
									{isPasswordShown ? <EyeOff /> : <Eye />}
								</IconButton>
							</div>
							{isTooShort && (
								<p id="password-note" className="text-sm text-muted-foreground">
									WPA and WPA2 passwords have at least 8 characters.
								</p>
							)}
						</div>
					)}
					<Label className="min-h-6 pointer-coarse:min-h-11">
						<Checkbox
							checked={network.isHidden}
							onCheckedChange={checked => setNetwork({...network, isHidden: checked === true})}
						/>
						Hidden network
					</Label>
				</div>
				<WifiCard network={network} isPasswordShown={isPasswordShown} />
			</div>
			<h2>Make it yourself</h2>
			<p>
				The code is only text, so any QR code generator can make one from a{' '}
				<ExternalLink href="https://github.com/zxing/zxing/wiki/Barcode-Contents#wi-fi-network-config-android-ios-11">
					line like this
				</ExternalLink>
				:
			</p>
			<div className="flex items-center justify-between gap-2 rounded-md bg-muted p-4">
				<code className="p-0 break-all">{exampleText}</code>
				<CopyButton label="Copy example" text={exampleText} />
			</div>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Field</TableHead>
						<TableHead>Meaning</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{fields.map(({name, meaning}) => (
						<TableRow key={name}>
							<TableCell>
								<code>{name}</code>
							</TableCell>
							<TableCell className="whitespace-normal">{meaning}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<p>
				In a name or password, put a backslash before any <code>\</code>, <code>;</code>, <code>,</code>, <code>"</code>{' '}
				or <code>:</code>. For example, <code>cafe;bar</code> becomes <code>cafe\;bar</code>.
			</p>
		</>
	);
};

export default QrFi;
