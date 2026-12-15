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

export const generatePassword = ({length, types}: PasswordOptions): string => {
	const pool = poolFor(types);
	const password = Array.from({length}, () => pool[randomIndex(pool.length)]);
	const hasEveryType = types.every(type => password.some(character => characterSets[type].includes(character)));
	return hasEveryType ? password.join('') : generatePassword({length, types});
};

export const entropyBits = ({length, types}: PasswordOptions) => length * Math.log2(poolFor(types).length);

export const strengthOf = (bits: number) => {
	if (bits >= 80) return 'strong';
	if (bits >= 60) return 'average';
	if (bits >= 40) return 'weak';
	return 'terrible';
};
