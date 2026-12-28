import {useState} from 'react';
import {cn} from 'cn';
import {RefreshCw, ShieldAlert, ShieldCheck} from 'lucide-react';

import {CopyButton} from '@/components/copy-button';
import {ExternalLink} from '@/components/external-link';
import {IconButton} from '@/components/icon-button';
import {PageTitle} from '@/components/page-title';
import {Card, CardContent} from '@/components/ui/card';
import {Checkbox} from '@/components/ui/checkbox';
import {Label} from '@/components/ui/label';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {averageCrackTime} from '@/lib/crack-time';
import {
	characterTypeOf,
	entropyBits,
	generatePassword,
	poolSize,
	strengthOf,
	strongBits,
	type CharacterType,
	type PasswordOptions,
	type Strength
} from '@/lib/password';

const typeColors: Record<CharacterType, string> = {
	lowercase: 'text-foreground',
	uppercase: 'text-capital',
	numbers: 'text-number',
	symbols: 'text-special'
};

const strengthColors: Record<Strength, string> = {
	terrible: 'text-weak',
	weak: 'text-weak',
	good: 'text-good',
	strong: 'text-strong'
};

const optionalTypes: {type: CharacterType; label: string; sample: string}[] = [
	{type: 'uppercase', label: 'Capital letters', sample: 'ABC'},
	{type: 'numbers', label: 'Numbers', sample: '123'},
	{type: 'symbols', label: 'Special characters', sample: '!&*'}
];

// One RTX 4090 in hashcat 6.2.6: NTLM at 288.5 GH/s, and bcrypt at 184 kH/s with 32 iterations.
// OWASP's minimum bcrypt work factor of 10 is 1,024 iterations, which is 32 times slower.
const attacks = [
	{storage: 'Badly (NTLM)', guessesPerSecond: 288.5e9, rate: '288.5 billion'},
	{storage: 'Well (bcrypt, work factor 10)', guessesPerSecond: 184_000 / 32, rate: '5,750'}
];

const defaultOptions: PasswordOptions = {length: 16, types: ['lowercase', 'uppercase', 'numbers', 'symbols']};

const withPassword = (options: PasswordOptions) => ({options, password: generatePassword(options)});

