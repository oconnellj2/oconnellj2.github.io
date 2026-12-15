import {useState} from 'react';
import {RefreshCw} from 'lucide-react';

import {CopyButton} from '@/components/copy-button';
import {Button} from '@/components/ui/button';
import {Checkbox} from '@/components/ui/checkbox';
import {Label} from '@/components/ui/label';
import {
	characterSets,
	entropyBits,
	generatePassword,
	strengthOf,
	type CharacterType,
	type PasswordOptions
} from '@/lib/password';

const optionalTypes: {type: CharacterType; label: string}[] = [
	{type: 'uppercase', label: 'Capital letters ABC'},
	{type: 'numbers', label: 'Numbers 123'},
	{type: 'symbols', label: 'Symbols !&*'}
];

const defaultOptions: PasswordOptions = {length: 16, types: ['lowercase', 'uppercase', 'numbers', 'symbols']};

const withPassword = (options: PasswordOptions) => ({options, password: generatePassword(options)});

const PassGen = () => {
	const [{options, password}, setState] = useState(() => withPassword(defaultOptions));
	const {length, types} = options;
	const bits = entropyBits(options);

	return (
		<>
			<h1>Password Generator</h1>
			<p>Generate strong, unique passwords.</p>
			<div className="space-y-6 py-6">
				<div className="flex items-center justify-between gap-4 rounded-md border p-4">
					<code className="bg-transparent p-0 text-lg break-all">{password}</code>
					<div className="flex gap-2">
						<CopyButton label="Copy password" text={password} />
						<Button
							variant="outline"
							size="icon"
							aria-label="New password"
							onClick={() => setState(withPassword(options))}
						>
							<RefreshCw />
						</Button>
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
						max={64}
						value={length}
						onChange={event => setState(withPassword({...options, length: event.target.valueAsNumber}))}
						className="h-6 w-full accent-foreground"
					/>
				</div>
				<fieldset className="flex flex-wrap justify-center gap-6">
					<legend className="sr-only">Character types to include</legend>
					{optionalTypes.map(({type, label}) => (
						<Label key={type} className="min-h-6">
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
							{label}
						</Label>
					))}
				</fieldset>
			</div>

			<h2>TL;DR</h2>
			<p>
				The generated password above has <strong>{bits} bits of entropy</strong> making it a{' '}
				<strong>{strengthOf(bits)}</strong> password. It was made in your browser with a cryptographically secure random
				number generator, and it is never sent anywhere.
			</p>

			<h2>Password entropy</h2>
			<p>
				Password entropy (denoted as <var>E</var>), is a{' '}
				<a href="https://en.wikipedia.org/wiki/Entropy_(information_theory)">concept from information theory</a> that
				measures the amount of uncertainty or unpredictability in a system. In the context of passwords, it represents
				the number of bits of information required to uniquely identify the password from all possible combinations
				through brute-force attacks. Entropy is mathematically defined as:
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
			<p>Such that:</p>
			<ul>
				<li>
					<var>L</var> represents the length of the password. The longer the password, the higher its entropy, making it
					more secure. Each additional character increases the number of possible combinations exponentially.
				</li>
				<li>
					log<sub>2</sub> is used to convert the size of the character pool into bits. It represents the number of bits
					needed to encode each character uniquely.
				</li>
				<li>
					<var>N</var> represents the total number of unique characters that can be used in the password. This pool can
					include:
					<ul>
						<li>
							Lowercase letters ({characterSets.lowercase.length} characters: <code>a-z</code>)
						</li>
						<li>
							Uppercase letters ({characterSets.uppercase.length} characters: <code>A-Z</code>)
						</li>
						<li>
							Digits ({characterSets.numbers.length} characters: <code>0-9</code>)
						</li>
						<li>
							Special characters ({characterSets.symbols.length} characters, e.g., <code>!</code>, <code>@</code>,{' '}
							<code>#</code>, etc.)
						</li>
					</ul>
				</li>
			</ul>

			<h2>Time to crack</h2>
			<p>
				The bits of entropy of a password directly translate to the time complexity (denoted as <var>T</var>) of a brute
				force algorithm to solve it. The higher the entropy, the more possible combinations there are to try, and thus
				the longer it takes to crack the password using a brute force attack.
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
			<p>Such that:</p>
			<ul>
				<li>
					2
					<sup>
						<var>E</var>−1
					</sup>{' '}
					represents half the number of possible combinations (where <var>E</var> represents the password's entropy),
					since on average a brute force attack will try half of the possible combinations before finding the correct
					password.
				</li>
				<li>
					<var>A</var> represents the rate of attack, which can vary between <code>10 million</code> (10<sup>7</sup>) to{' '}
					<code>100 million</code> (10<sup>8</sup>) for some personal computers and for dedicated GPUs/FPGA-based
					systems <code>100 million</code> (10<sup>8</sup>) to <code>1 billion</code> (10<sup>9</sup>) operations.
				</li>
			</ul>
			<p>
				<strong>Example 1:</strong> Average time to crack a password with <code>52 bits</code> of entropy at{' '}
				<code>100 million</code> attempts per second: 2<sup>51</sup> / 10<sup>8</sup> ≈ 260 days.
			</p>
			<p>
				<strong>Example 2:</strong> Average time to crack a password with <code>80 bits</code> of entropy at{' '}
				<code>100 million</code> attempts per second: 2<sup>79</sup> / 10<sup>8</sup> ≈ 191 million years.
			</p>
			<p>
				Therefore, most users should aim for <code>70-80 bits</code> of entropy. Which typically translates to passwords
				that are <code>12-16</code> characters long using a mix of uppercase, lowercase, numbers, and special
				characters.
			</p>

			<h2>Note</h2>
			<p>
				Entropy and complexity aren't the only password strength factors. Hackers can use dictionary attacks to guess
				your credentials if you use a recognizable word or common phrase in your password.
			</p>
			<p>
				A dictionary attacker automates brute force guesses of every word in a dictionary that might be used within a
				password.
			</p>
			<p>
				Therefore, regardless of your password's entropy, you're still at risk of hacking if you use pet names, sports
				teams, or other common passwords (e.g., never use "<code>password</code>") in your login details.
			</p>
		</>
	);
};

export default PassGen;
