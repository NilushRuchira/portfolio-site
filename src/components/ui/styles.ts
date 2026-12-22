const pill =
  'inline-flex min-h-11 flex-none items-center justify-center rounded-pill px-[22px] font-semibold whitespace-nowrap no-underline transition-[background-color,color,transform] duration-[180ms] active:scale-[.97] disabled:opacity-60';

export const pillStyles = {
  ink: `${pill} bg-ink text-white hover:bg-cobalt`,
  outline: `${pill} text-ink shadow-[inset_0_0_0_2px_var(--color-ink)] hover:bg-ink hover:text-white`,
  lime: `${pill} bg-lime text-ink hover:bg-white`,
  white: `${pill} bg-white text-ink hover:bg-lime`,
} as const;

export type PillTone = keyof typeof pillStyles;

export const noteStyle = 'text-sm text-soft';
export const titleStyle = 'text-title font-extrabold';
export const leadStyle = 'text-lead leading-[1.35] font-medium';
export const subheadStyle = 'text-xl font-bold tracking-[-0.02em]';
