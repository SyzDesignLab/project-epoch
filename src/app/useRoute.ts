import { useSyncExternalStore } from 'react';
import { routeFromHash, type RouteId } from './navigation';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function getSnapshot() {
  return routeFromHash(window.location.hash);
}

export function useRoute(): RouteId {
  return useSyncExternalStore<RouteId>(subscribe, getSnapshot, () => 'home');
}
