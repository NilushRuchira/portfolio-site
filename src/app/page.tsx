import type { Metadata } from 'next';
import { Desktop } from '@/components/os/desktop';
import { SystemProvider } from '@/components/os/system';
import { MachineStill } from '@/components/ride/machine-still';
import { Ride } from '@/components/ride/ride';
import { PersonData } from '@/components/seo/person-data';

export const metadata: Metadata = { alternates: { canonical: '/' }, openGraph: { url: '/' } };

/** SCROLL_INTRO=false skips the scroll through the machine: the page opens on the Linux boot. */
const intro = process.env.SCROLL_INTRO?.trim().toLowerCase() !== 'false';

/** Once a day, so the time in the current job stays right without a new deployment. */
export const revalidate = 86400;

export default function HomePage() {
  return (
    <SystemProvider>
      <PersonData />
      <Ride still={<MachineStill />} intro={intro} />
      <Desktop />
    </SystemProvider>
  );
}
