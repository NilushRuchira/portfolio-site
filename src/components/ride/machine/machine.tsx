'use client';

import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber';
import { useEffect, useState } from 'react';
import { NeutralToneMapping, PMREMGenerator, type PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { RideSignal } from '../signal';
import { createAnimation } from './animate';
import { createModel } from './model';
import { fieldOfView } from './stops';
import type { Fonts } from './textures';

interface MachineProps {
  signal: RideSignal;
  fonts: Fonts;
  running: boolean;
  onReady: () => void;
}

function prepare({ gl, scene }: RootState) {
  gl.setClearColor(0, 0);
  gl.toneMapping = NeutralToneMapping;
  const generator = new PMREMGenerator(gl);
  scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.62;
  generator.dispose();
}

export default function Machine({ signal, fonts, running, onReady }: MachineProps) {
  const [small] = useState(() => window.innerWidth < 720);
  return (
    <Canvas
      aria-hidden="true"
      frameloop={running ? 'always' : 'never'}
      dpr={[1, small ? 1.6 : 1.8]}
      shadows="percentage"
      camera={{ fov: fieldOfView, near: 0.05, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      resize={{ scroll: false }}
      onCreated={prepare}
      style={{ pointerEvents: 'none' }}
    >
      <Computer signal={signal} fonts={fonts} shadowSize={small ? 1024 : 2048} onReady={onReady} />
    </Canvas>
  );
}

/** The machine, its movement and the pointer that sways it. */
function createComputer(fonts: Fonts, shadowSize: number, camera: PerspectiveCamera, signal: RideSignal) {
  const model = createModel(fonts, shadowSize);
  const animation = createAnimation(model, camera, fonts);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0 };
  let drawn = false;

  return {
    root: model.root,
    followPointer(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    },
    /** Returns true the first time something is drawn. */
    frame({ size, clock }: RootState, delta: number): boolean {
      const { width, height } = size;
      if (!width || !height) return false;
      if (signal.takeJump()) animation.jump(signal.progress);
      signal.cameraAt(
        animation.frame({ progress: signal.progress, pointer, seconds: clock.elapsedTime, delta: Math.min(0.05, delta), width, height, reducedMotion: reduced.matches }),
      );
      const isFirst = !drawn;
      drawn = true;
      return isFirst;
    },
  };
}

function Computer({ signal, fonts, shadowSize, onReady }: { signal: RideSignal; fonts: Fonts; shadowSize: number; onReady: () => void }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const [computer] = useState(() => createComputer(fonts, shadowSize, camera, signal));

  useEffect(() => {
    window.addEventListener('pointermove', computer.followPointer, { passive: true });
    return () => window.removeEventListener('pointermove', computer.followPointer);
  }, [computer]);

  useFrame((state, delta) => {
    // The picture exists once this frame has been drawn.
    if (computer.frame(state, delta)) requestAnimationFrame(onReady);
  });

  return <primitive object={computer.root} />;
}
