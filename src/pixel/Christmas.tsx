import { useEffect, useRef, useState } from 'react';
const santaSprite =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 54" shape-rendering="crispEdges"><path fill="#123d31" d="M43 22h12v5h5v19H42V30h-4v-5h5z"/><path fill="#278c55" d="M45 25h10v5h3v13H44z"/><path fill="#eac05c" d="M46 23h10v3H46z"/><path fill="#681d38" d="M17 14h25v4h6v19h5v8h-5v5h-9v-5h-4v7h-8v-7h-4v5h-9v-5H6v-8h7V22h4z"/><path fill="#d33b4c" d="M19 16h21v5h5v17h5v5h-5v4h-5v-6h-8v8h-3v-8h-9v6h-5v-5H9v-3h7V23h3z"/><path fill="#f46a68" d="M20 19h17v4H20z"/><path fill="#fff3e4" d="M16 31h5v-3h6v3h6v-3h6v3h6v7h-4v5h-6v4h-9v-4h-6v-5h-4zM9 42h6v5H9zM29 46h3v4h-3zM45 43h5v4h-5z"/><path fill="#341c36" d="M21 24h5v6h-5zM35 24h5v6h-5zM27 34h7v3h-7z"/><path fill="#fff" d="M21 24h2v2h-2zM35 24h2v2h-2z"/><path fill="#ff9b9b" d="M16 29h5v3h-5zM40 29h5v3h-5z"/><path fill="#a71f36" d="M15 16h5V9h5V4h15v4h6v5h5v5H15z"/><path fill="#e83c4b" d="M22 10h5V6h12v4h5v6H19z"/><path fill="#fff9ed" d="M13 16h34v5H13zM46 10h7v7h-7z"/></svg>',
  );
import { santaVisit, type ChristmasBiome, type GiftKind } from '../engine/christmas';
import type { SpeciesId } from '../engine/species';
import './christmas.css';
import { playSantaLaugh } from '../engine/audio';
export default function Christmas({
  biome,
  now,
  preview,
  onGift,
}: {
  biome: ChristmasBiome;
  now: Date;
  preview: boolean;
  onGift: (id: SpeciesId, kind: GiftKind) => void;
}) {
  const visit = santaVisit(now, preview),
    hostRef = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<string[]>([]);
  const seenRef = useRef(new Set<string>());
  const latestRef = useRef(onGift);
  latestRef.current = onGift;
  // Deliver three batches per visit, even if an earlier gift remains unopened.
  const [delivery, setDelivery] = useState<{ slot: number; batch: number }>({ slot: -1, batch: 0 });
  const batch = delivery.slot === visit.slot ? delivery.batch : 0;
  const batchDone = [0, 1, 2].every((i) => {return opened.includes(visit.slot + '-' + (batch * 3 + i))});
  useEffect(() => {
    if (visit.biome !== biome || batch >= 2) return;
    const timer = window.setTimeout(
      () => {return setDelivery({ slot: visit.slot, batch: batch + 1 })},
      batchDone ? 1500 : 20000,
    );
    return () => {return window.clearTimeout(timer)};
  }, [visit.slot, visit.biome, biome, batch, batchDone]);
  const heardRef = useRef(new Set<string>());
  useEffect(() => {
    if (visit.biome !== biome) return;
    const key = visit.slot + '-' + batch;
    if (heardRef.current.has(key)) return;
    const timer = window.setInterval(() => {
      if (playSantaLaugh()) {
        heardRef.current.add(key);
        window.clearInterval(timer);
      }
    }, 100);
    return () => {return window.clearInterval(timer)};
  }, [visit.slot, visit.biome, biome, batch]);
  const positions = [
    [
      { x: 22, y: 45 },
      { x: 52, y: 66 },
      { x: 78, y: 35 },
    ],
    [
      { x: 30, y: 35 },
      { x: 60, y: 55 },
      { x: 72, y: 70 },
    ],
    [
      { x: 18, y: 65 },
      { x: 48, y: 38 },
      { x: 82, y: 55 },
    ],
  ];
  const gifts = positions
    .slice(0, batch + 1)
    .flatMap((set, n) => {return set.map((g, i) => {return { ...g, key: visit.slot + '-' + (n * 3 + i) }})});
  useEffect(() => {
    if (visit.biome !== biome) return;
    const timer = window.setInterval(() => {
      const root = hostRef.current;
      if (!root) return;
      for (const gift of root.querySelectorAll<HTMLElement>('[data-gift]')) {
        const key = gift.dataset.gift!;
        if (seenRef.current.has(key)) continue;
        const g = gift.getBoundingClientRect();
        for (const sprite of root.parentElement!.querySelectorAll<HTMLElement>('[data-creature]')) {
          const img =
            sprite.querySelector(':scope > .sprite-button img') ??
            (sprite.matches('.axolotl-partner') ? sprite.querySelector('img') : null);
          if (!img) continue;
          const r = img.getBoundingClientRect();
          if (r.right >= g.left && r.left <= g.right && r.bottom >= g.top && r.top <= g.bottom) {
            seenRef.current.add(key);
            setOpened((old) => {return [...old.slice(-30), key]});
            const kinds: GiftKind[] = ['stars', 'candy cane', 'happiness'];
            latestRef.current(
              sprite.dataset.creature as SpeciesId,
              kinds[Math.floor(Math.random() * 3)],
            );
            break;
          }
        }
      }
    }, 150);
    return () => {return window.clearInterval(timer)};
  }, [biome, visit.slot, visit.biome]);
  return (
    <div ref={hostRef} className="christmas-layer" aria-hidden="true">
      <div className="festive-lights">
        {Array.from({ length: 18 }, (_, i) => {return (
          <i
            key={i}
            style={{
              background: ['#ff5a65', '#ffe46b', '#70f5a8', '#70dfff'][i % 4],
              animationDelay: i * 0.24 + 's',
            }}
          />
        )})}
      </div>
      <div className={'christmas-tree tree-' + biome}>
        <svg viewBox="0 0 64 88" shapeRendering="crispEdges">
          <path fill="#80573e" d="M27 67h10v15H27z" />
          <path fill="#145747" d="M32 8L48 35H40L57 56H48L63 73H1L16 56H7L24 35H16Z" />
          <path fill="#28865b" d="M32 12L43 34H33L49 54H37L54 68H8L23 53H15L29 33H21Z" />
          <path fill="#ffe39a" d="M32 0l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" />
          {[
            [32, 24],
            [24, 39],
            [40, 42],
            [15, 61],
            [32, 57],
            [49, 63],
          ].map(([x, y], i) => {return (
            <rect
              className="tree-light"
              key={x + '-' + y}
              x={x}
              y={y}
              width="4"
              height="4"
              fill={['#ff7777', '#ffe46b', '#75dfff'][i % 3]}
              style={{ animationDelay: i * 0.4 + 's' }}
            />
          )})}
        </svg>
      </div>
      {visit.biome === biome && (
        <>
          <div className="santa-octopus">
            <span>Santa Octopus</span>
            <div className="santa-art">
              <img src={santaSprite} alt="" />
            </div>
          </div>
          {gifts.map((g) => {
            const key = g.key;
            return opened.includes(key) ? null : (
              <span
                key={key}
                data-gift={key}
                className="christmas-gift"
                style={{ left: g.x + '%', top: g.y + '%' }}
              >
                🎁
              </span>
            );
          })}
        </>
      )}
    </div>
  );
}
