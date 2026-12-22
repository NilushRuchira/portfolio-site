import { MathUtils, Quaternion, Vector3, type PerspectiveCamera } from 'three';
import { caseSize, sparkHeight, type MachineModel } from './model';
import { partShot, screenShot, stops, type Shot } from './stops';
import type { Fonts } from './textures';

export const lastStop = stops.length;

export interface FrameInput {
  /** Where the scroll is, from 0 to lastStop. */
  progress: number;
  /** From -1 to 1, measured from the middle of the window. */
  pointer: { x: number; y: number };
  seconds: number;
  delta: number;
  width: number;
  height: number;
  /** Step between the stops without moving in between. */
  reducedMotion: boolean;
}

const smooth = (from: number, to: number, value: number) => MathUtils.smoothstep(value, from, to);
const { lerp } = MathUtils;

/** Returns a function that poses the machine and the camera for one frame, and tells where the camera has got to. */
export function createAnimation(model: MachineModel, camera: PerspectiveCamera, fonts: Fonts) {
  const target = new Vector3();
  const from = new Vector3();
  const sway = { x: 0, y: 0 };
  let shown = 0;
  let spin = 0;
  /** Stops per second, smoothed. Fast scrolling banks the camera, spins the fans and hurries the sparks. */
  let speed = 0;
  const tumble = new Quaternion();
  const upright = new Vector3(0.25, 1, 0.1).normalize();

  const shotAt = (index: number, aspect: number): Shot => {
    if (index < lastStop) return partShot(index, aspect);
    const { group, screen, width, height } = model.monitor;
    group.updateWorldMatrix(true, true);
    return screenShot(screen.getWorldPosition(new Vector3()), new Vector3(0, 0, 1).applyQuaternion(group.quaternion), width, height, aspect);
  };

  const drawScreen = (seconds: number, on: number) => {
    const { texture } = model.monitor;
    const g = (texture.image as HTMLCanvasElement).getContext('2d');
    if (!g) return;
    g.globalAlpha = 1;
    g.fillStyle = '#000';
    g.fillRect(0, 0, 1024, 600);
    if (on > 0.02) {
      g.globalAlpha = Math.min(1, on * 1.4);
      g.fillStyle = '#d8dbe6';
      g.font = `500 26px ${fonts.mono}`;
      if (on > 0.3) g.fillText('Loading Linux ...', 40, 70);
      if (on > 0.6) g.fillText('Loading initial ramdisk ...', 40, 108);
      if (Math.floor(seconds * 2.4) % 2 === 0) g.fillRect(40, on > 0.6 ? 130 : on > 0.3 ? 92 : 48, 15, 28);
    }
    texture.needsUpdate = true;
  };

  const poseCamera = ({ pointer, width, height, reducedMotion }: FrameInput) => {
    const index = Math.min(lastStop - 1, Math.floor(shown));
    const between = smooth(0.18, 0.86, shown - index);
    const aspect = width / height;
    const a = shotAt(index, aspect);
    const b = shotAt(index + 1, aspect);
    target.lerpVectors(a.target, b.target, between);
    from.lerpVectors(a.from, b.from, between).normalize();
    // Pull back a little on the way from one part to the next.
    const arc = index > 0 && index < 4 ? Math.sin(between * Math.PI) * 1.1 : 0;
    const distance = lerp(a.distance, b.distance, between) + arc;

    sway.x = lerp(sway.x, reducedMotion ? 0 : pointer.x, 0.06);
    sway.y = lerp(sway.y, reducedMotion ? 0 : pointer.y, 0.06);
    const calm = 1 - smooth(5.2, 5.9, shown);
    camera.position.copy(target).addScaledVector(from, distance);
    camera.position.x += sway.x * distance * 0.05 * calm;
    camera.position.y = Math.max(0.3, camera.position.y - sway.y * distance * 0.035 * calm);
    camera.lookAt(target);
    camera.rotateZ(MathUtils.clamp(speed * 0.045, -0.13, 0.13) * calm * smooth(0.05, 0.4, shown));
    camera.setViewOffset(width, height, lerp(a.shiftX, b.shiftX, between) * width, lerp(a.shiftY, b.shiftY, between) * height, width, height);
  };

  return {
    /** Go straight to a stop, without the flight. */
    jump(progress: number) {
      shown = progress;
    },
    frame(input: FrameInput): number {
      const { progress, seconds, delta, reducedMotion } = input;
      const before = shown;
      shown = reducedMotion ? Math.round(progress) : lerp(shown, progress, 1 - Math.exp(-delta * 7));
      const now = reducedMotion || delta <= 0 ? 0 : (shown - before) / delta;
      speed = lerp(speed, now, 1 - Math.exp(-delta * 6));
      poseCamera(input);

      const power = smooth(0.12, 0.8, shown);
      if (!reducedMotion) spin += delta * power * (9 + Math.min(24, Math.abs(speed) * 14));
      model.fans.forEach((fan, i) => {
        fan.rotation.z = spin * (i % 2 ? 1 : -1) + i;
      });
      model.glow.emissiveIntensity = 0.05 + power * 1.5;
      model.board.emissiveIntensity = power * (0.75 + (reducedMotion ? 0 : Math.sin(seconds * 2.2) * 0.2));
      model.caseLight.intensity = power * 5;
      model.keyLight.intensity = lerp(2.3, 1.25, smooth(0.3, 1, shown));
      model.partLight.intensity = smooth(0.4, 1, shown) * (1 - smooth(4.6, 5.4, shown)) * 9;
      model.partLight.position.set(target.x - 1.6, target.y + 1.6, target.z + 2.6);

      const open = smooth(0.12, 0.62, shown);
      const { glass } = model;
      glass.position.set(-open * 3.4, caseSize.height / 2 + 0.1 + open * 0.6, caseSize.depth / 2 + open * 2.6);
      glass.rotation.y = open * 0.9;
      glass.material.opacity = 0.16 * (1 - smooth(0.4, 0.7, shown));
      glass.visible = glass.material.opacity > 0.002;

      for (const { group, stop, rest, focus, delay, stays } of model.parts) {
        const comeOut = smooth(0.42 + delay, 0.92 + delay * 0.5, shown - stop + 1);
        const goBack = stays ? smooth(0.45, 0.85, shown - stop) : smooth(0.12, 0.6, shown - stop);
        const out = comeOut * (1 - goBack);
        group.position.lerpVectors(rest.position, focus.position, out);
        group.quaternion.slerpQuaternions(rest.rotation, focus.rotation, out);
        // Half way out, a part is turned the most. At rest and in front of the camera it is straight.
        if (!reducedMotion) group.quaternion.premultiply(tumble.setFromAxisAngle(upright, Math.sin(out * Math.PI) * (stop % 2 ? 0.95 : -0.95)));
        if (!reducedMotion && !stays && out > 0.5) group.position.y += Math.sin(seconds * 1.3 + delay * 20) * 0.025 * out;
      }

      const wire = smooth(4.4, 5, shown);
      model.pulses.forEach((pulse, i) => {
        const along = reducedMotion ? (i + 0.5) / model.pulses.length : (seconds * 0.16 + i / model.pulses.length) % 1;
        model.cable.getPointAt(along, pulse.position);
        pulse.visible = wire > 0.1;
        pulse.scale.setScalar(wire);
      });
      const { sparks } = model;
      sparks.material.opacity = reducedMotion ? 0 : smooth(0.4, 0.9, shown) * (1 - smooth(5.3, 5.8, shown)) * 0.85;
      sparks.visible = sparks.material.opacity > 0.01;
      if (sparks.visible) {
        const places = sparks.geometry.getAttribute('position');
        for (let i = 0; i < places.count; i++) {
          const y = places.getY(i) + delta * (0.12 + (i % 7) * 0.05 + speed * 1.6);
          places.setY(i, MathUtils.euclideanModulo(y, sparkHeight));
        }
        places.needsUpdate = true;
      }
      drawScreen(seconds, smooth(4.6, 5.7, shown));
      return shown;
    },
  };
}
