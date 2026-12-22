/** True once the text no longer holds a [PLACEHOLDER: ...] note. */
export const isReady = (text: string): boolean => !text.includes('[PLACEHOLDER');
