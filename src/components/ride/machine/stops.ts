import { Vector3 } from 'three';

export const fieldOfView = 32;

interface PartStop {
  /** What to look at. */
  target: Vector3;
  /** From which side. */
  from: Vector3;
  /** Size, in scene units, that must fit in view. */
  width: number;
  height: number;
  /** Share of the view that the width may take. */
  fill: number;
  /** Used instead on tall screens. */
  tall?: { target: Vector3; width: number };
}

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

/**
 * Where the camera stops, in scroll order: the whole machine, then one stop for each entry in content/ride.ts.
 * The last stop, inside the monitor, is worked out from the screen itself.
 * The first stop must match the still pictures in public/images, which stand in until the machine is ready.
 */
export const stops: PartStop[] = [
  { target: v(2.55, 2.05, 0), from: v(-0.16, 0.2, 1), width: 11.9, height: 7, fill: 1, tall: { target: v(0.75, 2.2, 0), width: 6.2 } },
  { target: v(-0.3, 2.7, 3.2), from: v(0.1, 0.06, 1), width: 3.3, height: 1.7, fill: 0.5 },
  { target: v(-0.75, 3.42, 0), from: v(-0.22, 0.16, 1), width: 1.35, height: 1.35, fill: 0.44 },
  { target: v(0.2, 3.1, 2.7), from: v(0.2, 0.12, 1), width: 2.1, height: 2.1, fill: 0.46 },
  { target: v(-0.5, 2.3, 2.6), from: v(-0.24, 0.2, 1), width: 2.2, height: 0.9, fill: 0.48 },
  { target: v(3.6, 2.2, 0.2), from: v(-0.42, 0.22, 1), width: 9.6, height: 6, fill: 0.5, tall: { target: v(4.6, 2.6, 0.2), width: 6 } },
];

export interface Shot {
  target: Vector3;
  from: Vector3;
  distance: number;
  /** How far the picture is moved aside for the caption, as a share of the view. */
  shiftX: number;
  shiftY: number;
}

const viewPerUnit = Math.tan((fieldOfView * Math.PI) / 360) * 2;

export function partShot(index: number, aspect: number): Shot {
  const stop = stops[index];
  if (!stop) throw new Error(`No camera stop ${index}`);
  const isTall = aspect < 0.85;
  const isHero = index === 0;
  const width = (isTall && stop.tall?.width) || stop.width;
  const fill = isTall ? (isHero ? 0.98 : 0.84) : stop.fill;
  const heightShare = isHero ? (isTall ? 0.5 : 0.78) : isTall ? 0.42 : 0.62;
  return {
    target: ((isTall && stop.tall?.target) || stop.target).clone(),
    from: stop.from.clone().normalize(),
    distance: Math.max(width / (viewPerUnit * aspect * fill), stop.height / (viewPerUnit * heightShare)),
    shiftX: isTall || isHero ? 0 : -0.2,
    shiftY: isHero ? (isTall ? -0.13 : -0.15) : isTall ? 0.19 : 0,
  };
}

/** The screen fills the view, seen straight on. */
export function screenShot(target: Vector3, from: Vector3, width: number, height: number, aspect: number): Shot {
  return { target, from, distance: Math.min(height / viewPerUnit, width / (viewPerUnit * aspect)) * 0.97, shiftX: 0, shiftY: 0 };
}
