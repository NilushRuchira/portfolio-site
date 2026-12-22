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
/** system: follow the visitor's system. on and off: their own choice for this site, made here or in Settings. */
export type MotionChoice = 'system' | 'on' | 'off';

const motionChoice = (): MotionChoice => {
  const { motion } = document.documentElement.dataset;
  return motion === 'on' || motion === 'off' ? motion : 'system';
};

export const wantsLessMotion = (): boolean => {
  const choice = motionChoice();
  return choice === 'off' || (choice === 'system' && systemWantsLess());
};

export function setMotion(choice: MotionChoice): void {
  const { dataset } = document.documentElement;
  if (choice === 'system') delete dataset.motion;
  else dataset.motion = choice;
  try {
    if (choice === 'system') localStorage.removeItem(key);
    else localStorage.setItem(key, choice);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  window.dispatchEvent(new Event(changed));
}

export const allowMotion = (allow: boolean): void => setMotion(allow ? 'on' : 'system');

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
export const useMotionChoice = (): MotionChoice => useSyncExternalStore(subscribe, motionChoice, () => 'system');
export const useLessMotion = (): boolean => useSyncExternalStore(subscribe, wantsLessMotion, () => false);
