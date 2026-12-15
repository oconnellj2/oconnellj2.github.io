export const securityProtocols = ['WPA', 'WEP', 'nopass'] as const;

export type WifiNetwork = {security: (typeof securityProtocols)[number]; ssid: string; password: string};

const escape = (value: string) => value.replace(/[\\;,":]/g, '\\$&');

export const wifiQrText = ({security, ssid, password}: WifiNetwork) => {
	if (!ssid) return null;
	if (security === 'nopass') return `WIFI:T:nopass;S:${escape(ssid)};;`;
	return password ? `WIFI:T:${security};S:${escape(ssid)};P:${escape(password)};;` : null;
};
