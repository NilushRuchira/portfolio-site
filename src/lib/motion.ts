'use client';

import { useSyncExternalStore } from 'react';
import { motionKey as key } from './motion-choice';

/**
 * The visitor's system may ask for less motion, and the site listens. Windows does so for everyone who has turned its own
 * animation effects off, so a button on the first screen lets visitors choose for this site. The choice stays in their browser.
 */
const changed = 'nilushos:motion';
const query = '(prefers-reduced-motion: reduce)';

export const systemWantsLess = (): boolean => window.matchMedia(query).matches;
export const wantsLessMotion = (): boolean => systemWantsLess() && document.documentElement.dataset.motion !== 'on';

export function allowMotion(allow: boolean): void {
  const { dataset } = document.documentElement;
  if (allow) dataset.motion = 'on';
  else delete dataset.motion;
  try {
    if (allow) localStorage.setItem(key, 'on');
    else localStorage.removeItem(key);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  window.dispatchEvent(new Event(changed));
}

function subscribe(update: () => void): () => void {
  const media = window.matchMedia(query);
  media.addEventListener('change', update);
  window.addEventListener(changed, update);
  return () => {
    media.removeEventListener('change', update);
    window.removeEventListener(changed, update);
  };
}

export const useSystemWantsLess = (): boolean => useSyncExternalStore(subscribe, systemWantsLess, () => false);
export const useLessMotion = (): boolean => useSyncExternalStore(subscribe, wantsLessMotion, () => false);
