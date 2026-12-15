export const securityProtocols = {
	WPA: 'WPA, WPA2 or WPA3',
	WEP: 'WEP (outdated)',
	nopass: 'None (open network)'
};

export type WifiNetwork = {
	security: keyof typeof securityProtocols;
	ssid: string;
	password: string;
	isHidden: boolean;
};

const escape = (value: string) => value.replace(/[\\;,":]/g, '\\$&');

export const wifiQrText = ({security, ssid, password, isHidden}: WifiNetwork) => {
	const isOpen = security === 'nopass';
	if (!ssid || (!isOpen && !password)) return null;
	const passwordField = isOpen ? '' : `P:${escape(password)};`;
	const hiddenField = isHidden ? 'H:true;' : '';
	return `WIFI:T:${security};S:${escape(ssid)};${passwordField}${hiddenField};`;
};
