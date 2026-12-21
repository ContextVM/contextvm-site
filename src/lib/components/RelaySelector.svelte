<script lang="ts">
	import { relayPool } from '$lib/services/relay-pool';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import Plus from '@lucide/svelte/icons/plus';
	import RelayItem from './RelayItem.svelte';
	import { relayActions, relayStore } from '$lib/stores/relay-store.svelte';
	import { normalizeRelayUrl } from '$lib/relay-url';

	let customRelayInput = $state('');
	let inputError = $state<string | null>(null);

	// Get all relays from the pool
	const relays$ = relayPool.relays$;

	// Get selected relays (normalized URLs)
	const selectedRelays = $derived(
		Array.from($relays$).filter(([url, _]) =>
			relayStore.selectedRelays.some((selectedUrl) => url.startsWith(selectedUrl))
		)
	);

	function addCustomRelay() {
		if (!customRelayInput.trim()) return;
		const url = normalizeRelayUrl(customRelayInput);
		if (!url) {
			inputError = 'Enter a relay hostname or a ws:// / wss:// URL';
			return;
		}
		relayPool.relay(url);
		relayActions.setSelectedRelays([...relayStore.selectedRelays, url]);
		customRelayInput = '';
		inputError = null;
	}

	function removeSelectedRelay(relays: string) {
		relayActions.removeRelays([relays]);
	}
</script>

<div class="relay-selector space-y-4">
	<div class="flex items-center justify-between">
		<h2 class="text-lg font-semibold">Relays</h2>
	</div>

	<div class="space-y-3">
		<div class="flex gap-2">
			<Input
				bind:value={customRelayInput}
				placeholder="relay.example.com"
				class="flex-1"
				aria-invalid={inputError ? true : undefined}
				oninput={() => (inputError = null)}
				onkeydown={(e) => e.key === 'Enter' && addCustomRelay()}
			/>
			<Button onclick={addCustomRelay} size="icon" aria-label="Add relay">
				<Plus class="h-4 w-4" />
			</Button>
		</div>
		{#if inputError}
			<p class="text-xs text-destructive">{inputError}</p>
		{/if}
	</div>

	<div class="space-y-2">
		<p class="text-sm font-medium">Active Relays ({relayStore.selectedRelays.length})</p>
		<div class="max-h-60 space-y-2 overflow-y-auto">
			{#if selectedRelays.length > 0}
				<p class="text-xs font-medium text-muted-foreground">Selected Relays</p>
				{#each selectedRelays as relay (relay[0])}
					<RelayItem
						relay={relay[1]}
						isSelected={true}
						onRemove={(url) => {
							removeSelectedRelay(url);
						}}
					/>
				{/each}
			{/if}

			{#if selectedRelays.length > 0}
				<div class="my-2 border-t"></div>
			{/if}

			{#if $relays$.size > 0}
				<p class="text-xs font-medium text-muted-foreground">Relay Pool</p>
				{#each $relays$ as relay (relay[0])}
					<RelayItem relay={relay[1]} isSelected={false} />
				{/each}
			{/if}
		</div>
	</div>
</div>
