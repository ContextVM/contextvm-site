import { describe, expect, test } from 'bun:test';
import { normalizeRelayList, normalizeRelayUrl } from './relay-url';

describe('normalizeRelayUrl', () => {
	test('adds wss:// to bare hostnames', () => {
		expect(normalizeRelayUrl('relay.damus.io')).toBe('wss://relay.damus.io');
		expect(normalizeRelayUrl('  nos.lol/ ')).toBe('wss://nos.lol');
		expect(normalizeRelayUrl('relay.example.com:7777/path')).toBe(
			'wss://relay.example.com:7777/path'
		);
	});

	test('keeps ws and wss URLs', () => {
		expect(normalizeRelayUrl('wss://relay.contextvm.org/')).toBe('wss://relay.contextvm.org');
		expect(normalizeRelayUrl('ws://localhost:10547')).toBe('ws://localhost:10547');
		expect(normalizeRelayUrl('WSS://Relay.Example.com')).toBe('wss://relay.example.com');
	});

	test('maps http(s) to ws(s)', () => {
		expect(normalizeRelayUrl('https://nos.lol')).toBe('wss://nos.lol');
		expect(normalizeRelayUrl('http://localhost:4869')).toBe('ws://localhost:4869');
	});

	test('rejects invalid input', () => {
		expect(normalizeRelayUrl('')).toBeNull();
		expect(normalizeRelayUrl('   ')).toBeNull();
		expect(normalizeRelayUrl('ftp://relay.example.com')).toBeNull();
		expect(normalizeRelayUrl('not a relay')).toBeNull();
	});
});

describe('normalizeRelayList', () => {
	test('normalizes, filters and de-duplicates', () => {
		expect(
			normalizeRelayList(['nos.lol', 'wss://nos.lol/', 42, 'bad relay', 'relay.damus.io'])
		).toEqual(['wss://nos.lol', 'wss://relay.damus.io']);
	});
});
