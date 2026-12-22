const glyphs = [...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789{}<>=;/NILUSH'];
const shades = 12;
const trail = 24;
/** Seconds: falling in, holding the screen, falling away. */
const fallIn = 1.5;
const hold = 0.35;
const fallOut = 1.6;

interface Column {
  delayIn: number;
  delayOut: number;
  speed: number;
  glyphs: number[];
}

const randomGlyph = () => Math.floor(Math.random() * glyphs.length);

/** Every glyph drawn once in each shade, so that a frame is only copies. */
function createAtlas(color: string, cell: number, font: string): HTMLCanvasElement {
  const atlas = document.createElement('canvas');
  atlas.width = glyphs.length * cell;
  atlas.height = shades * cell;
  const g = atlas.getContext('2d');
  if (!g) return atlas;
  g.font = `700 ${cell * 0.86}px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let shade = 0; shade < shades; shade++) {
    g.fillStyle = shade === 0 ? '#f2ffe0' : color;
    g.globalAlpha = shade === 0 ? 1 : Math.pow(1 - shade / shades, 1.3);
    glyphs.forEach((glyph, i) => g.fillText(glyph, (i + 0.5) * cell, (shade + 0.5) * cell));
  }
  return atlas;
}

/**
 * Code falls until it covers the screen, then falls away and uncovers what is behind.
 * onCovered runs once in between, when nothing behind the canvas can be seen. Resolves when the screen is clear.
 */
export function rainCode(canvas: HTMLCanvasElement, signal: AbortSignal, onCovered: () => void): Promise<void> {
  const width = (canvas.width = window.innerWidth);
  const height = (canvas.height = window.innerHeight);
  const g = canvas.getContext('2d');
  if (!g) {
    onCovered();
    return Promise.resolve();
  }
  const cell = width < 700 ? 16 : 20;
  const rows = Math.ceil(height / cell) + 1;
  const font = `${getComputedStyle(document.documentElement).getPropertyValue('--font-jetbrains')}, "Noto Sans JP", monospace`;
  const green = createAtlas('#19e36b', cell, font);
  const lime = createAtlas('#d3f256', cell, font);
  const columns: Column[] = Array.from({ length: Math.ceil(width / cell) }, () => ({
    delayIn: Math.random() * 0.55,
    delayOut: Math.random() * 0.6,
    speed: 0.8 + Math.random() * 0.5,
    glyphs: Array.from({ length: rows }, randomGlyph),
  }));

  return new Promise((resolve) => {
    let start = 0;
    let covered = false;
    const cover = () => {
      if (covered) return;
      covered = true;
      onCovered();
    };
    const finish = () => {
      cover();
      g.clearRect(0, 0, width, height);
      resolve();
    };

    const drawColumn = (column: Column, x: number, seconds: number, leaving: number) => {
      const reach = (time: number, duration: number) => (Math.max(0, time) / (duration - 0.6)) * column.speed * rows * 1.35;
      const headIn = leaving >= 0 ? rows + trail : reach(seconds - column.delayIn, fallIn);
      const headOut = leaving < 0 ? 0 : reach(leaving - column.delayOut, fallOut);
      const bottom = Math.min(rows, Math.floor(headIn));
      const top = Math.floor(headOut);
      if (bottom > top) {
        g.fillStyle = '#000';
        g.fillRect(x * cell, top * cell, cell + 0.5, (bottom - top) * cell);
      }
      for (let y = Math.max(0, top - 9); y < bottom; y++) {
        const behindHead = headIn - y;
        const below = y - headOut;
        let shade = behindHead < trail ? (behindHead / trail) * shades : shades - 3;
        if (leaving >= 0) shade = below < 0 ? 1 - below : Math.min(shade, below < 1.2 ? 0 : 3 + below * 0.7);
        shade = Math.floor(shade);
        if (shade >= shades) continue;
        if (Math.random() < 0.04) column.glyphs[y] = randomGlyph();
        const isLime = leaving > 0.1 || (seconds > fallIn * 0.7 && (x * 7 + y) % 5 < 2);
        g.drawImage(isLime ? lime : green, (column.glyphs[y] ?? 0) * cell, shade * cell, cell, cell, x * cell, y * cell, cell, cell);
      }
    };

    const draw = (now: number) => {
      if (signal.aborted) return finish();
      start ||= now;
      const seconds = (now - start) / 1000;
      const leaving = seconds - fallIn - hold;
      if (leaving > fallOut + 0.25) return finish();
      if (leaving >= 0) cover();
      g.clearRect(0, 0, width, height);
      columns.forEach((column, x) => drawColumn(column, x, seconds, leaving));
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });
}
