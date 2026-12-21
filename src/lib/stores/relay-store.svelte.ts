import { browser } from '$app/environment';
import { defaultRelays, devRelay } from '../services/relay-pool';
import { normalizeRelayList } from '../relay-url';

const STORAGE_KEY = 'selected-relays';

function loadSelectedRelays(): string[] {
	if (!browser) return defaultRelays;
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (!stored) return defaultRelays;
		const parsed: unknown = JSON.parse(stored);
		if (!Array.isArray(parsed)) return defaultRelays;
		return normalizeRelayList(parsed);
	} catch {
		return defaultRelays;
	}
}

function saveSelectedRelays(relays: string[]) {
	if (!browser) return;
	try {
		const isDefault =
			relays.length === defaultRelays.length && relays.every((r, i) => r === defaultRelays[i]);
		// Only persist a custom selection so future changes to the defaults still apply.
		if (isDefault) localStorage.removeItem(STORAGE_KEY);
		else localStorage.setItem(STORAGE_KEY, JSON.stringify(relays));
	} catch {
		// Storage may be unavailable (private mode, quota); keep the in-memory selection.
	}
}

// Reactive relay store using Svelte 5 $state
export const relayStore = $state({
	selectedRelays: loadSelectedRelays(),
	relayChangeCallback: null as ((relays: string[]) => void) | null
});

// Helper functions to manage the relay store
export const relayActions = {
	// Register a callback for relay changes
	onRelayChange: (callback: (relays: string[]) => void): (() => void) => {
		relayStore.relayChangeCallback = callback;

		// Return a function to unregister the callback
		return () => {
			relayStore.relayChangeCallback = null;
		};
	},

	// Update selected relays
	setSelectedRelays: (relays: string[]) => {
		relays = normalizeRelayList(relays);
		relayStore.selectedRelays = relays;
		saveSelectedRelays(relays);

		// Notify the registered callback
		if (relayStore.relayChangeCallback) {
			relayStore.relayChangeCallback(relays);
		}
	},

	// Get current selected relays
	getSelectedRelays: (): string[] => {
		return relayStore.selectedRelays;
	},

	// Reset to default relays
	resetToDefaultRelays: () => {
		relayActions.setSelectedRelays(defaultRelays);
	},

	// Use dev relay
	useDevRelay: () => {
		relayActions.setSelectedRelays(devRelay);
	},

	// Remove relays from selected relays
	removeRelays: (relaysToRemove: string[]) => {
		const filteredRelays = relayStore.selectedRelays.filter(
			(relay) =>
				!relaysToRemove.some(
					(relayToRemove) => relay.startsWith(relayToRemove) || relayToRemove.startsWith(relay)
				)
		);
		relayActions.setSelectedRelays(filteredRelays);
	}
};
