import { createAddressLoader, createEventLoader } from 'applesauce-loaders/loaders';
import { mapEventsToStore } from 'applesauce-core/observable';
import type { Filter } from 'applesauce-core/helpers/filter';
import { COMMENT_KIND } from 'applesauce-common/helpers';
import { commonRelays, defaultRelays, relayPool } from './relay-pool';
import { eventStore } from './eventStore';
import {
	articlesFilter,
	createServerNotesFilter,
	serverAnnouncementsFilter,
	commonSchemasFilter,
	createSchemaProvidersFilter,
	createTagServersFilter
} from '$lib/constants';
import { relayStore } from '../stores/relay-store.svelte';
import {
	PROMPTS_LIST_KIND,
	RESOURCES_LIST_KIND,
	RESOURCETEMPLATES_LIST_KIND,
	SERVER_ANNOUNCEMENT_KIND,
	TOOLS_LIST_KIND
} from '@contextvm/sdk';
import { kinds } from 'nostr-tools';
import { mergeRelaySets } from 'applesauce-core/helpers/relays';

// Create address loader
export const addressLoader = createAddressLoader(relayPool, { eventStore });
export const eventLoader = createEventLoader(relayPool, {
	eventStore,
	extraRelays: commonRelays
});

/**
 * Request the latest events matching a filter once (completes when relays EOSE/fail or the idle grace elapses) and add them to the event store.
 * Replaces the v6 `createTimelineLoader(...)()` one-shot call; v7 timeline loaders require explicit windows.
 */
const requestTimeline = (relays: string[], filter: Filter) =>
	relayPool.request(relays, filter).pipe(mapEventsToStore(eventStore));

// Function to create a blog articles loader with dynamic relays
export const createBlogArticlesLoader = (relays: string[] = defaultRelays) => {
	return requestTimeline(relays, articlesFilter);
};

// Function to create a server announcements loader with dynamic relays
export const createServerAnnouncementsLoader = (relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return requestTimeline(selectedRelays, serverAnnouncementsFilter);
};

// Function to create a server announcement loader by pubkey with dynamic relays
export const createServerAnnouncementByPubkeyLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return addressLoader({
		pubkey,
		kind: SERVER_ANNOUNCEMENT_KIND,
		relays: selectedRelays
	});
};

// Function to create a tools announcement loader by pubkey with dynamic relays
export const createToolsAnnouncementByPubkeyLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return addressLoader({
		pubkey,
		kind: TOOLS_LIST_KIND,
		relays: selectedRelays
	});
};

// Function to create a resources announcement loader by pubkey with dynamic relays
export const createResourcesAnnouncementByPubkeyLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return addressLoader({
		pubkey,
		kind: RESOURCES_LIST_KIND,
		relays: selectedRelays
	});
};

// Function to create a resources templates announcement loader by pubkey with dynamic relays
export const createResourcesTemplatesAnnouncementByPubkeyLoader = (
	pubkey: string,
	relays?: string[]
) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return addressLoader({
		pubkey,
		kind: RESOURCETEMPLATES_LIST_KIND,
		relays: selectedRelays
	});
};

// Function to create a prompts announcement loader by pubkey with dynamic relays
export const createPromptsAnnouncementByPubkeyLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return addressLoader({
		pubkey,
		kind: PROMPTS_LIST_KIND,
		relays: selectedRelays
	});
};

// Function to create a server relay list loader by pubkey with dynamic relays
export const createServerRelayListByPubkeyLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return addressLoader({
		pubkey,
		kind: kinds.RelayList,
		relays: selectedRelays
	});
};

// Function to create a server notes loader (kind:1) by pubkey with dynamic relays
export const createServerNotesLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = mergeRelaySets(relays || relayStore.selectedRelays, commonRelays);
	return requestTimeline(selectedRelays, createServerNotesFilter(pubkey));
};

export const createServerReviewsLoader = (pubkey: string, relays?: string[]) => {
	const selectedRelays = mergeRelaySets(relays || relayStore.selectedRelays, commonRelays);
	return requestTimeline(selectedRelays, {
		kinds: [COMMENT_KIND],
		'#K': [String(SERVER_ANNOUNCEMENT_KIND)],
		'#A': [`${SERVER_ANNOUNCEMENT_KIND}:${pubkey}:`],
		limit: 500
	});
};

export const createNoteEventLoader = (id: string, relays?: string[]) => {
	return eventLoader({
		id,
		relays: relays && relays.length > 0 ? mergeRelaySets(relays, commonRelays) : commonRelays
	});
};

export const createCommonSchemaAnnouncementsLoader = (relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return requestTimeline(selectedRelays, commonSchemasFilter);
};

export const createSchemaProviderLoader = (hash: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return requestTimeline(selectedRelays, createSchemaProvidersFilter(hash));
};

export const createTagServersLoader = (tag: string, relays?: string[]) => {
	const selectedRelays = relays || relayStore.selectedRelays;
	return requestTimeline(selectedRelays, createTagServersFilter(tag));
};
