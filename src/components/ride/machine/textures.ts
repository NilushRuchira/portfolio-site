import { CanvasTexture, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

export const palette = { ink: '#11163b', deep: '#0a0e2a', lime: '#d3f256', cobalt: '#2f3ce0', coral: '#ff6a55' } as const;

/** The families as next/font named them. */
export interface Fonts {
  sans: string;
  mono: string;
}

export function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('This browser cannot draw on a canvas');
  draw(g);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

interface LabelOptions {
  background?: string;
  color?: string;
  /** Letter height as a share of the row. */
  size?: number;
  align?: 'left' | 'center';
}

/** Returns a function that prints flat labels. Lines share the height equally and shrink to fit the width. */
export function labelMaker(font: string) {
  return (width: number, height: number, lines: string[], { background, color = palette.ink, size = 0.7, align = 'left' }: LabelOptions = {}): Mesh => {
    const px = 1024;
    const py = Math.round((px * height) / width);
    const map = canvasTexture(px, py, (g) => {
      if (background) {
        g.fillStyle = background;
        g.fillRect(0, 0, px, py);
      }
      g.fillStyle = color;
      g.textBaseline = 'middle';
      g.textAlign = align;
      const row = py / lines.length;
      let letters = row * size;
      for (const line of lines) {
        g.font = `800 ${letters}px ${font}`;
        letters *= Math.min(1, (px * 0.9) / g.measureText(line).width);
      }
      g.font = `800 ${letters}px ${font}`;
      lines.forEach((line, i) => g.fillText(line, align === 'left' ? px * 0.05 : px / 2, row * (i + 0.53)));
    });
    return new Mesh(
      new PlaneGeometry(width, height),
      new MeshStandardMaterial({ map, transparent: !background, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
  };
}

type Route = [number, number][];

/** One fixed set of routes, drawn twice: once as copper, once as light. */
export function boardTextures(): { copper: CanvasTexture; light: CanvasTexture } {
  const width = 1536;
  const height = 1640;
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const routes: Route[] = Array.from({ length: 150 }, () => {
    let x = Math.round(random() * 96) * 16;
    let y = Math.round(random() * 102) * 16;
    const route: Route = [[x, y]];
    let heading = Math.floor(random() * 4) * 2;
    for (let i = 0; i < 4; i++) {
      const length = (2 + Math.floor(random() * 12)) * 16;
      x += Math.round(Math.cos((heading * Math.PI) / 4)) * length;
      y += Math.round(Math.sin((heading * Math.PI) / 4)) * length;
      route.push([x, y]);
      heading += random() < 0.5 ? 1 : -1;
    }
    return route;
  });

  const draw = (g: CanvasRenderingContext2D, route: Route, endSize: number) => {
    g.beginPath();
    for (const [x, y] of route) g.lineTo(x, y);
    g.stroke();
    for (const end of [route[0], route.at(-1)]) {
      if (!end) continue;
      g.beginPath();
      g.arc(end[0], end[1], endSize, 0, Math.PI * 2);
      g.fill();
    }
  };

  const copper = canvasTexture(width, height, (g) => {
    g.fillStyle = '#2431c4';
    g.fillRect(0, 0, width, height);
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeStyle = '#4754ee';
    g.fillStyle = '#aeb5ff';
    for (const route of routes) draw(g, route, 7);
    g.strokeStyle = '#8d96ff';
    g.lineWidth = 4;
    g.strokeRect(24, 24, width - 48, height - 48);
  });
  const light = canvasTexture(width, height, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, width, height);
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeStyle = g.fillStyle = palette.lime;
    routes.filter((_, i) => i % 4 === 0).forEach((route) => draw(g, route, 8));
  });
  return { copper, light };
}
