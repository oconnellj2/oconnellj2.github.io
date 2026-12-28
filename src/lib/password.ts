const characterSets = {
	lowercase: 'abcdefghijklmnopqrstuvwxyz',
	uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
	numbers: '0123456789',
	symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

export type CharacterType = keyof typeof characterSets;

const characterTypes = Object.keys(characterSets) as CharacterType[];

export const characterTypeOf = (character: string) =>
	characterTypes.find(type => characterSets[type].includes(character))!;

export type PasswordOptions = {length: number; types: CharacterType[]};

const randomIndex = (size: number) => {
	// Values past the last full multiple of `size` would favour low indexes, so draw again.
	const limit = Math.floor(2 ** 32 / size) * size;
	const buffer = new Uint32Array(1);
	do crypto.getRandomValues(buffer);
	while (buffer[0] >= limit);
	return buffer[0] % size;
};

const poolFor = (types: CharacterType[]) => types.map(type => characterSets[type]).join('');

export const poolSize = (types: CharacterType[]) => poolFor(types).length;

export const generatePassword = ({length, types}: PasswordOptions): string => {
	const pool = poolFor(types);
	const password = Array.from({length}, () => pool[randomIndex(pool.length)]);
	const hasEveryType = types.every(type => password.some(character => characterSets[type].includes(character)));
	return hasEveryType ? password.join('') : generatePassword({length, types});
};

export const entropyBits = ({length, types}: PasswordOptions) => length * Math.log2(poolSize(types));

/** The shortest length that makes a strong password of these characters. */
export const strongLength = (types: CharacterType[]) => Math.ceil(strongBits / Math.log2(poolSize(types)));

/** From here on, a password is strong. */
export const strongBits = 80;

const strengths = [
	{name: 'terrible', minimumBits: 0},
	{name: 'weak', minimumBits: 40},
	{name: 'average', minimumBits: 60},
	{name: 'strong', minimumBits: strongBits}
];

export const strengthOf = (bits: number) => strengths.findLast(({minimumBits}) => bits >= minimumBits)!.name;
