import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const ogSize = { width: 1200, height: 630 };

const asset = (name: string) => readFile(path.join(process.cwd(), 'src/assets', name));

/** The card shown when a link to the site is shared. */
export async function shareCard({ title, text }: { title: string; text: string }) {
  const [semibold, extrabold, portrait] = await Promise.all([asset('archivo-600.woff'), asset('archivo-800.woff'), asset('portrait-og.png')]);
  const size = title.length > 24 ? 88 : title.length > 15 ? 108 : 132;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#d3f256', color: '#11163b', fontFamily: 'Archivo', fontWeight: 600 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${portrait.toString('base64')}`} alt="" width={620} height={530} style={{ position: 'absolute', right: -40, bottom: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 720, padding: '56px 0 56px 64px' }}>
          <div style={{ fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: '-0.05em' }}>{title}</div>
          <div style={{ width: 460, fontSize: 30, lineHeight: 1.25, letterSpacing: '-0.02em' }}>{text}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Archivo', data: semibold, weight: 600 },
        { name: 'Archivo', data: extrabold, weight: 800 },
      ],
    },
  );
}
