import {useState} from 'react';
import {Eye, EyeOff, QrCode} from 'lucide-react';

import {CopyButton} from '@/components/copy-button';
import {Button} from '@/components/ui/button';
import {Checkbox} from '@/components/ui/checkbox';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {NativeSelect, NativeSelectOption} from '@/components/ui/native-select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {WifiQrCode} from '@/components/wifi-qr-code';
import {securityProtocols, wifiQrText, type WifiNetwork} from '@/lib/wifi';

const exampleText = 'WIFI:T:WPA;S:mynetwork;P:mypass;;';

const parameters = [
	{
		name: 'T',
		example: 'WPA',
		description: (
			<>
				Authentication type; can be <code>WPA</code> (for WPA/WPA2/WPA3), <code>WEP</code>, or omit/<code>nopass</code>{' '}
				for no password.
			</>
		)
	},
	{
		name: 'S',
		example: 'mynetwork',
		description: (
			<>
				Network SSID. Required. Enclose in double quotes if it is an ASCII name, but could be interpreted as hex (i.e.{' '}
				<code>"ABCD"</code>)
			</>
		)
	},
	{
		name: 'P',
		example: 'mypass',
		description: (
			<>
				Password, ignored if T is omitted/<code>nopass</code>. Enclose in double quotes if it is an ASCII name, but
				could be interpreted as hex (i.e. <code>"ABCD"</code>)
			</>
		)
	},
	{
		name: 'H',
		example: 'true',
		description: 'Set only when the network is hidden.'
	}
];

const QrFi = () => {
	const [network, setNetwork] = useState<WifiNetwork>({security: 'WPA', ssid: '', password: '', isHidden: false});
	const [isPasswordShown, setIsPasswordShown] = useState(false);
	const qrText = wifiQrText(network);

	return (
		<>
			<h1>QR-FI</h1>
			<div className="grid items-center gap-8 sm:grid-cols-2">
				<div className="space-y-6">
					<p>
						Create a QR code for users to easily connect to your WiFi network by inputting your network's credentials
						below.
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
								/>
								<Button
									variant="outline"
									size="icon"
									aria-label={isPasswordShown ? 'Hide password' : 'Show password'}
									onClick={() => setIsPasswordShown(!isPasswordShown)}
								>
									{isPasswordShown ? <EyeOff /> : <Eye />}
								</Button>
							</div>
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
				<div className="flex justify-center">
					{qrText ? (
						<WifiQrCode text={qrText} ssid={network.ssid} />
					) : (
						<div className="flex size-[250px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground">
							<QrCode className="size-10" aria-hidden="true" />
							Your code appears here
						</div>
					)}
				</div>
			</div>
			<p>
				Don't trust your browser or this website? Just pipe the following string through your favorite QR code generator
				choice:
			</p>
			<div className="flex items-center justify-between gap-2 rounded-md bg-muted p-4">
				<code className="p-0 break-all">{exampleText}</code>
				<CopyButton label="Copy example" text={exampleText} />
			</div>
			<p>
				Order of fields does not matter. Special characters <code>\</code>, <code>;</code>, <code>,</code>,{' '}
				<code>"</code> and <code>:</code> should be escaped with a backslash (<code>\</code>) as in MECARD encoding. For
				example, if an SSID was literally <code>"foo;bar\baz"</code> (with double quotes part of the SSID name itself)
				then it would be encoded like: <code className="break-all">{'WIFI:S:\\"foo\\;bar\\\\baz\\";;'}</code>
			</p>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Parameter</TableHead>
						<TableHead>Example</TableHead>
						<TableHead>Description</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{parameters.map(({name, example, description}) => (
						<TableRow key={name}>
							<TableCell>{name}</TableCell>
							<TableCell>
								<code>{example}</code>
							</TableCell>
							<TableCell className="whitespace-normal">{description}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</>
	);
};

export default QrFi;
