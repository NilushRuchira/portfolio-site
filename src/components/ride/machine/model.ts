import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  DirectionalLight,
  Euler,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  ShadowMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type MeshStandardMaterialParameters,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { boardTextures, canvasTexture, labelMaker, palette, type Fonts } from './textures';

type Numbers = [number, number, number];

interface Pose {
  position: Vector3;
  rotation: Quaternion;
}

/** A piece that comes out of the case at one of the camera stops. */
export interface MovingPart {
  group: Group;
  stop: number;
  rest: Pose;
  focus: Pose;
  delay: number;
  /** Once out, it stays out of the way until the camera has gone past. */
  stays: boolean;
}

export interface MachineModel {
  root: Group;
  parts: MovingPart[];
  fans: Group[];
  pulses: Mesh[];
  cable: CatmullRomCurve3;
  /** Bits of data drifting round the machine. */
  sparks: Points<BufferGeometry, PointsMaterial>;
  glass: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  glow: MeshStandardMaterial;
  board: MeshStandardMaterial;
  keyLight: DirectionalLight;
  caseLight: PointLight;
  partLight: PointLight;
  monitor: { group: Group; screen: Mesh; texture: CanvasTexture; width: number; height: number };
}

export const caseSize = { width: 4.5, height: 4.7, depth: 2.2 } as const;
/** Sparks that rise past this start again at the floor. */
export const sparkHeight = 6.5;
const boardZ = -0.93;

const box = (w: number, h: number, d: number, radius = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2.01, h / 2.01, d / 2.01));

function merged(geometries: BufferGeometry[]): BufferGeometry {
  return mergeGeometries(geometries);
}

function add(parent: Object3D, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function place<T extends Object3D>(parent: Object3D, object: T, x: number, y: number, z: number): T {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function createMaterials() {
  const standard = (color: string, options: MeshStandardMaterialParameters = {}) => new MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05, ...options });
  return {
    shell: standard('#f4f5f8', { roughness: 0.36 }),
    ink: standard(palette.ink, { roughness: 0.62 }),
    deep: standard(palette.deep, { roughness: 0.7 }),
    steel: standard('#b9becf', { roughness: 0.28, metalness: 0.9 }),
    frame: standard('#1c2350', { roughness: 0.4, metalness: 0.35 }),
    coral: standard(palette.coral),
    cobalt: standard(palette.cobalt),
    lime: standard(palette.lime),
    gold: standard('#e9c46a', { roughness: 0.3, metalness: 0.85 }),
    glow: new MeshStandardMaterial({ color: '#8fa53a', emissive: palette.lime, emissiveIntensity: 0 }),
  };
}

/** Fans are one unit wide before scaling, and face the viewer. */
function fanMaker(glow: Material, fans: Group[]) {
  const bladeShape = new Shape();
  bladeShape.moveTo(0.1, -0.05);
  bladeShape.quadraticCurveTo(0.3, -0.18, 0.45, -0.1);
  bladeShape.quadraticCurveTo(0.485, 0.06, 0.42, 0.19);
  bladeShape.quadraticCurveTo(0.26, 0.08, 0.1, 0.07);
  const blade = new ExtrudeGeometry(bladeShape, { depth: 0.018, bevelEnabled: false, curveSegments: 8 });
  blade.rotateX(-0.42);
  const blades = merged(Array.from({ length: 9 }, (_, i) => blade.clone().rotateZ((i * Math.PI * 2) / 9)));
  const hub = new CylinderGeometry(0.15, 0.15, 0.1, 32).rotateX(Math.PI / 2);
  const ring = new TorusGeometry(0.5, 0.022, 10, 64);

  const outline = new Shape();
  const a = 0.56;
  const r = 0.09;
  outline.moveTo(-a + r, -a);
  outline.lineTo(a - r, -a);
  outline.quadraticCurveTo(a, -a, a, -a + r);
  outline.lineTo(a, a - r);
  outline.quadraticCurveTo(a, a, a - r, a);
  outline.lineTo(-a + r, a);
  outline.quadraticCurveTo(-a, a, -a, a - r);
  outline.lineTo(-a, -a + r);
  outline.quadraticCurveTo(-a, -a, -a + r, -a);
  const hole = new Path();
  hole.absarc(0, 0, 0.5, 0, Math.PI * 2, true);
  outline.holes.push(hole);
  const frameGeometry = new ExtrudeGeometry(outline, { depth: 0.2, bevelEnabled: false, curveSegments: 40 });

  return (size: number, bladeMaterial: Material, hubMaterial: Material, frame?: Material): Group => {
    const group = new Group();
    if (frame) add(group, frameGeometry, frame, 0, 0, -0.13);
    const turning = new Group();
    group.add(turning);
    add(turning, blades, bladeMaterial);
    add(turning, hub, hubMaterial, 0, 0, 0.02);
    add(group, ring, glow, 0, 0, 0.075).castShadow = false;
    group.scale.setScalar(size);
    fans.push(turning);
    return group;
  };
}

