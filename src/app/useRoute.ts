import { useSyncExternalStore } from 'react';
import { routeFromHash } from './navigation';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function getSnapshot() {
  return routeFromHash(window.location.hash);
}

export function useRoute() {
  return useSyncExternalStore(subscribe, getSnapshot, () => 'home');
}
