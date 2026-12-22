/** Keys that move around or change other keys, so pressing them is not a choice to start. */
const passive = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape']);

/** Whether this browser can show the page full screen and is not doing so already. Phones such as the iPhone cannot. */
export const canGoFullScreen = (): boolean =>
  typeof document.documentElement.requestFullscreen === 'function' && document.fullscreenEnabled && !document.fullscreenElement;

/**
 * Waits for a key or a tap, then shows the page full screen. Browsers allow that only straight after the visitor acts,
 * which is why the boot asks. A tap on `except` (the Skip button) does not count. Resolves early when skipped.
 */
export function pressToGoFullScreen(signal: AbortSignal, except: Element | null): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerup', onPointer, true);
      resolve();
    };
    const go = () => {
      void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined);
      done();
    };
    const onKey = (event: KeyboardEvent) => {
      if (passive.has(event.key) || event.repeat) return;
      // Enter or Space would otherwise also press the Skip button.
      event.preventDefault();
      go();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.button !== 0 || (except && event.target instanceof Node && except.contains(event.target))) return;
      go();
    };
    if (signal.aborted) return resolve();
    signal.addEventListener('abort', done, { once: true });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerup', onPointer, true);
  });
}