const PassGen = () => {
	const [{options, password}, setState] = useState(() => withPassword(defaultOptions));
	const [replacements, setReplacements] = useState(0);
	const {length, types} = options;
	const bits = entropyBits(options);
	const strength = strengthOf(bits);
	const isStrong = bits >= strongBits;

	return (
		<>
			<PageTitle>Password Generator</PageTitle>
			<p>Made in your browser with a cryptographically secure random number generator. Never sent anywhere.</p>
			<Card className="my-8">
				<CardContent className="space-y-6">
					<div className="flex items-center justify-between gap-4">
						<div className="space-y-2">
							<code className="bg-transparent p-0 text-xl font-medium break-all">
								{[...password].map((character, index) => (
									// oxlint-disable-next-line react/no-array-index-key -- characters repeat and have no identity
									<span key={index} className={typeColors[characterTypeOf(character)]}>
										{character}
									</span>
								))}
							</code>
							<output className={cn('flex items-center gap-1.5 text-sm', strengthColors[strength])}>
								{isStrong ? (
									<ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
								) : (
									<ShieldAlert aria-hidden="true" className="size-4 shrink-0" />
								)}
								<span>
									<span className="sr-only">Strength: </span>
									<span className="inline-block capitalize">{strength}</span>
									{!isStrong && '. Longer is stronger.'}
								</span>
							</output>
						</div>
						<div className="flex gap-2">
							<CopyButton label="Copy password" text={password} />
							<IconButton
								label="New password"
								onClick={() => {
									setState(withPassword(options));
									setReplacements(replacements + 1);
								}}
							>
								<RefreshCw />
							</IconButton>
							{/* A new element each time, because a screen reader skips a message that stays the same. */}
							<output className="sr-only">
								{replacements > 0 && <span key={replacements}>New password ready</span>}
							</output>
						</div>
					</div>
					<div className="space-y-2">
						<div className="flex justify-between">
							<Label htmlFor="length">Length</Label>
							<span>{length} characters</span>
						</div>
						<input
							id="length"
							type="range"
							min={8}
							max={32}
							value={length}
							aria-valuetext={`${length} characters`}
							onChange={event => setState(withPassword({...options, length: event.target.valueAsNumber}))}
							className="h-6 w-full accent-foreground"
						/>
					</div>
					<fieldset className="flex flex-wrap justify-center gap-6">
						<legend className="sr-only">Character types to include</legend>
						{optionalTypes.map(({type, label, sample}) => (
							<Label key={type} className="min-h-6 pointer-coarse:min-h-11">
								<Checkbox
									checked={types.includes(type)}
									onCheckedChange={checked =>
										setState(
											withPassword({
												...options,
												types: checked ? [...types, type] : types.filter(selected => selected !== type)
											})
										)
									}
								/>
								{label} <span className={typeColors[type]}>{sample}</span>
							</Label>
						))}
					</fieldset>
				</CardContent>
			</Card>

			<h2>How strong is it?</h2>
			<p>
				This password has <strong>{bits.toFixed(1)} bits of entropy</strong>, which makes it <strong>{strength}</strong>
				. Strong starts at {strongBits} bits. If a site leaks its password database, this is how long one high-end
				graphics card would need to guess it, on average:
			</p>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead className="whitespace-normal">How the site stored it</TableHead>
						<TableHead className="whitespace-normal">Guesses per second</TableHead>
						<TableHead className="whitespace-normal">Time to crack</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{attacks.map(({storage, guessesPerSecond, rate}) => (
						<TableRow key={storage}>
							<TableCell className="whitespace-normal">{storage}</TableCell>
							<TableCell className="whitespace-normal">{rate}</TableCell>
							<TableCell className="font-semibold whitespace-normal">
								{averageCrackTime(bits, guessesPerSecond)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
			<p className="text-sm text-muted-foreground">
				Rates come from a{' '}
				<ExternalLink href="https://gist.github.com/Chick3nman/32e662a5bb63bc4f51b847bb422222fd">
					published RTX 4090 benchmark
				</ExternalLink>
				. The bcrypt rate is scaled to the{' '}
				<ExternalLink href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
					minimum OWASP recommends
				</ExternalLink>
				. Attackers with more cards divide the time accordingly.
			</p>

			<h2>The math</h2>
			<p>
				Entropy <var>E</var> depends on the length <var>L</var> and the number of possible characters <var>N</var>:
			</p>
			<math display="block">
				<mi>E</mi>
				<mo>=</mo>
				<mi>L</mi>
				<mo>⋅</mo>
				<msub>
					<mi>log</mi>
					<mn>2</mn>
				</msub>
				<mo>(</mo>
				<mi>N</mi>
				<mo>)</mo>
			</math>
			<p>For the password above, that is:</p>
			<math display="block">
				<mn>{length}</mn>
				<mo>⋅</mo>
				<msub>
					<mi>log</mi>
					<mn>2</mn>
				</msub>
				<mo>(</mo>
				<mn>{poolSize(types)}</mn>
				<mo>)</mo>
				<mo>=</mo>
				<mn>{bits.toFixed(1)}</mn>
				<mi className="ml-1">bits</mi>
			</math>
			<p>
				An attacker finds it halfway through the combinations on average, so at <var>A</var> guesses per second the time{' '}
				<var>T</var> is:
			</p>
			<math display="block">
				<mi>T</mi>
				<mo>=</mo>
				<mfrac>
					<msup>
						<mn>2</mn>
						<mrow>
							<mi>E</mi>
							<mo>−</mo>
							<mn>1</mn>
						</mrow>
					</msup>
					<mi>A</mi>
				</mfrac>
			</math>
			<p>
				Each extra bit doubles the time. This only holds for random passwords. Names, words and patterns fall to
				dictionary attacks long before the math runs out.
			</p>

			<h2>What to do with it</h2>
			<ul>
				<li>
					<strong>Go long.</strong> NIST{' '}
					<ExternalLink href="https://pages.nist.gov/800-63-4/sp800-63b.html">
						requires at least 15 characters
					</ExternalLink>{' '}
					when a password is the only protection, and tells sites not to demand special characters.
				</li>
				<li>
					<strong>Never reuse it.</strong> A leak at one site should not open another. Let a password manager remember
					them.
				</li>
				<li>
					<strong>Add a second factor.</strong> Use a passkey or an authenticator app wherever a site offers one.
				</li>
			</ul>
		</>
	);
};

export default PassGen;
