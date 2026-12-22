/** Where the visitor's settings are kept in their browser. Animations keep their own key, see motion-choice.ts. */
export const settingsKey = 'nilushos.settings';

export const languages = ['en', 'si', 'ta'] as const;
export type Language = (typeof languages)[number];
export const themes = ['light', 'dark', 'system'] as const;
export type Theme = (typeof themes)[number];
export const styles = ['classic', 'native', 'glass'] as const;
/** classic: the lime NilushOS look. native: the device's own font, greys and accent. glass: frosted, see-through panes. */
export type Style = (typeof styles)[number];
export const textSizes = ['default', 'large', 'larger'] as const;
export type TextSize = (typeof textSizes)[number];
export const clockStyles = ['auto', '12', '24'] as const;
export type ClockStyle = (typeof clockStyles)[number];

export interface Settings {
  language: Language;
  theme: Theme;
  style: Style;
  /** An IANA time zone such as Asia/Colombo, or empty for the device's own. */
  timeZone: string;
  clock: ClockStyle;
  textSize: TextSize;
  contrast: boolean;
  underlineLinks: boolean;
}

export const defaultSettings: Settings = {
  language: 'en',
  theme: 'light',
  style: 'classic',
  timeZone: '',
  clock: 'auto',
  textSize: 'default',
  contrast: false,
  underlineLinks: false,
};

/**
 * Runs in the page's head, before anything is drawn, so a dark theme never flashes light.
 * It writes the same attributes on <html> as applySettings in settings.ts.
 */
export const restoreSettings = `try{var s=JSON.parse(localStorage.getItem('${settingsKey}')||'{}'),d=document.documentElement;if(s.theme==='dark'||(s.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))d.dataset.theme='dark';if(s.style==='native'||s.style==='glass')d.dataset.style=s.style;if(s.contrast===true)d.dataset.contrast='more';if(s.underlineLinks===true)d.dataset.links='underline';if(s.textSize==='large'||s.textSize==='larger')d.dataset.text=s.textSize;if(s.language==='si'||s.language==='ta')d.lang=s.language}catch(e){}`;
