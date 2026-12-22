import { Archivo, JetBrains_Mono } from 'next/font/google';

export const archivo = Archivo({ subsets: ['latin'], display: 'swap', variable: '--font-archivo' });

/** Only the boot, terminal and script windows use this, so it is not preloaded. */
export const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-jetbrains', preload: false });
