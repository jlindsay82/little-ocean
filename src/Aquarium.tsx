import { useEffect, useRef } from 'react';
import { Application, Graphics, Container } from 'pixi.js';
import type { Care } from './engine/creature';

export interface AquariumHandle {
  react: (action: Care) => void;
}
export default function Aquarium({
  onPet,
  controls,
}: {
  onPet: () => void;
  controls: { current: AquariumHandle | null };
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const petRef = useRef(onPet);
  petRef.current = onPet;
  useEffect(() => {
    const el = hostRef.current!;
    const app = new Application();
    let disposed = false,
      ready = false;
    async function start() {
      await app.init({
        resizeTo: el,
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(devicePixelRatio, 2),
        autoDensity: true,
      });
      if (disposed) {
        app.destroy(true, { children: true });
        return;
      }
      ready = true;
      el.appendChild(app.canvas);
      const scenery = new Graphics();
      app.stage.addChild(scenery);
      const bubbles = Array.from({ length: 18 }, (_, i) => {
        const b = new Graphics()
          .circle(0, 0, 3 + (i % 6))
          .stroke({ color: 0xffffff, alpha: 0.4, width: 1.5 });
        app.stage.addChild(b);
        return b;
      });
      const fish = new Container(),
        tail = new Graphics()
          .moveTo(0, 0)
          .quadraticCurveTo(-22, -29, -38, -25)
          .quadraticCurveTo(-29, 0, -38, 25)
          .quadraticCurveTo(-22, 29, 0, 0)
          .fill(0xffa64d)
          .stroke({ color: 0xc46b35, width: 2 });
      tail.x = -36;
      fish.addChild(tail);
      const g = new Graphics()
        .ellipse(0, 0, 49, 32)
        .fill(0xffa64d)
        .stroke({ color: 0xc46b35, width: 2 })
        .roundRect(-20, -29, 12, 58, 6)
        .fill(0xfff4dd)
        .roundRect(12, -29, 12, 58, 6)
        .fill(0xfff4dd)
        .ellipse(0, 14, 15, 8)
        .fill(0xe98336)
        .circle(32, -8, 7)
        .fill(0x243b49)
        .circle(34, -10, 2.5)
        .fill(0xffffff)
        .ellipse(36, 5, 6, 3)
        .fill(0xf58d79)
        .moveTo(33, 11)
        .quadraticCurveTo(39, 17, 44, 10)
        .stroke({ color: 0x874c32, width: 2 });
      fish.addChild(g);
      fish.eventMode = 'static';
      fish.cursor = 'pointer';
      fish.on('pointertap', () => {return petRef.current()});
      app.stage.addChild(fish);
      type Particle = { g: Graphics; age: number; life: number; vx: number; vy: number };
      const particles: Particle[] = [];
      let target: { g: Graphics; x: number; y: number; age: number; kind: 'feed' | 'play' } | null =
        null;
      let t = 0,
        heading = 1,
        turn = 1,
        reaction = 0,
        oldW = 0,
        oldH = 0;
      fish.position.set(app.screen.width / 2, app.screen.height * 0.45);
      function burst(kind: 'heart' | 'spark', x: number, y: number, count: number) {
        for (let i = 0; i < count; i++) {
          const p = new Graphics();
          if (kind === 'heart')
            p.moveTo(0, 5)
              .bezierCurveTo(-17, -6, -5, -16, 0, -7)
              .bezierCurveTo(5, -16, 17, -6, 0, 5)
              .fill(0xff8cbd);
          else
            p.moveTo(0, -8)
              .lineTo(2, -2)
              .lineTo(8, 0)
              .lineTo(2, 2)
              .lineTo(0, 8)
              .lineTo(-2, 2)
              .lineTo(-8, 0)
              .lineTo(-2, -2)
              .closePath()
              .fill(0xfff8bd);
          p.position.set(x + (Math.random() - 0.5) * 35, y + (Math.random() - 0.5) * 25);
          app.stage.addChild(p);
          particles.push({
            g: p,
            age: 0,
            life: 1.4 + Math.random() * 0.6,
            vx: (Math.random() - 0.5) * 35,
            vy: -25 - Math.random() * 25,
          });
        }
      }
      function clearTarget() {
        if (target) {
          target.g.destroy();
          target = null;
        }
      }
      controls.current = {
        react(action) {
          reaction = 0.6;
          if (action === 'pet') {
            burst('heart', fish.x, fish.y - 30, 5);
            return;
          }
          if (action === 'clean') {
            for (let i = 0; i < 12; i++)
              burst(
                'spark',
                Math.random() * app.screen.width,
                Math.random() * app.screen.height,
                1,
              );
            return;
          }
          clearTarget();
          const p = new Graphics();
          if (action === 'feed')
            p.circle(-7, 0, 4)
              .circle(3, -5, 4)
              .circle(8, 5, 3)
              .fill(0xffd18a)
              .stroke({ color: 0xa96a37, width: 1 });
          else
            p.circle(0, 0, 13)
              .fill({ color: 0xc9faff, alpha: 0.25 })
              .stroke({ color: 0xe9ffff, width: 2 })
              .circle(-4, -5, 3)
              .fill(0xffffff);
          const w = app.screen.width,
            h = app.screen.height;
          const x = Math.max(30, Math.min(w - 30, fish.x + (fish.x < w / 2 ? 1 : -1) * w * 0.28));
          p.position.set(x, 25);
          app.stage.addChild(p);
          target = { g: p, x, y: h * 0.48, age: 0, kind: action };
        },
      };
      function drawScene(w: number, h: number) {
        scenery.clear();
        scenery.ellipse(w * 0.5, h * 0.99, w * 0.75, h * 0.13).fill(0xe6d3a6);
        scenery.ellipse(w * 0.2, h * 0.98, w * 0.2, h * 0.035).fill(0xcbb88d);
        for (const [x, y, s] of [
          [0.12, 0.91, 1],
          [0.84, 0.92, 0.8],
          [0.72, 0.97, 0.45],
        ]) {
          const bx = w * x,
            by = h * y;
          scenery
            .ellipse(bx, by, 35 * s, 17 * s)
            .fill(0x789ca3)
            .ellipse(bx - 8 * s, by - 5 * s, 19 * s, 8 * s)
            .fill(0xa6c2bf);
        }
        for (const [x, s] of [
          [0.06, 1],
          [0.19, 0.65],
          [0.92, 1.1],
          [0.79, 0.55],
        ]) {
          const bx = w * x,
            by = h * 0.94;
          for (let j = -1; j <= 1; j++) {
            scenery
              .moveTo(bx, by)
              .quadraticCurveTo(
                bx + j * 42 * s,
                by - 55 * s,
                bx + j * 24 * s,
                by - (85 - Math.abs(j) * 20) * s,
              )
              .stroke({ color: j === 0 ? 0x318e78 : 0x55b89a, width: 9 * s, cap: 'round' });
          }
        }
        const cx = w * 0.88,
          cy = h * 0.96;
        scenery
          .moveTo(cx, cy)
          .lineTo(cx, cy - 65)
          .moveTo(cx, cy - 25)
          .quadraticCurveTo(cx - 30, cy - 35, cx - 30, cy - 58)
          .moveTo(cx, cy - 40)
          .quadraticCurveTo(cx + 24, cy - 45, cx + 25, cy - 75)
          .stroke({ color: 0xe99a9c, width: 9, cap: 'round' });
      }
      app.ticker.add((ticker) => {
        const dt = Math.min(0.05, ticker.deltaMS / 1000);
        t += dt;
        const w = app.screen.width,
          h = app.screen.height;
        if (w !== oldW || h !== oldH) {
          drawScene(w, h);
          oldW = w;
          oldH = h;
        }
        const span = Math.max(0, w / 2 - 85);
        let tx = w / 2 + Math.sin(t * 0.38) * span,
          ty = h * 0.46 + Math.sin(t * 0.8) * h * 0.12;
        if (target) {
          target.age += dt;
          target.g.x = target.x;
          target.g.y += (target.y - target.g.y) * Math.min(1, dt * 2);
          tx = target.g.x;
          ty = target.g.y;
          if (Math.hypot(fish.x - tx, fish.y - ty) < 48 || target.age > 8) {
            burst(target.kind === 'feed' ? 'heart' : 'spark', tx, ty, 4);
            clearTarget();
            reaction = 0.6;
          }
        }
        const dx = tx - fish.x,
          dy = ty - fish.y,
          dist = Math.hypot(dx, dy),
          speed = target ? 125 : 65;
        if (dist > 1) {
          const step = Math.min(dist, speed * dt);
          fish.x += (dx / dist) * step;
          fish.y += (dy / dist) * step;
        }
        if (Math.abs(dx) > 8) heading = dx > 0 ? 1 : -1;
        turn += (heading - turn) * Math.min(1, dt * 9);
        reaction = Math.max(0, reaction - dt);
        fish.scale.set(
          (Math.abs(turn) < 0.08 ? 0.08 * heading : turn) * (1 + reaction * 0.12),
          1 + reaction * 0.12,
        );
        tail.scale.x = 0.8 + Math.sin(t * 12) * 0.2;
        bubbles.forEach((b, i) => {
          b.x = (w * (i + 0.5)) / 18 + Math.sin(t + i) * 7;
          b.y = h - ((t * (15 + (i % 4) * 5) + i * 49) % (h + 20));
        });
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.age += dt;
          if (p.age >= p.life) {
            p.g.destroy();
            particles.splice(i, 1);
            continue;
          }
          p.g.x += p.vx * dt;
          p.g.y += p.vy * dt;
          p.g.alpha = 1 - p.age / p.life;
        }
      });
    }
    start().catch(() => {
      if (!disposed)
        el.textContent = 'Aquarium graphics unavailable. You can still care for Finn below.';
    });
    return () => {
      disposed = true;
      controls.current = null;
      if (ready) app.destroy(true, { children: true });
    };
  }, [controls]);
  return <div className="tank" ref={hostRef} aria-label="Animated aquarium with Finn the clownfish" />;
}
