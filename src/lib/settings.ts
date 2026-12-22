'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { clockStyles, defaultSettings, languages, settingsKey, styles, textSizes, themes, type Language, type Settings } from './settings-choice';

const changed = 'nilushos:settings';
const darkQuery = '(prefers-color-scheme: dark)';

export const isTimeZone = (zone: string): boolean => {
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: zone });
    return true;
  } catch {
    return false;
  }
};

const oneOf = <T extends string>(list: readonly T[], value: unknown, fallback: T): T => (list.includes(value as T) ? (value as T) : fallback);

/** Whatever is stored is checked, so an old or edited value can never break the page. */
function read(): Settings {
  let stored: Partial<Record<keyof Settings, unknown>> = {};
  try {
    stored = JSON.parse(localStorage.getItem(settingsKey) ?? '{}') ?? {};
  } catch {
    // Storage is blocked or the value is not JSON: start from the defaults.
  }
  const d = defaultSettings;
  return {
    language: oneOf(languages, stored.language, d.language),
    theme: oneOf(themes, stored.theme, d.theme),
    style: oneOf(styles, stored.style, d.style),
    timeZone: typeof stored.timeZone === 'string' && stored.timeZone && isTimeZone(stored.timeZone) ? stored.timeZone : d.timeZone,
    clock: oneOf(clockStyles, stored.clock, d.clock),
    textSize: oneOf(textSizes, stored.textSize, d.textSize),
    contrast: stored.contrast === true,
    underlineLinks: stored.underlineLinks === true,
  };
}

let current: Settings | null = null;
export const getSettings = (): Settings => (current ??= read());

function toggle(name: string, value: string | false): void {
  const { dataset } = document.documentElement;
  if (value) dataset[name] = value;
  else delete dataset[name];
}

/** The page's look follows attributes on <html>; globals.css does the rest. */
export function applySettings(settings: Settings): void {
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia(darkQuery).matches);
  toggle('theme', dark && 'dark');
  toggle('style', settings.style !== 'classic' && settings.style);
  toggle('contrast', settings.contrast && 'more');
  toggle('links', settings.underlineLinks && 'underline');
  toggle('text', settings.textSize !== 'default' && settings.textSize);
  document.documentElement.lang = settings.language;
}

export function updateSettings(change: Partial<Settings>): void {
  current = { ...getSettings(), ...change };
  try {
    localStorage.setItem(settingsKey, JSON.stringify(current));
  } catch {
    // Storage is blocked: the settings last until the page is closed.
  }
  applySettings(current);
  window.dispatchEvent(new Event(changed));
}

export const resetSettings = (): void => updateSettings(defaultSettings);

function subscribe(update: () => void): () => void {
  // Another tab changed them.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== settingsKey) return;
    current = null;
    applySettings(getSettings());
    update();
  };
  window.addEventListener(changed, update);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener('storage', onStorage);
  };
}

export const useSettings = (): Settings => useSyncExternalStore(subscribe, getSettings, () => defaultSettings);

/** With the theme set to match the device, follows the device when it switches between light and dark. */
export function useDeviceTheme(): void {
  useEffect(() => {
    const media = window.matchMedia(darkQuery);
    const follow = () => {
      if (getSettings().theme === 'system') applySettings(getSettings());
    };
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);
}

const locales: Record<Language, string | undefined> = { en: undefined, si: 'si-LK', ta: 'ta-LK' };

export const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** "21:05", or "9:05 pm GMT+5:30" when a time zone was chosen. */
export function formatClock(settings: Settings, withZone = Boolean(settings.timeZone), date = new Date()): string {
  return date.toLocaleTimeString(locales[settings.language], {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: settings.timeZone || undefined,
    hourCycle: settings.clock === '24' ? 'h23' : settings.clock === '12' ? 'h12' : undefined,
    timeZoneName: withZone ? 'short' : undefined,
  });
}

/** "GMT+5:30" for a chosen time zone; empty when the clock follows the device. */
export function zoneLabel(settings: Settings, date = new Date()): string {
  if (!settings.timeZone) return '';
  const parts = new Intl.DateTimeFormat(locales[settings.language], { timeZone: settings.timeZone, timeZoneName: 'short' }).formatToParts(date);
  return parts.find((part) => part.type === 'timeZoneName')?.value ?? '';
}

const everyFiveSeconds = (tick: () => void) => {
  const timer = setInterval(tick, 5000);
  return () => clearInterval(timer);
};

/** The time as the visitor's settings show it, kept current. Empty on the server. */
export function useClock(withZone?: boolean): string {
  const settings = useSettings();
  return useSyncExternalStore(everyFiveSeconds, () => formatClock(settings, withZone), () => '');
}
