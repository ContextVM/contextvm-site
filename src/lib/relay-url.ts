/**
 * Normalize user-entered relay input into a websocket URL.
 *
 * Accepts bare hostnames (`relay.example.com`), host:port and paths, and
 * full `ws://` / `wss://` URLs. Bare input defaults to `wss://`; `http(s)://`
 * is mapped to `ws(s)://`. A lone trailing `/` is dropped so the result
 * matches the style of the default relay list.
 *
 * Returns `null` when the input is not a usable relay URL.
 */
export function normalizeRelayUrl(input: string): string | null {
	let value = input.trim();
	if (!value) return null;

	const scheme = value.match(/^([a-z][a-z0-9+.-]*):\/\//i)?.[1]?.toLowerCase();
	if (!scheme) value = `wss://${value}`;
	else if (scheme === 'https') value = `wss://${value.slice('https://'.length)}`;
	else if (scheme === 'http') value = `ws://${value.slice('http://'.length)}`;
	else if (scheme !== 'ws' && scheme !== 'wss') return null;

	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return null;
	}
	if (!url.hostname || /\s/.test(url.hostname)) return null;

	const href = url.href;
	return url.pathname === '/' && !url.search && !url.hash ? href.slice(0, -1) : href;
}

/** Normalize, drop invalid entries and de-duplicate a list of relay URLs. */
export function normalizeRelayList(relays: readonly unknown[]): string[] {
	const result: string[] = [];
	for (const relay of relays) {
		if (typeof relay !== 'string') continue;
		const url = normalizeRelayUrl(relay);
		if (url && !result.includes(url)) result.push(url);
	}
	return result;
}
