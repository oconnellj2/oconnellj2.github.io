import {useState} from 'react';
import {cn} from 'cn';
import {CaseSensitive, Dices, RefreshCw, ShieldAlert, ShieldCheck, Timer} from 'lucide-react';

import {CopyButton} from '@/components/copy-button';
import {ExternalLink} from '@/components/external-link';
import {IconButton} from '@/components/icon-button';
import {MethodSteps} from '@/components/method-steps';
import {PageTitle} from '@/components/page-title';
import {Card, CardContent} from '@/components/ui/card';
import {Checkbox} from '@/components/ui/checkbox';
import {Label} from '@/components/ui/label';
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

const ratings: Record<Strength, {color: string; verdict: string}> = {
	terrible: {color: 'text-negative', verdict: 'Terrible… bruhhh'},
	weak: {color: 'text-negative', verdict: 'Weak… do better'},
	good: {color: 'text-caution', verdict: 'Good, but… go longer'},
	strong: {color: 'text-positive', verdict: 'Strong. Respect.'}
};

const optionalTypes: {type: CharacterType; label: string; sample: string}[] = [
	{type: 'uppercase', label: 'Capital letters', sample: 'ABC'},
	{type: 'numbers', label: 'Numbers', sample: '123'},
	{type: 'symbols', label: 'Special characters', sample: '!&*'}
];

// One RTX 4090 in hashcat 6.2.6: NTLM at 288.5 GH/s, and bcrypt at 184 kH/s with 32 iterations.
// OWASP's minimum bcrypt work factor of 10 is 1,024 iterations, which is 32 times slower.
const attacks = [
	{storage: 'If the site stored it badly', method: 'NTLM', guessesPerSecond: 288.5e9, rate: '288.5 billion'},
	{storage: 'If the site stored it well', method: 'bcrypt', guessesPerSecond: 184_000 / 32, rate: '5,750'}
];

const typeNames: Record<CharacterType, string> = {
	lowercase: 'lowercase letters',
	uppercase: 'capital letters',
	numbers: 'numbers',
	symbols: 'special characters'
};

/** The calculation, with the numbers of the password that is shown. */
const mathSteps = ({length, types}: PasswordOptions) => {
	const pool = poolSize(types);
	const bits = entropyBits({length, types});

	return [
		{
			icon: CaseSensitive,
			title: 'Count the characters',
			body: 'Each one is drawn at random, out of all the types that are checked.',
			formula: (
				<math display="block">
					<mi>N</mi>
					<mo>=</mo>
					<mn>{pool}</mn>
				</math>
			),
			numbers: types.map(type => `${poolSize([type])} ${typeNames[type]}`)
		},
		{
			icon: Dices,
			title: 'Work out the entropy',
			body: 'Entropy measures how hard the password is to guess. Every character adds the same number of bits.',
			formula: (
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
			),
			numbers: [`L is the length, ${length}`, `${length} × ${(bits / length).toFixed(2)} = ${bits.toFixed(1)} bits`]
		},
		{
			icon: Timer,
			title: 'Time the attack',
			body: 'An attacker finds it halfway through the combinations on average. Each extra bit doubles the time.',
			formula: (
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
			),
			numbers: [
				'A is the number of guesses per second',
				...attacks.map(({rate, guessesPerSecond}) => `${rate} takes ${averageCrackTime(bits, guessesPerSecond)}`)
			]
		}
	];
};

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
							<output className={cn('flex items-center gap-1.5 text-sm', ratings[strength].color)}>
								{isStrong ? (
									<ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
								) : (
									<ShieldAlert aria-hidden="true" className="size-4 shrink-0" />
								)}
								<span>
									<span className="sr-only">Strength: </span>
									<span className="inline-block capitalize">{strength}</span>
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
			<div className="overflow-hidden rounded-xl border bg-card">
				<div className="space-y-2 p-6">
					<p className={cn('text-2xl font-semibold sm:text-3xl', ratings[strength].color)}>
						{ratings[strength].verdict}
					</p>
					<p>
						<strong>{bits.toFixed(1)} bits of entropy</strong>. Strong starts at {strongBits}. If a site leaks its
						password database, this is how long one high-end graphics card would need to guess it, on average.
					</p>
				</div>
				<dl className="grid gap-px border-t bg-border sm:grid-cols-2">
					{attacks.map(({storage, method, guessesPerSecond, rate}) => (
						<div key={method} className="space-y-1 bg-card p-6">
							<dt className="text-sm text-muted-foreground">{storage}</dt>
							<dd className="text-xl font-semibold">{averageCrackTime(bits, guessesPerSecond)}</dd>
							<dd className="font-mono text-xs leading-5 text-muted-foreground">
								{method}, {rate} guesses per second
							</dd>
						</div>
					))}
				</dl>
			</div>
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
			<MethodSteps steps={mathSteps(options)} />
			<p>
				This only holds for random passwords. Names, words and patterns fall to dictionary attacks long before the math
				runs out.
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
