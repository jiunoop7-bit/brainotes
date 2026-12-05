<script lang="ts">
  import '../app.css';
  import Toast from '$lib/ui/Toast.svelte';
  import { onMount } from 'svelte';
  import { dev } from '$app/environment';
  import { beforeNavigate } from '$app/navigation';
  import { updated } from '$app/state';
  import type { Snippet } from 'svelte';
  import { preferences } from '$lib/stores/preferences';

  let { children }: { children: Snippet } = $props();

  // after a deploy the old chunks are gone, a full load picks up the new build
  beforeNavigate(({ willUnload, to }) => {
    if (updated.current && !willUnload && to?.url) {
      location.href = to.url.href;
    }
  });

  // the dev server rebuilds the worker on every change, it only runs in a real build
  onMount(() => {
    const unsubscribe = preferences.subscribe(({ theme }) => {
      document.documentElement.dataset.theme = theme;
      document
        .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
        ?.setAttribute('content', theme === 'light' ? '#f4f0e8' : '#111113');
    });

    if (!dev && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {});
      // a hard reload skips the worker, it is asked to take the page back
      navigator.serviceWorker.ready
        .then((reg) => {
          if (!navigator.serviceWorker.controller) reg.active?.postMessage({ type: 'claim' });
        })
        .catch(() => {});
    }

    return unsubscribe;
  });
</script>

{@render children()}
<Toast />