export function createModel(fonts: Fonts, shadowSize: number): MachineModel {
  const root = new Group();
  const m = createMaterials();
  const label = labelMaker(fonts.sans);
  const fans: Group[] = [];
  const fan = fanMaker(m.glow, fans);

  // Lights
  const keyLight = new DirectionalLight('#fff', 2.3);
  keyLight.position.set(-5, 10, 8);
  keyLight.target.position.set(2, 1, 0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(keyLight.shadow.camera, { left: -9, right: 9, top: 8, bottom: -7, near: 1, far: 28 });
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 5;
  root.add(keyLight, keyLight.target);
  const caseLight = place(root, new PointLight(palette.lime, 0, 6, 1.6), 1.2, 4.1, 0.5);
  const partLight = place(root, new PointLight('#fff', 0, 14, 1.4), 0, 0, 0);

  // Case
  const { width, height, depth } = caseSize;
  const tower = new Group();
  root.add(tower);
  add(tower, box(width, 0.12, depth, 0.05), m.shell, 0, height);
  add(tower, box(width, 0.12, depth, 0.05), m.shell, 0, 0.2);
  add(tower, box(width, height - 0.4, 0.08), m.ink, 0, height / 2 + 0.1, -depth / 2 + 0.04);
  add(tower, box(0.1, height - 0.4, depth, 0.04), m.shell, -width / 2 + 0.05, height / 2 + 0.1);
  for (const y of [0.42, 4.56]) add(tower, box(0.12, 0.34, depth, 0.05), m.shell, width / 2 - 0.06, y);
  for (const z of [-depth / 2 + 0.07, depth / 2 - 0.07]) add(tower, box(0.12, height - 0.4, 0.14, 0.05), m.shell, width / 2 - 0.06, height / 2 + 0.1, z);
  for (const x of [-1.8, 1.8]) for (const z of [-0.8, 0.8]) add(tower, new CylinderGeometry(0.16, 0.13, 0.15, 24), m.ink, x, 0.075, z);

  // The floor of the case, which hides the power supply
  add(tower, box(width - 0.2, 0.86, depth - 0.16, 0.04), m.shell, 0, 0.7, -0.02);
  place(tower, label(1.9, 0.3, ['NilushOS'], { size: 0.86 }), -1.12, 0.7, depth / 2 - 0.095);
  for (let i = 0; i < 9; i++) add(tower, box(0.05, 0.42, 0.03, 0.02), m.ink, 1.05 + i * 0.11, 0.7, depth / 2 - 0.11);

  // Case fans
  for (let i = 0; i < 3; i++) place(tower, fan(1.02, m.ink, m.cobalt, m.frame), width / 2 - 0.24, 1.62 + i * 1.14, 0).rotation.y = Math.PI / 2;
  place(tower, fan(0.95, m.ink, m.cobalt, m.frame), -width / 2 + 0.24, 3.75, 0.05).rotation.y = Math.PI / 2;

  const glass = new Mesh<BufferGeometry, MeshPhysicalMaterial>(
    box(width - 0.02, height - 0.36, 0.05, 0.02),
    new MeshPhysicalMaterial({ color: '#cdd6ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, clearcoat: 1 }),
  );
  tower.add(glass);

  // Motherboard
  const { copper, light } = boardTextures();
  const board = new MeshStandardMaterial({ map: copper, emissiveMap: light, emissive: '#fff', emissiveIntensity: 0, roughness: 0.55, metalness: 0.1 });
  add(tower, new BoxGeometry(3.1, 3.3, 0.06), board, -0.55, 2.92, boardZ);
  add(tower, box(0.42, 1.7, 0.42, 0.06), m.shell, -1.86, 3.65, boardZ + 0.22);
  const fins = merged(Array.from({ length: 13 }, (_, i) => new BoxGeometry(0.26, 0.05, 0.3).translate(0, (i - 6) * 0.09, 0)));
  add(tower, fins, m.steel, -1.47, 3.45, boardZ + 0.18);
  add(tower, fins, m.steel, -0.75, 4.24, boardZ + 0.18).rotation.z = Math.PI / 2;
  add(tower, box(0.85, 0.7, 0.14, 0.05), m.shell, 0.42, 1.72, boardZ + 0.09);
  place(tower, label(0.66, 0.24, ['Full stack'], { size: 0.72, align: 'center' }), 0.42, 1.72, boardZ + 0.165);
  for (const y of [2.34, 1.5]) add(tower, box(1.8, 0.09, 0.14, 0.02), m.deep, -1, y, boardZ + 0.09);
  for (let i = 0; i < 4; i++) add(tower, box(0.1, 1.62, 0.12, 0.02), m.deep, 0.2 + i * 0.2, 3.4, boardZ + 0.09);
  add(tower, box(1.02, 1.02, 0.08, 0.03), m.deep, -0.75, 3.42, boardZ + 0.05);

  const capacitors: [number, number][] = [
    ...Array.from({ length: 10 }, (_, i): [number, number] => [-1.23 + i * 0.105, 4]),
    ...Array.from({ length: 8 }, (_, i): [number, number] => [-1.27, 2.9 + i * 0.115]),
    ...Array.from({ length: 8 }, (_, i): [number, number] => [0.05 + i * 0.12, 2.36]),
  ];
  const cans = new InstancedMesh(new CylinderGeometry(0.045, 0.045, 0.14, 16).rotateX(Math.PI / 2), m.steel, capacitors.length);
  const matrix = new Matrix4();
  capacitors.forEach(([x, y], i) => cans.setMatrixAt(i, matrix.setPosition(x, y, boardZ + 0.1)));
  cans.castShadow = true;
  tower.add(cans);

  // Parts that come out
  const parts: MovingPart[] = [];
  const pose = (position: Numbers, rotation: Numbers | Quaternion = [0, 0, 0]): Pose => ({
    position: new Vector3(...position),
    rotation: rotation instanceof Quaternion ? rotation : new Quaternion().setFromEuler(new Euler(...rotation)),
  });
  const part = (stop: number, rest: Pose, focus: Pose, options: { delay?: number; stays?: boolean } = {}): Group => {
    const group = new Group();
    tower.add(group);
    parts.push({ group, stop, rest, focus, delay: options.delay ?? 0, stays: options.stays ?? false });
    return group;
  };

  // Stop 1, graphics card: interfaces
  const card = part(1, pose([-0.62, 2.06, -0.22]), pose([-0.3, 2.7, 3.2], [-1.36, 0, 0.03]));
  add(card, box(2.9, 0.4, 1.22, 0.09), m.shell);
  add(card, box(2.84, 0.04, 1.2, 0.02), m.ink, 0, 0.22);
  for (const x of [-0.93, 0.93]) {
    add(card, new CylinderGeometry(0.53, 0.53, 0.05, 48), m.deep, x, -0.186).castShadow = false;
    place(card, fan(1, m.cobalt, m.lime), x, -0.24, 0).rotation.x = Math.PI / 2;
  }
  place(card, label(0.78, 0.6, ['Angular', 'React'], { size: 0.66, align: 'center' }), 0, -0.206, 0).rotation.x = Math.PI / 2;
  place(card, label(1.3, 0.26, ['Angular  React'], { size: 0.8 }), -0.6, 0, 0.616);
  add(card, box(1.2, 0.05, 0.02, 0.01), m.glow, 0.75, 0, 0.612);
  add(card, new BoxGeometry(1.5, 0.1, 0.12), m.gold, -0.4, 0, -0.64);
  add(card, box(0.04, 0.62, 1.2, 0.01), m.steel, -1.47);

  // Stop 2, processor: services. The cooler leaves, the processor stays.
  const processor = part(2, pose([-0.75, 3.42, boardZ + 0.09]), pose([-0.75, 3.42, boardZ + 0.32]));
  add(processor, box(0.86, 0.86, 0.06, 0.02), m.cobalt);
  add(processor, box(0.72, 0.72, 0.1, 0.05), m.steel, 0, 0, 0.05);
  place(processor, label(0.62, 0.6, ['NestJS', 'Node.js', '.NET Core'], { size: 0.72, align: 'center' }), 0, 0, 0.104);
  const cooler = part(2, pose([-0.75, 3.42, -0.28]), pose([-3.1, 5.3, 1.6], [0.3, 0.7, 0.3]), { stays: true });
  add(cooler, merged(Array.from({ length: 16 }, (_, i) => new BoxGeometry(1.08, 1.08, 0.022).translate(0, 0, -0.42 + i * 0.05))), m.steel);
  place(cooler, fan(1.04, m.ink, m.coral, m.frame), 0, 0, 0.5);

  // Stop 3, memory: languages
  const basis = (x: Numbers, y: Numbers, z: Numbers) => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)));
  const lyingFlat = basis([0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const languages = [
    { name: 'TypeScript', background: palette.cobalt, color: '#fff', material: m.cobalt },
    { name: 'JavaScript', background: palette.lime, color: palette.ink, material: m.lime },
    { name: 'C#', background: palette.coral, color: palette.ink, material: m.coral },
  ];
  languages.forEach(({ name, background, color, material }, i) => {
    const stick = part(3, pose([0.2 + i * 0.2, 3.4, boardZ + 0.36]), pose([0.2 + (i - 1) * 0.1, 3.72 - i * 0.62, 2.7 + i * 0.08], lyingFlat), { delay: i * 0.08 });
    add(stick, box(0.1, 1.56, 0.44, 0.03), material, 0, 0, 0.02);
    add(stick, new BoxGeometry(0.03, 1.44, 0.08), m.gold, 0, 0, -0.22);
    add(stick, box(0.06, 1.5, 0.05, 0.02), m.glow, 0, 0, 0.26);
    place(stick, label(1.44, 0.36, [name], { background, color, size: 0.82 }), 0.054, 0, 0.02).quaternion.copy(basis([0, 1, 0], [0, 0, 1], [1, 0, 0]));
  });

  // Stop 4, drive: data
  const drive = part(4, pose([-0.85, 2.62, boardZ + 0.09]), pose([-0.5, 2.3, 2.6], [-0.12, 0.16, 0.05]));
  add(drive, box(1.75, 0.44, 0.05, 0.015), m.ink);
  add(drive, new BoxGeometry(0.09, 0.38, 0.03), m.gold, -0.9);
  place(drive, label(1.42, 0.35, ['MongoDB', 'PostgreSQL'], { background: '#fff', size: 0.86 }), 0.08, 0, 0.028);
  add(drive, box(0.05, 0.34, 0.012, 0.004), m.lime, 0.76, 0, 0.032);

  // Monitor
  const screenWidth = 4.7;
  const screenHeight = 2.75;
  const screenY = 2.95;
  const monitor = place(root, new Group(), 5.6, 0, 0.1);
  monitor.rotation.y = -0.2;
  add(monitor, box(screenWidth + 0.16, screenHeight + 0.16, 0.16, 0.07), m.shell, 0, screenY);
  add(monitor, box(screenWidth + 0.04, screenHeight + 0.04, 0.03, 0.01), m.deep, 0, screenY, 0.075);
  const screenTexture = canvasTexture(1024, 600, (g) => g.fillRect(0, 0, 1024, 600));
  const screen = place(monitor, new Mesh(new PlaneGeometry(screenWidth, screenHeight), new MeshBasicMaterial({ map: screenTexture, toneMapped: false })), 0, screenY, 0.094);
  add(monitor, box(0.5, 1.7, 0.16, 0.06), m.shell, 0, 0.95, -0.2);
  add(monitor, box(1.9, 0.09, 1.2, 0.04), m.shell, 0, 0.05, -0.1);

  // Keyboard: every key of one color is a single mesh
  const keyboard = place(root, new Group(), 5, 0.06, 2.35);
  keyboard.rotation.set(0.04, -0.12, 0);
  add(keyboard, box(3.3, 0.12, 1.15, 0.05), m.shell);
  const keys: Record<'ink' | 'lime' | 'coral', BufferGeometry[]> = { ink: [], lime: [], coral: [] };
  for (let row = 0; row < 5; row++) {
    const widths = row === 4 ? [0.3, 0.3, 0.3, 1.3, 0.3, 0.3, 0.3] : Array.from({ length: 14 }, (_, i) => (i === 13 || (row > 1 && i === 0) ? 0.29 : 0.215));
    const scale = 3.1 / widths.reduce((sum, w) => sum + w, 0);
    let x = -1.55;
    widths.forEach((w, i) => {
      const kind = row === 0 && i === 0 ? 'lime' : row === 2 && i === 13 ? 'coral' : 'ink';
      keys[kind].push(new BoxGeometry(w * scale - 0.03, 0.09, 0.185).translate(x + (w * scale) / 2, 0.09, -0.43 + row * 0.215));
      x += w * scale;
    });
  }
  for (const kind of ['ink', 'lime', 'coral'] as const) add(keyboard, merged(keys[kind]), m[kind]);

  // Stop 5, cable: shipping
  const cable = new CatmullRomCurve3(
    (
      [
        [-2.1, 2, -0.9],
        [-2.9, 1.6, -1.5],
        [-2.2, 0.1, -2.1],
        [1, 0.06, -2.2],
        [3.6, 0.06, -1.6],
        [5.2, 0.12, -1],
        [5.55, 1.3, -0.45],
        [5.55, 2.3, -0.12],
      ] satisfies Numbers[]
    ).map((point) => new Vector3(...point)),
  );
  add(root, new TubeGeometry(cable, 120, 0.055, 10), m.ink);
  const pulseGeometry = new SphereGeometry(0.085, 16, 12);
  const pulses = Array.from({ length: 7 }, () => {
    const pulse = add(root, pulseGeometry, m.glow);
    pulse.castShadow = false;
    return pulse;
  });

  const sparkPlaces = new Float32Array(180 * 3);
  for (let i = 0; i < sparkPlaces.length; i += 3) sparkPlaces.set([Math.random() * 11 - 3.5, Math.random() * sparkHeight, Math.random() * 6 - 1], i);
  const sparks = new Points(
    new BufferGeometry().setAttribute('position', new BufferAttribute(sparkPlaces, 3)),
    new PointsMaterial({ color: palette.lime, size: 0.035, transparent: true, opacity: 0, depthWrite: false }),
  );
  sparks.frustumCulled = false;
  root.add(sparks);

  const floor = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ opacity: 0.26, color: palette.deep }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  return {
    root,
    parts,
    fans,
    pulses,
    cable,
    sparks,
    glass,
    glow: m.glow,
    board,
    keyLight,
    caseLight,
    partLight,
    monitor: { group: monitor, screen, texture: screenTexture, width: screenWidth, height: screenHeight },
  };
}
