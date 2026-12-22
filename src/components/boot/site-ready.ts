/** However slow the network, the boot never waits longer than this for the page. */
export const longestWait = 12_000;

const pageLoaded = () =>
  document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));

/**
 * The desktop's pictures load lazily, and the desktop is hidden while Linux starts, so on their own they would only
 * start loading once it shows. Asking for them now means the desktop appears whole.
 */
function desktopPictures(): Promise<unknown> {
  const pictures = [...document.querySelectorAll<HTMLImageElement>('#desktop .wallpaper img')];
  return Promise.allSettled(
    pictures.map((picture) => {
      picture.loading = 'eager';
      return picture.decode();
    }),
  );
}

/** Resolves once the page, its fonts and the desktop's pictures are ready, after `longestWait` at most, or when skipped. */
export function whenSiteReady(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve();
    const timer = setTimeout(resolve, longestWait);
    signal.addEventListener('abort', () => (clearTimeout(timer), resolve()), { once: true });
    void Promise.allSettled([pageLoaded(), document.fonts.ready, desktopPictures()]).then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}
