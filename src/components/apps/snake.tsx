'use client';

import { useEffect, useRef, useState } from 'react';

const size = 20;
const cell = 20;
type Point = readonly [number, number];
const keys: Record<string, Point> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

export function Snake() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState('Arrow keys or swipe to move');

  useEffect(() => {
    const board = canvas.current;
    const g = board?.getContext('2d');
    if (!board || !g) return;
    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(`--color-${name}`);

    let body: Point[] = [];
    let heading: Point = [1, 0];
    let turns: Point[] = [];
    let food: Point = [0, 0];
    let over = false;

    const placeFood = () => {
      do food = [Math.floor(Math.random() * size), Math.floor(Math.random() * size)];
      while (body.some((part) => same(part, food)));
    };
    const reset = () => {
      body = [[8, 10], [7, 10], [6, 10]];
      heading = [1, 0];
      turns = [];
      over = false;
      placeFood();
    };
    const turn = (next: Point) => {
      if (over) return reset();
      const last = turns.at(-1) ?? heading;
      if (last[0] !== -next[0] || last[1] !== -next[1]) turns.push(next);
    };
    const draw = () => {
      g.fillStyle = color('ink');
      g.fillRect(0, 0, size * cell, size * cell);
      g.fillStyle = color('coral');
      g.beginPath();
      g.arc((food[0] + 0.5) * cell, (food[1] + 0.5) * cell, 8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = color(over ? 'soft' : 'lime');
      for (const [x, y] of body) g.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
    };
    const step = () => {
      const head = body[0];
      if (over || !head) return;
      heading = turns.shift() ?? heading;
      const next: Point = [head[0] + heading[0], head[1] + heading[1]];
      over = next.some((n) => n < 0 || n >= size) || body.some((part) => same(part, next));
      if (!over) {
        body.unshift(next);
        if (same(next, food)) placeFood();
        else body.pop();
      }
      setStatus(over ? `Length ${body.length}. Press any arrow to play again.` : `Length ${body.length}`);
      draw();
    };

    let from: Point | null = null;
    const onKey = (event: KeyboardEvent) => {
      const next = keys[event.key];
      if (!next) return;
      event.preventDefault();
      turn(next);
    };
    const onDown = (event: PointerEvent) => {
      from = [event.clientX, event.clientY];
    };
    const onUp = (event: PointerEvent) => {
      if (!from) return;
      const x = event.clientX - from[0];
      const y = event.clientY - from[1];
      from = null;
      if (Math.hypot(x, y) > 14) turn(Math.abs(x) > Math.abs(y) ? [x > 0 ? 1 : -1, 0] : [0, y > 0 ? 1 : -1]);
      else if (over) reset();
    };

    reset();
    draw();
    board.focus({ preventScroll: true });
    board.addEventListener('keydown', onKey);
    board.addEventListener('pointerdown', onDown);
    board.addEventListener('pointerup', onUp);
    const timer = setInterval(step, 130);
    return () => {
      clearInterval(timer);
      board.removeEventListener('keydown', onKey);
      board.removeEventListener('pointerdown', onDown);
      board.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div className="grid h-full content-center justify-items-center gap-3 p-3.5 text-white [--focus:var(--color-lime)]">
      <canvas
        ref={canvas}
        data-autofocus
        width={size * cell}
        height={size * cell}
        tabIndex={0}
        role="application"
        aria-label="Snake. Use the arrow keys to move."
        className="w-[min(100%,360px)] touch-none rounded-chip"
      />
      <p>{status}</p>
    </div>
  );
}
