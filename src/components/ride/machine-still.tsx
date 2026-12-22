import { getImageProps } from 'next/image';

/** The machine as a picture: what everyone sees first, and all that some browsers show. */
export function MachineStill() {
  const shared = { alt: '', fetchPriority: 'high', loading: 'eager' } as const;
  const { props: wide } = getImageProps({ ...shared, src: '/images/machine-wide.webp', width: 2109, height: 1025, sizes: '98vw' });
  const { props: tall } = getImageProps({ ...shared, src: '/images/machine-tall.webp', width: 1054, height: 597, sizes: '154vw', quality: 60 });
  return (
    <picture>
      <source media="(max-width: 719px), (max-aspect-ratio: 4/5)" srcSet={tall.srcSet} sizes={tall.sizes} width={tall.width} height={tall.height} />
      {/* The sources are already optimized by getImageProps. */}
      <img {...wide} alt="" className="still" />
    </picture>
  );
}
